import { readBit, type Bit } from "../cell/cell";

export { HALF, readBit, type Bit } from "../cell/cell";

/** A small DRAM bank. Every array is row-major and holds one entry per cell. */
export type Bank = {
  rows: number;
  cols: number;
  /** What was last written, so the demo can count wrong bits. */
  written: readonly Bit[];
  charge: readonly number[];
  /** The share of its charge each cell loses per tick. Some cells leak much faster than others. */
  leak: readonly number[];
};

export const MIN_LEAK = 0.012;
export const MAX_LEAK = 0.085;

/** A fixed hash in [0, 1), so the same cells are leaky every time the page loads. */
function noise(i: number, salt: number): number {
  let h = Math.imul(i + 1, 2654435761) ^ Math.imul(salt + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h ^= h >>> 13;
  return (h >>> 0) / 2 ** 32;
}

export function makeBank(rows: number, cols: number): Bank {
  const cells = Array.from({ length: rows * cols }, (_, i) => i);
  const written = cells.map((i): Bit => (noise(i, 1) < 0.6 ? 1 : 0));
  return {
    rows,
    cols,
    written,
    charge: written.map((b) => b),
    leak: cells.map((i) => MIN_LEAK + (MAX_LEAK - MIN_LEAK) * noise(i, 2) ** 3),
  };
}

/** Time passes. Every capacitor loses part of its charge. An empty one has nothing to lose. */
export function tick(bank: Bank): Bank {
  return { ...bank, charge: bank.charge.map((c, i) => c * (1 - bank.leak[i]!)) };
}

/** Reads one row through the sense amplifiers and writes back what they saw, at full charge. */
export function refreshRow(bank: Bank, row: number): Bank {
  const start = row * bank.cols;
  const end = start + bank.cols;
  return { ...bank, charge: bank.charge.map((c, i) => (i >= start && i < end ? readBit(c) : c)) };
}

export const wrongBits = (bank: Bank) => bank.charge.filter((c, i) => readBit(c) !== bank.written[i]).length;

export type Sim = {
  bank: Bank;
  ticks: number;
  /** The row the next refresh will rewrite. */
  sweep: number;
  /** The row refreshed on the last tick, if any. */
  refreshed: number | null;
};

export const startSim = (rows: number, cols: number): Sim => ({ bank: makeBank(rows, cols), ticks: 0, sweep: 0, refreshed: null });

/** One tick: every cell leaks, then, with refresh on, one row is rewritten and the sweep moves down. */
export function step(sim: Sim, refreshOn: boolean): Sim {
  const leaked = tick(sim.bank);
  if (!refreshOn) return { ...sim, bank: leaked, ticks: sim.ticks + 1, refreshed: null };
  return {
    bank: refreshRow(leaked, sim.sweep),
    ticks: sim.ticks + 1,
    sweep: (sim.sweep + 1) % sim.bank.rows,
    refreshed: sim.sweep,
  };
}

/** An SRAM cell is two inverters in a loop. Each one drives its output from the other's. */
export type SramCell = { q: Bit; qBar: Bit };

const not = (b: Bit): Bit => (b ? 0 : 1);

export const sramWrite = (bit: Bit): SramCell => ({ q: bit, qBar: not(bit) });

export const sramTick = ({ q, qBar }: SramCell): SramCell => ({ q: not(qBar), qBar: not(q) });

/** The same bit written into one DRAM cell and one SRAM cell, then left alone. */
export type Pair = { written: Bit; dram: number; sram: SramCell; ticks: number };

export const PAIR_LEAK = 0.06;

export const writePair = (bit: Bit): Pair => ({ written: bit, dram: bit, sram: sramWrite(bit), ticks: 0 });

export function waitTick(p: Pair): Pair {
  return { ...p, dram: p.dram * (1 - PAIR_LEAK), sram: sramTick(p.sram), ticks: p.ticks + 1 };
}
