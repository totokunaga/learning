import type { Tape } from "./engine";

/** Where each step sits, in grid units: `along` follows the flow and `across` runs from 0 to 1. */
export type Spot = { along: number; across: number };

export function layout(tape: Tape): { spots: Spot[]; columns: number; widest: number } {
  const column: number[] = [];
  tape.forEach((s, i) => (column[i] = s.inputs.length ? 1 + Math.max(...s.inputs.map((x) => column[x.from]!)) : 0));
  /** An input moves up next to the first step that uses it, so its line stays short. */
  tape.forEach((s, i) => {
    if (s.inputs.length) return;
    const uses = tape.flatMap((t, k) => (t.inputs.some((x) => x.from === i) ? [column[k]!] : []));
    if (uses.length) column[i] = Math.min(...uses) - 1;
  });
  const columns = Math.max(...column) + 1;
  const groups = Array.from({ length: columns }, (_, c) => tape.flatMap((_, i) => (column[i] === c ? [i] : [])));
  const spots: Spot[] = [];
  /** From the output back, each step sits as close as it can to the steps that use it. */
  for (let c = columns - 1; c >= 0; c--) {
    const pull = (i: number) => {
      const at = tape.flatMap((t, k) => t.inputs.flatMap((x, slot) => (x.from === i && spots[k] ? [spots[k].across + slot * 0.01] : [])));
      return at.length ? at.reduce((a, b) => a + b, 0) / at.length : 0.5;
    };
    const order = groups[c]!.map((i) => ({ i, pull: pull(i) })).sort((a, b) => a.pull - b.pull);
    order.forEach(({ i }, k) => (spots[i] = { along: c, across: (k + 0.5) / order.length }));
  }
  return { spots, columns, widest: Math.max(...groups.map((g) => g.length)) };
}
