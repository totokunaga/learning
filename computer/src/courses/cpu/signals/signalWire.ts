/** The wire is cut into cells. Each tick, every cell takes the level of the cell before it, and the first cell takes the sender's. */
export const CELLS = 36;
export const PULSE_TICKS = 6;

export type Wire = { readonly cells: readonly boolean[]; readonly level: boolean; readonly pulse: number };

export const START: Wire = { cells: Array.from({ length: CELLS }, () => false), level: false, pulse: 0 };

/** What the sender puts on the wire: its switch, or a pulse that is still going. */
export const input = (w: Wire) => w.level || w.pulse > 0;
export const received = (w: Wire) => w.cells[CELLS - 1]!;
export const settled = (w: Wire) => w.pulse === 0 && w.cells.every((c) => c === w.level);

export function step(w: Wire): Wire {
  return { ...w, cells: [input(w), ...w.cells.slice(0, -1)], pulse: Math.max(0, w.pulse - 1) };
}
