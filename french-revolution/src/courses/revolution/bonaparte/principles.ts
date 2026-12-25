/** What became of a principle of 1789–1794 under Bonaparte by the end of 1804. */
export type Verdict = "kept" | "dropped";

export type PrincipleId =
  | "equality"
  | "feudal"
  | "churchLands"
  | "talent"
  | "civilMarriage"
  | "inheritance"
  | "worship"
  | "elections"
  | "press"
  | "colonies"
  | "wives"
  | "workers"
  | "republic";

/** The cards in the order the sorter deals them, mixed so that neither pile comes first. */
export const PRINCIPLES: readonly { id: PrincipleId; verdict: Verdict }[] = [
  { id: "equality", verdict: "kept" },
  { id: "press", verdict: "dropped" },
  { id: "churchLands", verdict: "kept" },
  { id: "colonies", verdict: "dropped" },
  { id: "feudal", verdict: "kept" },
  { id: "wives", verdict: "dropped" },
  { id: "inheritance", verdict: "kept" },
  { id: "elections", verdict: "dropped" },
  { id: "talent", verdict: "kept" },
  { id: "workers", verdict: "dropped" },
  { id: "civilMarriage", verdict: "kept" },
  { id: "republic", verdict: "dropped" },
  { id: "worship", verdict: "kept" },
];

export type Answers = Partial<Record<PrincipleId, Verdict>>;

/** Which cards the student placed in the right pile, which in the wrong one, and which not yet. */
export function score(answers: Answers): { right: PrincipleId[]; wrong: PrincipleId[]; unsorted: PrincipleId[] } {
  const right: PrincipleId[] = [], wrong: PrincipleId[] = [], unsorted: PrincipleId[] = [];
  for (const { id, verdict } of PRINCIPLES) {
    const a = answers[id];
    (a === undefined ? unsorted : a === verdict ? right : wrong).push(id);
  }
  return { right, wrong, unsorted };
}
