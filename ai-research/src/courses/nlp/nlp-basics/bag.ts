import type { Bi } from "../../../i18n";
import { range } from "../../../lib/math";

export type GroupSize = 1 | 2 | 3;

export const SENTENCE: Bi<readonly string[]> = {
  en: "the food is good but the service is bad".split(" "),
  ja: "味 は よい が 接客 は 悪い".split(" "),
};
/** The two words whose swap turns the review around. */
export const KEY_WORDS: Bi<readonly [number, number]> = { en: [1, 6], ja: [0, 4] };

/** How often each group of `n` neighboring words appears. With `n` = 1 this is a bag of words. */
export function bag(words: readonly string[], n: GroupSize): ReadonlyMap<string, number> {
  const out = new Map<string, number>();
  for (const i of range(words.length - n + 1)) {
    const group = words.slice(i, i + n).join(" ");
    out.set(group, (out.get(group) ?? 0) + 1);
  }
  return out;
}

/** Groups that one bag has more of than the other. */
export const extra = (a: ReadonlyMap<string, number>, b: ReadonlyMap<string, number>) => [...a].filter(([g, n]) => n > (b.get(g) ?? 0)).map(([g]) => g);
export const sameBag = (a: ReadonlyMap<string, number>, b: ReadonlyMap<string, number>) => extra(a, b).length === 0 && extra(b, a).length === 0;

export const swap = (order: readonly number[], i: number, j: number) => order.map((v, k) => (k === i ? order[j]! : k === j ? order[i]! : v));
