export type Bit = 0 | 1;

/** Typical loss of standard fiber at 1550 nm. */
export const LOSS_DB_PER_KM = 0.2;
/** The demo's receiver needs at least 1% of the light the laser sent, which is 20 dB of loss. */
export const MIN_SHARE = 0.01;

export function bitsOf(byte: number): readonly Bit[] {
  return Array.from({ length: 8 }, (_, k) => ((byte >> (7 - k)) & 1) as Bit);
}

export function byteOf(bits: readonly Bit[]): number {
  return bits.reduce<number>((n, b) => n * 2 + b, 0);
}

/** Share of the light left after `km` of fiber, when amplifiers split it into equal spans and restore the light at each. */
export function lightLeft(km: number, amplifiers: number): number {
  const span = km / (amplifiers + 1);
  return 10 ** (-(LOSS_DB_PER_KM * span) / 10);
}

/** The receiver turns each pulse it can see into a 1 and everything else into a 0. */
export function receive(bits: readonly Bit[], share: number): readonly Bit[] {
  return bits.map((b) => (b === 1 && share >= MIN_SHARE ? 1 : 0));
}
