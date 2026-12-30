import type { Bi, Lang } from "../../../i18n";

export type CaseId = "pronoun" | "phrase" | "sense";
/** Which of the two readings fits. */
export type Side = 0 | 1;
type Filler = { text: string; picks: Side };
type Reading = {
  icon: string;
  says: Bi;
  /** The word that the marked word belongs to under this reading. */
  to: Bi<number>;
};
type Case = {
  id: CaseId;
  name: Bi;
  /** A sentence as words. `null` is the word the student changes. */
  words: Bi<readonly (string | null)[]>;
  /** The word that can be read in two ways. */
  ask: Bi<number>;
  fillers: Bi<readonly [Filler, Filler]>;
  readings: readonly [Reading, Reading];
  question: Bi;
  /** What a reader has to know, for each filler. */
  because: readonly [Bi, Bi];
};

export const CASES: readonly Case[] = [
  {
    id: "pronoun",
    name: { en: "What is it?", ja: "「それ」はどれ？" },
    words: {
      en: ["The", "trophy", "does", "not", "fit", "in", "the", "suitcase", "because", "it", "is", null, "."],
      ja: ["トロフィー", "が", "スーツケース", "に", "入らない", "のは", "、", "それ", "が", null, "から", "です", "。"],
    },
    ask: { en: 9, ja: 7 },
    fillers: {
      en: [{ text: "too big", picks: 0 }, { text: "too small", picks: 1 }],
      ja: [{ text: "大きすぎる", picks: 0 }, { text: "小さすぎる", picks: 1 }],
    },
    readings: [
      { icon: "🏆", says: { en: "it is the trophy", ja: "それ＝トロフィー" }, to: { en: 1, ja: 0 } },
      { icon: "🧳", says: { en: "it is the suitcase", ja: "それ＝スーツケース" }, to: { en: 7, ja: 2 } },
    ],
    question: { en: "What does it stand for?", ja: "「それ」は何を指していますか？" },
    because: [
      { en: "You know that a thing that is too big does not go into a container. No rule of grammar says so.", ja: "大きすぎる物は入れ物に入らない、という知識があるからわかります。そう決める文法の規則はありません。" },
      { en: "You know that a container that is too small cannot hold much. The grammar did not change at all.", ja: "小さすぎる入れ物には、物が入りません。文法はまったく変わっていないのに、指すものが変わりました。" },
    ],
  },
  {
    id: "phrase",
    name: { en: "What goes with what?", ja: "どこにかかる？" },
    words: {
      en: ["I", "ate", "the", "pizza", "with", null, "."],
      ja: [null, "犬", "の", "首輪", "を", "見つけました", "。"],
    },
    ask: { en: 4, ja: 0 },
    fillers: {
      en: [{ text: "a fork", picks: 0 }, { text: "mushrooms", picks: 1 }],
      ja: [{ text: "眠そうな", picks: 0 }, { text: "革製の", picks: 1 }],
    },
    readings: [
      { icon: "🍴", says: { en: "with tells how I ate", ja: "犬のようすを表す" }, to: { en: 1, ja: 1 } },
      { icon: "🍕", says: { en: "with tells what is on the pizza", ja: "首輪のようすを表す" }, to: { en: 3, ja: 3 } },
    ],
    question: { en: "What does with belong to?", ja: "最初の言葉は、何を説明していますか？" },
    because: [
      { en: "You know that people eat with forks and do not put forks on a pizza.", ja: "眠くなるのは犬で、首輪は眠くなりません。それを知っているからわかります。" },
      { en: "You know that mushrooms are a topping and not a tool.", ja: "革で作るのは首輪で、犬は革製ではありません。それを知っているからわかります。" },
    ],
  },
  {
    id: "sense",
    name: { en: "One word, two meanings", ja: "1つの音に2つの意味" },
    words: {
      en: ["We", "walked", "to", "the", "bank", "to", null, "."],
      ja: ["長い", "はし", "を", null, "。"],
    },
    ask: { en: 4, ja: 1 },
    fillers: {
      en: [{ text: "catch fish", picks: 0 }, { text: "borrow money", picks: 1 }],
      ja: [{ text: "渡りました", picks: 0 }, { text: "洗いました", picks: 1 }],
    },
    readings: [
      { icon: "🌉", says: { en: "bank is the side of a river", ja: "はし＝橋" }, to: { en: 6, ja: 3 } },
      { icon: "🥢", says: { en: "bank is a place for money", ja: "はし＝箸" }, to: { en: 6, ja: 3 } },
    ],
    question: { en: "Which meaning of bank is it?", ja: "「はし」は、どちらの意味ですか？" },
    because: [
      { en: "Fish live in rivers. The word that decides comes after bank, so you have to wait for it.", ja: "渡れるのは橋です。決め手になる言葉は「はし」よりあとに来るので、そこまで読まないとわかりません。" },
      { en: "People borrow money at a counter, not at a river. The spelling and the sound of the word are the same in both.", ja: "洗うのは、ふつう箸です。同じ音でも、指しているものはまったく違います。" },
    ],
  },
];

/** English icons for a case whose two languages use different examples. */
export const ICONS: Bi<Partial<Record<CaseId, readonly [string, string]>>> = {
  en: { sense: ["🏞️", "🏦"] },
  ja: { phrase: ["🐕", "🏷️"] },
};

type Verdict = "open" | "ask" | "right" | "wrong";
/** `open`: the deciding word is hidden, so both readings stand. */
export const judge = (filler: Filler | null, picked: Side | null): Verdict => (filler === null ? "open" : picked === null ? "ask" : picked === filler.picks ? "right" : "wrong");

/** Whether the two readings tie the marked word to different words. When they do not, only its meaning changes. */
export const linkMoves = (c: Case, lang: Lang) => c.readings[0].to[lang] !== c.readings[1].to[lang];
