export const CELL_TYPES = ["SLC", "MLC", "TLC", "QLC"] as const;
export type CellType = (typeof CELL_TYPES)[number];

export const BITS: Readonly<Record<CellType, number>> = { SLC: 1, MLC: 2, TLC: 3, QLC: 4 };

/** One threshold voltage range on a 0..1 window, and the bits a cell in that range stands for. */
export type Range = { readonly lo: number; readonly hi: number; readonly bits: string };

export type Layout = {
  readonly ranges: readonly Range[];
  /** Read voltages, one between each pair of neighboring ranges. */
  readonly refs: readonly number[];
  /** Empty space between neighboring ranges, as a fraction of the window. */
  readonly gap: number;
};

/** Share of the window covered by the ranges themselves. The rest is gaps. */
const FILLED = 0.55;

/**
 * Neighboring levels use a Gray code, so they differ in one bit. The erased level, with no
 * trapped electrons, is all 1s.
 */
export function bitsOf(level: number, bits: number): string {
  const gray = level ^ (level >> 1);
  const ones = (1 << bits) - 1;
  return (ones & ~gray).toString(2).padStart(bits, "0");
}

export function layout(type: CellType): Layout {
  const bits = BITS[type];
  const n = 2 ** bits;
  const width = FILLED / n;
  const gap = (1 - FILLED) / (n - 1);
  const ranges = Array.from({ length: n }, (_, i) => {
    const lo = i * (width + gap);
    return { lo, hi: lo + width, bits: bitsOf(i, bits) };
  });
  const refs = ranges.slice(1).map((r, i) => (ranges[i]!.hi + r.lo) / 2);
  return { ranges, refs, gap };
}
