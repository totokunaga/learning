/** Spin speeds students can pick. Most PC drives use 5400 or 7200 RPM, and fast server drives use 15000. */
export const RPMS = [5400, 7200, 15000] as const;
export type Rpm = (typeof RPMS)[number];

export const turnMs = (rpm: number) => 60_000 / rpm;
/** The sector is equally likely to be anywhere on the track, so on average the head waits half a turn. */
export const averageWaitMs = (rpm: number) => turnMs(rpm) / 2;
const degPerMs = (rpm: number) => 360 / turnMs(rpm);
const mod360 = (deg: number) => ((deg % 360) + 360) % 360;

/** How long the platter takes to turn a sector that is `gapDeg` ahead of the head under it. */
export const waitMs = (gapDeg: number, rpm: number) => mod360(gapDeg) / degPerMs(rpm);

/**
 * Seek time of a typical 7200 RPM desktop drive, from the distance moved as a fraction of the full stroke.
 * A move of one track takes about 0.5 ms and a move between two random tracks takes about 9 ms on average.
 * Seek time grows with the square root of distance, because the arm speeds up for the first half and slows down for the second.
 */
export const SEEK = { oneTrackMs: 0.5, averageMs: 9 } as const;
/** The mean of sqrt(|a - b|) for two random points a, b on [0, 1]. */
const MEAN_SQRT_DISTANCE = 8 / 15;
const SEEK_SCALE = (SEEK.averageMs - SEEK.oneTrackMs) / MEAN_SQRT_DISTANCE;
export const seekMs = (strokeFraction: number) =>
  strokeFraction === 0 ? 0 : SEEK.oneTrackMs + SEEK_SCALE * Math.sqrt(Math.abs(strokeFraction));

/** Reading one 4 KB block once it is under the head, at a typical desktop rate of about 128 MB/s. */
export const TRANSFER = { bytes: 4096, bytesPerSecond: 128e6 } as const;
export const transferMs = (bytes: number = TRANSFER.bytes) => (bytes / TRANSFER.bytesPerSecond) * 1000;

/* The drawing: a platter seen from above, with an arm that swings around a pivot. SVG units, angles in degrees. */
export type Point = { readonly x: number; readonly y: number };
export const PLATTER = { x: 215, y: 210, r: 196 } as const;
export const PIVOT: Point = { x: 548, y: 336 };
export const ARM_LENGTH = 300;
/** Sectors on each drawn track, from the inside out. Outer tracks are longer, so they hold more sectors. */
export const SECTORS = [8, 10, 12, 14, 16] as const;
export const TRACKS = SECTORS.length;
export const TRACK_WIDTH = 23;
const INNER_RADIUS = 82;
export const trackRadius = (track: number) => INNER_RADIUS + TRACK_WIDTH * track;
export const sectorStartDeg = (track: number, sector: number) => (sector * 360) / SECTORS[track]!;
export const sectorSpanDeg = (track: number) => 360 / SECTORS[track]!;

const deg = (rad: number) => (rad * 180) / Math.PI;

/** Where the head sits when it is over `track`, which may be fractional mid-seek. */
export function headAt(track: number): { head: Point; armDeg: number; headDeg: number } {
  const r = trackRadius(track);
  const dx = PIVOT.x - PLATTER.x;
  const dy = PIVOT.y - PLATTER.y;
  const d = Math.hypot(dx, dy);
  const along = (r * r - ARM_LENGTH * ARM_LENGTH + d * d) / (2 * d);
  const across = Math.sqrt(r * r - along * along);
  const ux = dx / d;
  const uy = dy / d;
  const head = { x: PLATTER.x + along * ux + across * uy, y: PLATTER.y + along * uy - across * ux };
  return {
    head,
    armDeg: deg(Math.atan2(head.y - PIVOT.y, head.x - PIVOT.x)),
    headDeg: deg(Math.atan2(head.y - PLATTER.y, head.x - PLATTER.x)),
  };
}

/**
 * A read of the first 4 KB of one sector. `platterDeg` is the platter's rotation when the request arrives.
 * The platter spins so that its rotation angle goes down over time.
 */
export type Request = {
  readonly fromTrack: number;
  readonly toTrack: number;
  readonly sector: number;
  readonly platterDeg: number;
  readonly rpm: number;
};

export type Access = { readonly seekMs: number; readonly rotationMs: number; readonly transferMs: number };
export const totalMs = (a: Access) => a.seekMs + a.rotationMs + a.transferMs;

export const platterDegAt = (startDeg: number, rpm: number, ms: number) => startDeg - degPerMs(rpm) * ms;

export function accessTime(req: Request): Access {
  const seek = seekMs((req.toTrack - req.fromTrack) / (TRACKS - 1));
  const afterSeek = platterDegAt(req.platterDeg, req.rpm, seek);
  const gap = sectorStartDeg(req.toTrack, req.sector) + afterSeek - headAt(req.toTrack).headDeg;
  return { seekMs: seek, rotationMs: waitMs(gap, req.rpm), transferMs: transferMs() };
}

export type Phase = "seek" | "rotate" | "transfer" | "done";

export type Snapshot = {
  readonly phase: Phase;
  /** Track under the head, fractional while seeking. */
  readonly track: number;
  readonly platterDeg: number;
  /** Time spent so far in each part. */
  readonly spent: Access;
};

const smoothstep = (u: number) => u * u * (3 - 2 * u);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The drive `ms` milliseconds after the request arrived. */
export function snapshot(req: Request, access: Access, ms: number): Snapshot {
  const seek = clamp(ms, 0, access.seekMs);
  const rotation = clamp(ms - access.seekMs, 0, access.rotationMs);
  const transfer = clamp(ms - access.seekMs - access.rotationMs, 0, access.transferMs);
  const u = access.seekMs === 0 ? 1 : seek / access.seekMs;
  const phase: Phase =
    ms < access.seekMs ? "seek" : ms < access.seekMs + access.rotationMs ? "rotate" : ms < totalMs(access) ? "transfer" : "done";
  return {
    phase,
    track: req.fromTrack + (req.toTrack - req.fromTrack) * smoothstep(u),
    platterDeg: platterDegAt(req.platterDeg, req.rpm, ms),
    spent: { seekMs: seek, rotationMs: rotation, transferMs: transfer },
  };
}

/* Flying height to scale. Sizes in nanometers. */
export const FLYING_HEIGHT_NM = 3;
export const SCALE_STEPS = [
  { id: "hair", nm: 80_000 },
  { id: "bloodCell", nm: 7_000 },
  { id: "smoke", nm: 250 },
  { id: "gap", nm: FLYING_HEIGHT_NM },
] as const;
export type ScaleId = (typeof SCALE_STEPS)[number]["id"];
export const OBJECTS = SCALE_STEPS.filter((s): s is Exclude<(typeof SCALE_STEPS)[number], { id: "gap" }> => s.id !== "gap");

/** How many times taller than the gap under the head a thing of `nm` is. */
export const timesGap = (nm: number) => nm / FLYING_HEIGHT_NM;

export const SCALE_VIEW = { width: 640, height: 300, headX: 500, surfaceY: 250 } as const;
/** The view at each zoom step is this many times wider than the thing it frames. */
const FRAME = 5;
export const viewNmFor = (nm: number) => nm * FRAME;

export type ScaleItem = { readonly id: ScaleId; readonly cx: number; readonly r: number };

/** The objects resting on the platter in front of the head, in SVG pixels, for a view `viewNm` wide. Objects fully out of view are left out. */
export function scaleLayout(viewNm: number): { pxPerNm: number; gapPx: number; items: ScaleItem[] } {
  const pxPerNm = SCALE_VIEW.width / viewNm;
  const items = OBJECTS.map((o) => ({ id: o.id, cx: SCALE_VIEW.headX - 0.75 * o.nm * pxPerNm, r: (o.nm / 2) * pxPerNm })).filter(
    (it) => it.cx + it.r > 0 && it.cx - it.r < SCALE_VIEW.width,
  );
  return { pxPerNm, gapPx: FLYING_HEIGHT_NM * pxPerNm, items };
}

/** A length for people to read: "80 µm", "250 nm", "3 nm". */
export const formatNm = (nm: number) => (nm >= 1000 ? `${+(nm / 1000).toPrecision(3)} µm` : `${+nm.toPrecision(3)} nm`);

/** A round scale-bar length (1, 2 or 5 times a power of ten) about a fifth of the view or less. */
export function scaleBarNm(viewNm: number): number {
  const target = viewNm / 5;
  const power = 10 ** Math.floor(Math.log10(target));
  return [5, 2, 1].map((m) => m * power).find((v) => v <= target)!;
}
