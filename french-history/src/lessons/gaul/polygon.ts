import { MAINLAND, type LonLat } from "../../components/geo";

/** Even-odd ray casting. True when the point lies inside the ring. */
export function inside([x, y]: LonLat, ring: readonly LonLat[]): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** The present-day coastline from vertex `from` to vertex `to`, inclusive, so territories share its exact edge. */
export const coast = (from: number, to: number): readonly LonLat[] =>
  from <= to ? MAINLAND.slice(from, to + 1) : MAINLAND.slice(to, from + 1).reverse();
