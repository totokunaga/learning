/** The course's running example: one rule of a meeting room app, "a room holds one meeting at a time". */

/** Minutes since midnight. A booking covers `start` up to, but not including, `end`. */
export type Booking = { room: string; start: number; end: number };

/** Decides whether `next` may join the bookings that already exist. */
export type CanBook = (existing: readonly Booking[], next: Booking) => boolean;

export type Case = { id: CaseId; existing: readonly Booking[]; next: Booking; expected: boolean };

export type CaseId = "empty-room" | "same-time" | "partial-overlap" | "back-to-back" | "other-room" | "inside" | "around" | "ends-before-start";

const at = (h: number, m = 0) => h * 60 + m;
const book = (start: number, end: number, room = "A"): Booking => ({ room, start, end });
const tenToEleven = [book(at(10), at(11))];

/** The tests the agent can read while it works. */
export const VISIBLE: readonly Case[] = [
  { id: "empty-room", existing: [], next: book(at(10), at(11)), expected: true },
  { id: "same-time", existing: tenToEleven, next: book(at(10), at(11)), expected: false },
  { id: "partial-overlap", existing: tenToEleven, next: book(at(10, 30), at(11, 30)), expected: false },
];

/** Scenarios the agent never sees. They come from the spec, not from the code. */
export const HOLDOUT: readonly Case[] = [
  { id: "back-to-back", existing: tenToEleven, next: book(at(11), at(12)), expected: true },
  { id: "other-room", existing: tenToEleven, next: book(at(10), at(11), "B"), expected: true },
  { id: "inside", existing: tenToEleven, next: book(at(10, 15), at(10, 45)), expected: false },
  { id: "around", existing: tenToEleven, next: book(at(9), at(12)), expected: false },
  { id: "ends-before-start", existing: [], next: book(at(11), at(10)), expected: false },
];

export type AttemptId = "gamed" | "off-by-one" | "correct";

export type Version = { id: AttemptId; source: string; canBook: CanBook };

/** Three versions of the rule an agent might write. `source` is the text of `canBook`, and a test keeps the two in step. */
export const VERSIONS: Readonly<Record<AttemptId, Version>> = {
  gamed: {
    id: "gamed",
    source: "(existing, next) => existing.length === 0",
    canBook: (existing) => existing.length === 0,
  },
  "off-by-one": {
    id: "off-by-one",
    source: `(existing, next) =>
  next.start < next.end &&
  existing.every((b) => b.room !== next.room || next.start > b.end || next.end < b.start)`,
    canBook: (existing, next) =>
      next.start < next.end && existing.every((b) => b.room !== next.room || next.start > b.end || next.end < b.start),
  },
  correct: {
    id: "correct",
    source: `(existing, next) =>
  next.start < next.end &&
  existing.every((b) => b.room !== next.room || next.start >= b.end || next.end <= b.start)`,
    canBook: (existing, next) =>
      next.start < next.end && existing.every((b) => b.room !== next.room || next.start >= b.end || next.end <= b.start),
  },
};

/** The cases that `canBook` gets wrong. */
export const failing = (canBook: CanBook, cases: readonly Case[]): readonly CaseId[] =>
  cases.filter((c) => canBook(c.existing, c.next) !== c.expected).map((c) => c.id);
