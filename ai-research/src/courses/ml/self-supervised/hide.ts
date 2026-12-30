import type { Bi } from "../../../i18n";
import { range, softmax, sum } from "../../../lib/math";

const words = (lines: readonly string[]) => lines.map((l) => l.split(" "));

/** A made-up text for the small model to read. The Japanese is already split into words. */
export const TEXT: Bi<readonly (readonly string[])[]> = {
  en: words([
    "the dog sleeps on the floor",
    "a boy reads a book in the garden",
    "the cat drinks milk in the kitchen",
    "the bird sings in the tree",
    "the girl eats bread in the kitchen",
    "a small cat sleeps on the chair",
    "the dog drinks cold water in the garden",
    "the girl reads a book on the chair",
    "the bird eats seeds in the garden",
    "the boy drinks warm milk in the morning",
    "the cat eats meat in the kitchen",
    "the girl drinks tea in the garden",
    "the boy eats warm bread in the morning",
    "a dog drinks water in the kitchen",
    "the cat sleeps on the warm floor",
    "the bird sings in the morning",
    "a cat drinks warm milk in the evening",
    "the boy sits on the floor",
    "the dog eats meat in the garden",
    "the girl reads a book in the evening",
    "a bird sits in the tree",
    "the girl drinks cold milk in the morning",
    "the boy eats bread in the garden",
    "the cat sits on the chair",
  ]),
  ja: words([
    "犬 が 床 で 眠る",
    "男の子 が 庭 で 本 を 読む",
    "猫 が 台所 で 牛乳 を 飲む",
    "鳥 が 木 で 歌う",
    "女の子 が 台所 で パン を 食べる",
    "小さい 猫 が いす で 眠る",
    "犬 が 庭 で 冷たい 水 を 飲む",
    "女の子 が いす で 本 を 読む",
    "鳥 が 庭 で 種 を 食べる",
    "男の子 が 朝 に 温かい 牛乳 を 飲む",
    "猫 が 台所 で 肉 を 食べる",
    "女の子 が 庭 で お茶 を 飲む",
    "男の子 が 朝 に 温かい パン を 食べる",
    "犬 が 台所 で 水 を 飲む",
    "猫 が 温かい 床 で 眠る",
    "鳥 が 朝 に 歌う",
    "猫 が 夜 に 温かい 牛乳 を 飲む",
    "男の子 が 床 で 休む",
    "犬 が 庭 で 肉 を 食べる",
    "女の子 が 夜 に 本 を 読む",
    "鳥 が 木 で 休む",
    "女の子 が 朝 に 冷たい 牛乳 を 飲む",
    "男の子 が 庭 で パン を 食べる",
    "猫 が いす で 休む",
  ]),
};

/** A sentence that is not in the text above. */
export const NEW_SENTENCE: Bi<readonly string[]> = {
  en: "the girl drinks warm milk in the kitchen".split(" "),
  ja: "女の子 が 台所 で 温かい 牛乳 を 飲む".split(" "),
};

/** `next` hides a word and everything after it. `masked` hides only that word. */
export type Mode = "next" | "masked";
const OFFSETS: Readonly<Record<Mode, readonly number[]>> = { next: [-1, -2], masked: [-1, -2, 1, 2] };
const EDGE = "";

/** Each word that can be hidden is one training example. A sentence's first word has nothing before it to predict it from. */
export const hideable = (sentence: readonly string[], mode: Mode) => range(sentence.length).filter((i) => mode === "masked" || i > 0);

/** What the model may look at. `null` marks the hidden word. */
export const visible = (sentence: readonly string[], at: number, mode: Mode): (string | null)[] => [
  ...sentence.slice(0, at),
  null,
  ...(mode === "masked" ? sentence.slice(at + 1) : []),
];

type Guess = { word: string; p: number };

/**
 * Guesses a hidden word from counts alone: how often each word appeared in the text, and how often it had each of these
 * neighbors (a naive Bayes model with a little smoothing). Sorted from the most likely.
 */
export function guess(vocabulary: readonly string[], read: readonly (readonly string[])[], sentence: readonly string[], at: number, mode: Mode): Guess[] {
  const near = (s: readonly string[], i: number, by: number) => s[i + by] ?? EDGE;
  const small = 0.1;
  const scores = vocabulary.map((word) => {
    const seen = read.flatMap((s) => s.flatMap((w, i) => (w === word ? [{ s, i }] : [])));
    return sum([
      Math.log(seen.length + small),
      ...OFFSETS[mode].map((by) => Math.log((seen.filter(({ s, i }) => near(s, i, by) === near(sentence, at, by)).length + small) / (seen.length + small * vocabulary.length))),
    ]);
  });
  return softmax(scores)
    .map((p, i) => ({ word: vocabulary[i]!, p }))
    .sort((a, b) => b.p - a.p);
}

export const vocabulary = (text: readonly (readonly string[])[]) => [...new Set(text.flat())].sort();

/** The words that share the highest probability. More than one means the counts give no reason to prefer any of them. */
export const leaders = (guesses: readonly Guess[]) => guesses.filter((g) => g.p > guesses[0]!.p - 1e-12);
