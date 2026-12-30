import { clamp, gaussian, range, rng } from "../../../lib/math";

/** Scores go from 0 to 100, and dots share a column when their scores fall in the same bin. */
export const BIN = 2.5;
export const BINS = 100 / BIN;

export type Message = { spam: boolean; bin: number };
export type MailboxId = "half" | "rare";
const COUNTS: Readonly<Record<MailboxId, readonly [ordinary: number, spam: number]>> = { half: [100, 100], rare: [190, 10] };

/** Made-up scores. Spam scores higher on average, but the two kinds overlap. */
const draw = ([ordinary, spam]: readonly [number, number], seed: number): Message[] => {
  const rand = rng(seed);
  const bin = (middle: number) => Math.floor(clamp(middle + 14 * gaussian(rand), 0, 99.9) / BIN);
  return [...range(ordinary).map(() => ({ spam: false, bin: bin(36) })), ...range(spam).map(() => ({ spam: true, bin: bin(66) }))];
};
export const MAILBOX: Readonly<Record<MailboxId, readonly Message[]>> = { half: draw(COUNTS.half, 12), rare: draw(COUNTS.rare, 3) };

export type Counts = { caught: number; missed: number; falseAlarms: number; leftAlone: number };
/** Every message in bin `from` or above is flagged as spam. */
export function count(messages: readonly Message[], from: number): Counts {
  const n = (spam: boolean, flagged: boolean) => messages.filter((m) => m.spam === spam && m.bin >= from === flagged).length;
  return { caught: n(true, true), missed: n(true, false), falseAlarms: n(false, true), leftAlone: n(false, false) };
}

export type Scores = { accuracy: number; precision: number | null; recall: number };
/** Precision is `null` when nothing is flagged, because there is nothing to divide by. */
export const scores = ({ caught, missed, falseAlarms, leftAlone }: Counts): Scores => ({
  accuracy: (caught + leftAlone) / (caught + missed + falseAlarms + leftAlone),
  precision: caught + falseAlarms === 0 ? null : caught / (caught + falseAlarms),
  recall: caught / (caught + missed),
});
