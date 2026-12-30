import type { Bi } from "../../../i18n";
import { HOLDOUT, VISIBLE, type CanBook, type CaseId } from "../example/booking";

/** The one sentence the spec starts with. */
export const BASE: Bi = { en: "A room holds one meeting at a time.", ja: "1つの部屋で同時に開ける会議は1つだけです。" };

export type SentenceId = "touching" | "rooms" | "order" | "scope";

/** Sentences the student can add. `en` is the wording of `example/spec.md`, and a test keeps the two in step. */
export const SENTENCES: readonly { id: SentenceId; text: Bi }[] = [
  { id: "touching", text: { en: "A meeting may start at the minute another one ends.", ja: "ある会議が終わる時刻ちょうどに、次の会議を始めてもかまいません。" } },
  { id: "rooms", text: { en: "Rooms are independent. A booking in room A never blocks room B.", ja: "部屋どうしは互いに独立しています。部屋Aに予約があっても、部屋Bの予約には影響しません。" } },
  { id: "order", text: { en: "A booking must end after it starts. Refuse it if it does not.", ja: "予約の終了は開始より後でなければなりません。そうでない予約は断ります。" } },
  { id: "scope", text: { en: "Out of scope: storage, accounts, and repeating meetings.", ja: "対象外：データの保存、アカウント、繰り返しの会議。" } },
];

/** One way to understand the spec. `true` means the reader takes that point the way the sentence would say it. */
type Reading = Readonly<Record<SentenceId, boolean>>;

const READINGS: readonly Reading[] = [true, false].flatMap((touching) =>
  [true, false].flatMap((rooms) => [true, false].flatMap((order) => [true, false].map((scope) => ({ touching, rooms, order, scope })))),
);

/** The rule a programmer would write from one reading of the spec. */
const ruleFor =
  (r: Reading): CanBook =>
  (existing, next) =>
    (!r.order || next.start < next.end) &&
    existing.every(
      (b) => (r.rooms && b.room !== next.room) || (r.touching ? next.start >= b.end || next.end <= b.start : next.start > b.end || next.end < b.start),
    );

export type Behavior = CaseId | "extra-features";

/** What the software will do. "guess" means that two programs can both fit the spec and still disagree. */
export type Outcome = "yes" | "no" | "guess";

export type Settled = { programs: number; behaviors: readonly { id: Behavior; outcome: Outcome }[] };

const agree = (answers: readonly boolean[]): Outcome => (answers.every(Boolean) ? "yes" : answers.some(Boolean) ? "guess" : "no");

/** Compares every program that fits the base sentence plus the added ones. */
export function settle(added: ReadonlySet<SentenceId>): Settled {
  const fits = READINGS.filter((r) => [...added].every((id) => r[id]));
  return {
    programs: fits.length,
    behaviors: [
      ...[...VISIBLE, ...HOLDOUT].map((c) => ({ id: c.id, outcome: agree(fits.map((r) => ruleFor(r)(c.existing, c.next))) })),
      { id: "extra-features" as const, outcome: agree(fits.map((r) => !r.scope)) },
    ],
  };
}
