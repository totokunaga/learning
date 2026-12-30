export type Label = { x: number; y: number; w: number; h: number };
type Box = { left: number; right: number; top: number; bottom: number };

/**
 * Moves the centers of label boxes apart until none overlap, keeping each as near to its start as it can, and inside
 * `box`. The same input always gives the same output.
 */
export function spread(labels: readonly Label[], box: Box, rounds = 220): { x: number; y: number }[] {
  const at = labels.map(({ x, y }, i) => ({ x: x + ((i % 3) - 1) * 0.5, y: y + (i % 2) * 0.5 }));
  for (let r = 0; r < rounds; r++) {
    let moved = false;
    for (let i = 0; i < at.length; i++)
      for (let j = i + 1; j < at.length; j++) {
        const [p, q, a, b] = [at[i]!, at[j]!, labels[i]!, labels[j]!];
        const over = { x: (a.w + b.w) / 2 - Math.abs(p.x - q.x), y: (a.h + b.h) / 2 - Math.abs(p.y - q.y) };
        if (over.x <= 0 || over.y <= 0) continue;
        moved = true;
        const axis = over.y <= over.x ? "y" : "x";
        const push = over[axis] / 2 + 0.2;
        const sign = p[axis] <= q[axis] ? 1 : -1;
        p[axis] -= sign * push;
        q[axis] += sign * push;
      }
    at.forEach((p, i) => {
      const { w, h } = labels[i]!;
      p.x = Math.max(box.left + w / 2, Math.min(box.right - w / 2, p.x));
      p.y = Math.max(box.top + h / 2, Math.min(box.bottom - h / 2, p.y));
    });
    if (!moved) break;
  }
  return at;
}

/** A rough width of a 13px label. A Japanese character is about twice as wide as a Latin one. */
export const textWidth = (s: string, size = 13) => [...s].reduce((w, c) => w + (c > "\u2e80" ? size * 1.02 : size * 0.58), 0);
