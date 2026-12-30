export type Cut = "single" | "left" | "right";

/** Cuts a number into tokens. `left` takes groups of three from the left, as GPT-4's tokenizer does. */
export function cutNumber(digits: string, cut: Cut): string[] {
  if (cut === "single") return [...digits];
  if (cut === "left") return digits.match(/\d{1,3}/g) ?? [];
  const first = digits.length % 3;
  return [...(first ? [digits.slice(0, first)] : []), ...(digits.slice(first).match(/\d{3}/g) ?? [])];
}

export type Block = {
  digits: string;
  /** The place of its last digit: 0 for ones, 1 for tens, and so on. */
  place: number;
};
/** Where each token sits when the numbers are written one below the other, aligned at the ones. */
export function blocks(digits: string, cut: Cut): Block[] {
  let left = digits.length;
  return cutNumber(digits, cut).map((d) => ({ digits: d, place: (left -= d.length) }));
}

/**
 * The places where a token of `a` and a token of `b` can be added to each other. They must end at the same place, and
 * where one is shorter, its number must have no digits left in front of it.
 */
export const matchedPlaces = (a: readonly Block[], b: readonly Block[]): number[] =>
  a.flatMap((x, i) => {
    const j = b.findIndex((y) => y.place === x.place);
    if (j < 0) return [];
    const [p, q] = [x.digits.length, b[j]!.digits.length];
    return p === q || (p < q ? i === 0 : j === 0) ? [x.place] : [];
  });

/** True when every token of the shorter number has a partner, so the sum can be done token by token. */
export const linesUp = (a: readonly Block[], b: readonly Block[]) => matchedPlaces(a, b).length === Math.min(a.length, b.length);

const digitCount = (x: readonly Block[]) => (x[0] ? x[0].place + x[0].digits.length : 0);
/**
 * Tokens that have digits of the other number above or below them but no partner at the same place. A token wholly in
 * front of the shorter number has nothing to be added to, as on paper, so it is not listed.
 */
export function unpaired(a: readonly Block[], b: readonly Block[]): Block[] {
  const m = matchedPlaces(a, b);
  const lone = (x: readonly Block[], other: readonly Block[]) => x.filter((k) => !m.includes(k.place) && k.place < digitCount(other));
  return [...lone(a, b), ...lone(b, a)];
}
