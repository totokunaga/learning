/** Longitude and latitude in degrees, east and north positive. */
export type LonLat = readonly [lon: number, lat: number];

/** A point in a map's SVG units: x grows east, y grows south. */
export type XY = readonly [x: number, y: number];

export type Bounds = { west: number; east: number; south: number; north: number };

/** Every map is this many SVG units wide. Its height follows from its true aspect. */
export const MAP_WIDTH = 1000;

export type Projection = {
  width: number;
  height: number;
  project: (p: LonLat) => XY;
  /** An SVG path through `points`, closed into a ring unless `closed` is false. */
  pathOf: (points: readonly LonLat[], closed?: boolean) => string;
};

const round1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Equirectangular, with longitudes shrunk by the cosine of the middle latitude so that shapes keep
 * their true aspect near the middle of the map. Distortion grows toward the top and bottom edges.
 */
export function projection(b: Bounds): Projection {
  const k = Math.cos((((b.south + b.north) / 2) * Math.PI) / 180);
  const scale = MAP_WIDTH / ((b.east - b.west) * k);
  const height = round1((b.north - b.south) * scale);
  const project = ([lon, lat]: LonLat): XY => [(lon - b.west) * k * scale, (b.north - lat) * scale];
  const pathOf = (points: readonly LonLat[], closed = true) =>
    points.map((p, i) => `${i ? "L" : "M"}${project(p).map(round1).join(" ")}`).join("") + (closed && points.length ? "Z" : "");
  return { width: MAP_WIDTH, height, project, pathOf };
}

/**
 * A curved path from `a` to `b` that bows to the left of the direction of travel by `bend` times
 * the distance, ending `trim` units short of `b` so that an arrowhead or a pin fits there.
 * Returns the path, its end point, the direction at the end in degrees, and the full distance.
 */
export function arc(a: XY, b: XY, bend = 0.18, trim = 0): { d: string; end: XY; angle: number; length: number } {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dy);
  const c: XY = [(a[0] + b[0]) / 2 + dy * bend, (a[1] + b[1]) / 2 - dx * bend];
  const [tx, ty] = [b[0] - c[0], b[1] - c[1]];
  const tl = Math.hypot(tx, ty) || 1;
  const cut = Math.min(trim, length / 2);
  const end: XY = [b[0] - (tx / tl) * cut, b[1] - (ty / tl) * cut];
  const f = (p: XY) => p.map(round1).join(" ");
  return { d: `M${f(a)}Q${f(c)} ${f(end)}`, end, angle: (Math.atan2(ty, tx) * 180) / Math.PI, length };
}

/** A triangle with its tip at `tip`, pointing along `angle` degrees, `size` units long. */
export function arrowHead(tip: XY, angle: number, size: number): string {
  const r = (angle * Math.PI) / 180;
  const back = (side: number): XY => [
    tip[0] - size * Math.cos(r) + side * size * 0.5 * Math.sin(r),
    tip[1] - size * Math.sin(r) - side * size * 0.5 * Math.cos(r),
  ];
  const f = (p: XY) => p.map(round1).join(" ");
  return `M${f(tip)}L${f(back(1))}L${f(back(-1))}Z`;
}
