import type { LonLat } from "../../components/geo";

/** A closed ring of points. The last point joins back to the first. */
export type Ring = readonly LonLat[];

/** Even-odd ray casting. True when the point lies inside the ring. */
export function inside([x, y]: LonLat, ring: Ring): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Shoelace area of a ring in the units of its points. */
export function area(ring: readonly (readonly [number, number])[]): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    sum += xj * yi - xi * yj;
  }
  return Math.abs(sum) / 2;
}

/** SVG path data for rings already projected to x and y. */
export const svgPath = (rings: readonly (readonly (readonly [number, number])[])[], closed = true) =>
  rings
    .map(
      (ring) =>
        ring.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + (closed ? " Z" : ""),
    )
    .join(" ");

/** Great-circle distance in kilometers. */
export function distanceKm([lon1, lat1]: LonLat, [lon2, lat2]: LonLat): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}
