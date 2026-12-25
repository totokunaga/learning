/** The three orders of society. */
export type Estate = "clergy" | "nobility" | "third";
export const ESTATES: readonly Estate[] = ["clergy", "nobility", "third"];

/**
 * Splits `total` dots among the groups in proportion to `counts`, by largest remainder, so that
 * the dots always add up to `total`. A group with anyone in it gets at least one dot.
 */
export function apportion<K extends string>(counts: Readonly<Record<K, number>>, total: number): Record<K, number> {
  const keys = Object.keys(counts) as K[];
  const sum = keys.reduce((s, k) => s + counts[k], 0);
  const exact = keys.map((k) => (counts[k] / sum) * total);
  const out = Object.fromEntries(keys.map((k, i) => [k, counts[k] > 0 ? Math.max(1, Math.floor(exact[i]!)) : 0])) as Record<K, number>;
  let left = total - keys.reduce((s, k) => s + out[k], 0);
  const order = keys.map((k, i) => [k, exact[i]! - Math.floor(exact[i]!)] as const).sort((a, b) => b[1] - a[1]);
  for (let i = 0; left > 0; i = (i + 1) % order.length, left--) out[order[i]![0]]++;
  // The one-dot minimum can overshoot. Take the extra back from groups with dots to spare, smallest remainder first.
  while (left < 0) {
    const k = [...order].reverse().find(([k]) => out[k] > 1)?.[0];
    if (!k) break;
    out[k]--, left++;
  }
  return out;
}

/** The estate of each dot, in order: clergy first, then nobles, then the Third Estate. */
export const dotEstates = (dots: Readonly<Record<Estate, number>>): Estate[] => ESTATES.flatMap((e) => Array<Estate>(dots[e]).fill(e));

/** One historian's count of the three estates. */
export type Estimate = { id: "sieyes" | "low" | "high"; people: Readonly<Record<Estate, number>> };

/**
 * Sieyès counted 80,400 clergy and at most 110,000 nobles among 25 to 26 million people in
 * January 1789. Modern counts put the clergy at 115,000 to 150,000 (Hanson, Tackett) and the
 * nobles at 110,000 to 120,000 (Chaussinand-Nogaret) or as many as 400,000 (Doyle), among about
 * 28 million. They differ because each defines a noble family differently.
 */
export const ESTIMATES: readonly Estimate[] = [
  { id: "sieyes", people: { clergy: 80_400, nobility: 110_000, third: 25_500_000 - 190_400 } },
  { id: "low", people: { clergy: 115_000, nobility: 110_000, third: 28_000_000 - 225_000 } },
  { id: "high", people: { clergy: 150_000, nobility: 400_000, third: 28_000_000 - 550_000 } },
];

/** The estate of a person drawn at random: `r` is a number from 0 up to 1. */
export function drawEstate(people: Readonly<Record<Estate, number>>, r: number): Estate {
  const total = ESTATES.reduce((s, e) => s + people[e], 0);
  let at = r * total;
  for (const e of ESTATES) {
    if (at < people[e]) return e;
    at -= people[e];
  }
  return "third";
}
