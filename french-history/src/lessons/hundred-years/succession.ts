import type { Bi } from "../../i18n";

export type PersonId =
  | "philip3" | "philip4" | "charlesValois" | "louis10" | "philip5" | "charles4" | "isabella" | "joan" | "edward3" | "philip6";

export type Person = {
  readonly id: PersonId;
  readonly name: Bi;
  readonly sex: "m" | "f";
  readonly born: number;
  readonly died: number;
  readonly parent: PersonId | null;
  /** Birth years that sources give only roughly. */
  readonly bornCirca?: true;
  readonly title: Bi;
};

/** The French royal family in 1328, siblings in birth order. Only the people the 1328 question turns on. */
export const PEOPLE: readonly Person[] = [
  { id: "philip3", name: { en: "Philip III", ja: "フィリップ3世" }, sex: "m", born: 1245, died: 1285, parent: null, title: { en: "King of France", ja: "フランス王" } },
  { id: "philip4", name: { en: "Philip IV", ja: "フィリップ4世" }, sex: "m", born: 1268, died: 1314, parent: "philip3", title: { en: "King of France", ja: "フランス王" } },
  { id: "charlesValois", name: { en: "Charles of Valois", ja: "ヴァロワ伯シャルル" }, sex: "m", born: 1270, died: 1325, parent: "philip3", title: { en: "Count, never king", ja: "王にならなかった伯爵" } },
  { id: "louis10", name: { en: "Louis X", ja: "ルイ10世" }, sex: "m", born: 1289, died: 1316, parent: "philip4", title: { en: "King of France", ja: "フランス王" } },
  { id: "philip5", name: { en: "Philip V", ja: "フィリップ5世" }, sex: "m", born: 1291, died: 1322, parent: "philip4", bornCirca: true, title: { en: "King of France", ja: "フランス王" } },
  { id: "charles4", name: { en: "Charles IV", ja: "シャルル4世" }, sex: "m", born: 1294, died: 1328, parent: "philip4", title: { en: "Last king, died 1328", ja: "最後の王。1328年に死去" } },
  { id: "isabella", name: { en: "Isabella", ja: "イザベル" }, sex: "f", born: 1295, died: 1358, parent: "philip4", bornCirca: true, title: { en: "Queen of England", ja: "イングランド王妃" } },
  { id: "joan", name: { en: "Joan", ja: "ジャンヌ" }, sex: "f", born: 1312, died: 1349, parent: "louis10", title: { en: "Queen of Navarre from 1328", ja: "1328年からナバラ女王" } },
  { id: "edward3", name: { en: "Edward III", ja: "エドワード3世" }, sex: "m", born: 1312, died: 1377, parent: "isabella", title: { en: "King of England", ja: "イングランド王" } },
  { id: "philip6", name: { en: "Philip VI", ja: "フィリップ6世" }, sex: "m", born: 1293, died: 1350, parent: "charlesValois", title: { en: "Count of Valois", ja: "ヴァロワ伯" } },
];

export const LAST_KING: PersonId = "charles4";
const YEAR = 1328;

/** Two answers to the question of 1328. Everyone agreed that a woman could not reign herself. */
export type Rule = "male-line" | "through-mother";

/** What a student sees beside each person when a rule is chosen. */
export type Standing = "last-king" | "dead" | "woman" | "through-woman" | "farther" | "heir";

const byId = new Map(PEOPLE.map((p) => [p.id, p]));
const person = (id: PersonId) => byId.get(id)!;

/** The person, then their parent, up to the family's founder. */
const lineage = (id: PersonId): PersonId[] => {
  const line: PersonId[] = [];
  for (let at: PersonId | null = id; at; at = person(at).parent) line.push(at);
  return line;
};

/** The nearest ancestor two people share, and each one's line up to it. */
function meet(a: PersonId, b: PersonId) {
  const up = lineage(a);
  const down = lineage(b);
  const common = up.find((x) => down.includes(x))!;
  return { up: up.slice(0, up.indexOf(common) + 1), down: down.slice(0, down.indexOf(common)) };
}

/** Charles IV up to the nearest ancestor he shares with `to`, then down to `to`. */
export function kinPath(to: PersonId): readonly PersonId[] {
  const { up, down } = meet(LAST_KING, to);
  return [...up, ...down.reverse()];
}

/** Steps from Charles IV to the person through their family tree. A nephew is 3, a cousin 4. */
export const degree = (id: PersonId) => kinPath(id).length - 1;

/** Does the person's claim pass through a woman on the way down from the shared ancestor? */
const throughWoman = (id: PersonId) => meet(LAST_KING, id).down.slice(1).some((p) => person(p).sex === "f");

const alive = (p: Person) => p.died > YEAR;

/** The nearest living man related to Charles IV, counting only the relatives the rule allows. */
export function heir(rule: Rule): PersonId {
  const allowed = PEOPLE.filter((p) => alive(p) && p.sex === "m" && !(rule === "male-line" && throughWoman(p.id)));
  return allowed.reduce((best, p) => (degree(p.id) < degree(best.id) ? p : best)).id;
}

export function standing(rule: Rule): Record<PersonId, Standing> {
  const chosen = heir(rule);
  return Object.fromEntries(
    PEOPLE.map((p): [PersonId, Standing] => [
      p.id,
      p.id === LAST_KING ? "last-king"
        : p.id === chosen ? "heir"
        : !alive(p) ? "dead"
        : p.sex === "f" ? "woman"
        : rule === "male-line" && throughWoman(p.id) ? "through-woman"
        : "farther",
    ]),
  ) as Record<PersonId, Standing>;
}
