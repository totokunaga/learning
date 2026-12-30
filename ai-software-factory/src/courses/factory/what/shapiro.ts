import type { Bi } from "../../../i18n";
import type { Actor } from "./actors";

/** The three jobs in every change. The drawing gives each one a room. */
export const ROOMS = ["goal", "code", "check"] as const;
export type Room = (typeof ROOMS)[number];

export type Level = {
  n: number;
  name: Bi;
  car: Bi;
  rooms: Readonly<Record<Room, readonly Actor[]>>;
  writes: Bi;
  checks: Bi;
  day: Bi;
  quote: Bi;
};

/** Dan Shapiro's levels, January 2026. The room picture and the short names are this course's own. */
export const LEVELS: readonly Level[] = [
  {
    n: 0,
    name: { en: "By hand", ja: "すべて手で書く" },
    car: { en: "an old car with no driver assistance", ja: "運転支援のない古い車" },
    rooms: { goal: ["person"], code: ["person"], check: ["person"] },
    writes: { en: "The person. AI answers questions, like a search engine.", ja: "人が書きます。AIは検索エンジンのように質問に答えるだけです。" },
    checks: { en: "The person approves every character.", ja: "人が、1文字残らず確かめて認めます。" },
    day: { en: "Writes code.", ja: "コードを書いています。" },
    quote: { en: "the code is unmistakably yours", ja: "それはまぎれもなく、あなたのコードだ" },
  },
  {
    n: 1,
    name: { en: "Small chores", ja: "小さな作業を任せる" },
    car: { en: "lane keeping and cruise control", ja: "車線維持と定速走行" },
    rooms: { goal: ["person"], code: ["person", "agent"], check: ["person"] },
    writes: { en: "The person writes the important parts. AI gets small jobs, such as one test.", ja: "大事な部分は人が書き、テスト1つといった小さな作業をAIに任せます。" },
    checks: { en: "The person, as before.", ja: "これまでどおり、人が確かめます。" },
    day: { en: "Still writes code, at typing speed.", ja: "やはりコードを書いていて、進む速さもタイピングの速さのままです。" },
    quote: { en: "You're still moving at the rate you type.", ja: "進む速さは、まだあなたのタイピングの速さと同じだ" },
  },
  {
    n: 2,
    name: { en: "Working as a pair", ja: "ペアで書く" },
    car: { en: "driver assistance on a highway", ja: "高速道路での運転支援" },
    rooms: { goal: ["person"], code: ["person", "agent"], check: ["person"] },
    writes: { en: "Both. The person hands the boring parts to AI.", ja: "人とAIの両方が書きます。人は、退屈な部分をAIに渡します。" },
    checks: { en: "The person. Shapiro warns that the work feels finished before it is.", ja: "人が確かめます。ただし、まだ終わっていないのに終わった気になりやすいと、シャピロは注意しています。" },
    day: { en: "Talks with the AI and edits what it writes.", ja: "AIとやりとりしながら、書かれたコードを直しています。" },
    quote: { en: "You are pairing with the AI like a colleague.", ja: "同僚と組むように、AIとペアを組んでいる" },
  },
  {
    n: 3,
    name: { en: "AI writes, you review", ja: "AIが書き、人が読む" },
    car: { en: "a self-driving car with a safety driver", ja: "安全要員が乗った自動運転車" },
    rooms: { goal: ["person"], code: ["agent"], check: ["person"] },
    writes: { en: "AI. Several agents run at the same time.", ja: "AIが書きます。いくつものエージェントが同時に動きます。" },
    checks: { en: "The person reads the changes.", ja: "人が変更を読んで確かめます。" },
    day: { en: "Reads changes. Shapiro says almost everyone stops at this level.", ja: "変更を読み続けています。シャピロによると、ほとんどの人はこのレベルで止まります。" },
    quote: { en: "Your life is diffs.", ja: "あなたの人生は差分（変更の一覧）でできている" },
  },
  {
    n: 4,
    name: { en: "You write the spec", ja: "人は仕様を書く" },
    car: { en: "a robotaxi with nobody at the wheel", ja: "運転席にだれもいないロボットタクシー" },
    rooms: { goal: ["person"], code: ["agent"], check: ["check", "person"] },
    writes: { en: "AI, for hours without a person.", ja: "人がいなくても、AIが何時間も書き続けます。" },
    checks: { en: "Tests do. The person reviews the plan before, and looks at the test results after.", ja: "テストが確かめます。人は事前に計画を確認し、あとでテストの結果を見ます。" },
    day: { en: "Writes specs, reviews plans, then leaves the agents to work.", ja: "仕様を書き、計画を確認したら、あとはエージェントに任せます。" },
    quote: { en: "You write a spec.", ja: "あなたは仕様を書く" },
  },
  {
    n: 5,
    name: { en: "The dark factory", ja: "ダークファクトリー" },
    car: { en: "something that is not really a car any more", ja: "もう車とはよべないもの" },
    rooms: { goal: ["person"], code: ["agent"], check: ["check"] },
    writes: { en: "AI.", ja: "AIが書きます。" },
    checks: { en: "Automatic checks. Nobody reads the code.", ja: "自動チェックが確かめ、コードはだれも読みません。" },
    day: { en: "Supplies specs. Shapiro knows only a handful of teams here, each with fewer than five people.", ja: "仕様を渡します。このレベルでシャピロが知っているのはほんの数チームで、どれも5人未満です。" },
    quote: { en: "It's a black box that turns specs into software.", ja: "仕様をソフトウェアに変えるブラックボックスだ" },
  },
];
