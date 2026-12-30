import { range, rng } from "../../../lib/math";

export const ESSAYS = 400;

type Detector = {
  /** The share of all essays that AI wrote. */
  share: number;
  /** The chance that an AI essay is flagged, and that a human essay is flagged. */
  catches: number;
  falseAlarms: number;
};
type Essay = { id: number; ai: boolean; flagged: boolean };
type Counts = Readonly<Record<"aiFlagged" | "humanFlagged" | "aiPassed" | "humanPassed", number>>;

/** A fixed shuffled order, so moving a slider changes as few essays as possible. */
const ORDER = (() => {
  const rand = rng(4);
  return range(ESSAYS)
    .map((id) => ({ id, key: rand() }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.id);
})();

export function count({ share, catches, falseAlarms }: Detector): Counts {
  const ai = Math.round(ESSAYS * share);
  const aiFlagged = Math.round(ai * catches);
  const humanFlagged = Math.round((ESSAYS - ai) * falseAlarms);
  return { aiFlagged, humanFlagged, aiPassed: ai - aiFlagged, humanPassed: ESSAYS - ai - humanFlagged };
}

/** 400 essays that match the three rates as closely as whole essays can. */
export function essays(d: Detector): Essay[] {
  const c = count(d);
  const ai = c.aiFlagged + c.aiPassed;
  return ORDER.map((id, k) => ({ id, ai: k < ai, flagged: k < ai ? k < c.aiFlagged : k - ai < c.humanFlagged })).sort((a, b) => a.id - b.id);
}

/** Which kind of essay the flagged pile holds more of, counted in whole essays as the picture shows them. */
export const lean = (c: Counts): "human" | "even" | "ai" => (c.aiFlagged < c.humanFlagged ? "human" : c.aiFlagged > c.humanFlagged ? "ai" : "even");

/** Bayes' rule with the exact rates: the chance that AI wrote an essay, given that it was flagged. */
export function posterior({ share, catches, falseAlarms }: Detector): number | null {
  const flagged = catches * share + falseAlarms * (1 - share);
  return flagged === 0 ? null : (catches * share) / flagged;
}

/** Where each essay goes, as a column and row inside its group. */
type Slot = { group: "all" | "flagged" | "passed"; index: number };
export function slots(list: readonly Essay[], sorted: boolean): Slot[] {
  if (!sorted) return list.map((e) => ({ group: "all", index: e.id }));
  const place = new Map<number, Slot>();
  for (const flagged of [true, false])
    list
      .filter((e) => e.flagged === flagged)
      .sort((a, b) => Number(b.ai) - Number(a.ai) || a.id - b.id)
      .forEach((e, index) => place.set(e.id, { group: flagged ? "flagged" : "passed", index }));
  return list.map((e) => place.get(e.id)!);
}
