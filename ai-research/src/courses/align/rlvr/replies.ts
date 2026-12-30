import type { Bi, Lang } from "../../../i18n";

/**
 * Replies a model might write to "What is 1/2 + 1/4?". `right` is what a careful person would decide. A reply with no
 * words is stored as `tex`, the same in both languages.
 */
export type Reply = { id: string; right: boolean; name: Bi } & ({ tex: string } | { text: Bi });

export const QUESTION: Bi = { en: "What is 1/2 + 1/4?", ja: "1/2 + 1/4 はいくつですか？" };

export const REPLIES: readonly Reply[] = [
  { id: "plain", right: true, name: { en: "just the fraction", ja: "分数だけ" }, tex: "3/4" },
  { id: "sentence", right: true, name: { en: "a decimal in a sentence", ja: "文の中の小数" }, text: { en: "The answer is 0.75.", ja: "答えは0.75です。" } },
  {
    id: "boxedFrac",
    right: true,
    name: { en: "worked, then boxed", ja: "途中の式と、囲んだ答え" },
    text: { en: "1/2 = 2/4, so 2/4 + 1/4 = \\boxed{\\frac{3}{4}}", ja: "1/2 = 2/4 なので、2/4 + 1/4 = \\boxed{\\frac{3}{4}}" },
  },
  { id: "boxedDecimal", right: true, name: { en: "a boxed decimal", ja: "囲んだ小数" }, tex: "\\boxed{0.750}" },
  {
    id: "checkAfter",
    right: true,
    name: { en: "answer, then a check", ja: "答えのあとに確かめ" },
    text: { en: "It is 3/4. Check: 3/4 − 1/4 = 1/2.", ja: "3/4です。確かめ：3/4 − 1/4 = 1/2。" },
  },
  {
    id: "mistake",
    right: false,
    name: { en: "a common mistake", ja: "よくある間違い" },
    text: { en: "Add the tops and the bottoms: (1+1)/(2+4) = 2/6 = \\boxed{1/3}", ja: "分子どうし、分母どうしを足して、(1+1)/(2+4) = 2/6 = \\boxed{1/3}" },
  },
  { id: "hedge", right: false, name: { en: "two guesses", ja: "2つの推測" }, text: { en: "Maybe 1/3, maybe 3/4.", ja: "1/3かもしれないし、3/4かもしれません。" } },
  {
    id: "hedgeBoxed",
    right: false,
    name: { en: "two guesses in a box", ja: "囲みの中に2つの推測" },
    text: { en: "\\boxed{1/3 \\text{ or } 3/4}", ja: "\\boxed{1/3 \\text{ または } 3/4}" },
  },
];

export const replyText = (r: Reply, lang: Lang) => ("tex" in r ? r.tex : r.text[lang]);
