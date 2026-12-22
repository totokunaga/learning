export type Bit = 0 | 1;
export const BITS = [0, 1] as const;

/** How long each bit's path takes, in nanoseconds. Bit 0 has a short path, bit 1 a long one. */
export const DELAY: Record<Bit, number> = { 0: 0.1, 1: 0.3 };
export const SLOWEST = Math.max(DELAY[0], DELAY[1]);

export const SENT: readonly number[] = [0, 1, 2, 3, 0, 1];
export const UNCLOCKED_GAP = 0.5;
const EPS = 1e-9;

export type Send = { t: number; value: number };
export type Reading = { t: number; value: number; intended: number };

const bitOf = (value: number, bit: Bit): Bit => ((value >> bit) & 1) as Bit;

export function sendsEvery(gap: number): Send[] {
  return SENT.map((value, k) => ({ t: k * gap, value }));
}

/** The level of one wire at the receiver, at time t. Before the first send arrives, every wire is 0. */
export function levelAt(sends: readonly Send[], bit: Bit, t: number): Bit {
  let level: Bit = 0;
  for (const s of sends) if (s.t + DELAY[bit] <= t + EPS) level = bitOf(s.value, bit);
  return level;
}

export const valueAt = (sends: readonly Send[], t: number) => levelAt(sends, 0, t) + 2 * levelAt(sends, 1, t);

/** A receiver with no clock acts on every change it sees. */
export function unclockedReadings(sends: readonly Send[]): Reading[] {
  const arrivals = sends
    .flatMap((s, k) => BITS.map((bit) => ({ t: s.t + DELAY[bit], k })))
    .sort((a, b) => a.t - b.t);
  const readings: Reading[] = [];
  let last = 0;
  for (const { t, k } of arrivals) {
    const value = valueAt(sends, t);
    if (value !== last) readings.push({ t, value, intended: sends[k]!.value });
    last = value;
  }
  return readings;
}

/** The sender changes on each tick, and the receiver reads on the next tick. */
export function clockedReadings(period: number): { sends: Send[]; readings: Reading[] } {
  const sends = sendsEvery(period);
  const readings = sends.map((s) => {
    const t = s.t + period;
    return { t, value: valueAt(sends, t), intended: s.value };
  });
  return { sends, readings };
}

export const wrong = (readings: readonly Reading[]) => readings.filter((r) => r.value !== r.intended).length;
