/** A seat in a half-circle chart, in units where the outer row has radius 1. y is negative upward. */
export type Seat = { x: number; y: number; row: number };

/**
 * `n` seats in `rows` concentric half rings, from radius `inner` to 1, ordered from the left end
 * of the arc to the right end, so that consecutive seats form wedges. Each row gets seats in
 * proportion to its length, which keeps the spacing even.
 */
export function hemicycle(n: number, rows: number, inner = 0.4): Seat[] {
  const radii = Array.from({ length: rows }, (_, i) => inner + ((1 - inner) * i) / Math.max(1, rows - 1));
  const total = radii.reduce((a, r) => a + r, 0);
  const counts = radii.map((r) => Math.floor((n * r) / total));
  // Hand the seats lost to rounding to the outer rows, which have the most room.
  for (let i = rows - 1, left = n - counts.reduce((a, c) => a + c, 0); left > 0; i = (i - 1 + rows) % rows, left--) counts[i]!++;
  const seats: (Seat & { angle: number })[] = [];
  radii.forEach((r, row) => {
    const k = counts[row]!;
    for (let j = 0; j < k; j++) {
      const angle = k === 1 ? Math.PI / 2 : Math.PI - (Math.PI * j) / (k - 1);
      seats.push({ x: r * Math.cos(angle), y: -r * Math.sin(angle), row, angle });
    }
  });
  return seats.sort((a, b) => b.angle - a.angle || a.row - b.row).map(({ x, y, row }) => ({ x, y, row }));
}
