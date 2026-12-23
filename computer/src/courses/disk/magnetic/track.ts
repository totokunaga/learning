export type Bit = 0 | 1;

/** Which way a region of the magnetic film points. "up" puts its north pole at the top. */
export type Pole = "up" | "down";

/** The region before the first bit. The drive writes it the same way every time, so the first bit has something to compare with. */
export const LEAD_IN: Pole = "up";

export const flip = (p: Pole): Pole => (p === "up" ? "down" : "up");

/**
 * The regions a write head leaves on the track. `regions[0]` is the lead-in and `regions[i + 1]` holds bit `i`.
 * A 1 flips the direction at the start of its region. A 0 keeps the direction of the region before it.
 */
export function writeTrack(bits: readonly Bit[]): Pole[] {
  const regions: Pole[] = [LEAD_IN];
  for (const bit of bits) regions.push(bit ? flip(regions.at(-1)!) : regions.at(-1)!);
  return regions;
}

/** A flip between `regions[boundary - 1]` and `regions[boundary]`. `sign` is +1 for down to up and -1 for up to down. */
export type Pulse = { readonly boundary: number; readonly sign: 1 | -1 };

/** What a read head reports as it passes the regions: a pulse at every flip, and the bits those pulses spell. */
export function readTrack(regions: readonly Pole[]): { pulses: Pulse[]; bits: Bit[] } {
  const pulses: Pulse[] = [];
  const bits: Bit[] = [];
  for (let i = 1; i < regions.length; i++) {
    const changed = regions[i] !== regions[i - 1];
    if (changed) pulses.push({ boundary: i, sign: regions[i] === "up" ? 1 : -1 });
    bits.push(changed ? 1 : 0);
  }
  return { pulses, bits };
}

/** Half-width of one pulse, in region widths. */
export const PULSE_WIDTH = 0.16;

/** Read signal at position `x`, measured in region widths from the start of the track. Boundary `i` sits at `x = i`. */
export function signalAt(pulses: readonly Pulse[], x: number): number {
  let s = 0;
  for (const p of pulses) s += p.sign / (1 + ((x - p.boundary) / PULSE_WIDTH) ** 2);
  return s;
}

/** The track while a write head at position `x` (in region widths) moves along it: regions it has reached hold the new direction. */
export function partlyWritten(before: readonly Pole[], after: readonly Pole[], x: number): Pole[] {
  return after.map((pole, i) => (i + 0.5 <= x ? pole : before[i]!));
}
