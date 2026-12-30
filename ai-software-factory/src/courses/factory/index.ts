import type { Lesson } from "../types";
import WhatLesson from "./What";
import { interview as whatInterview } from "./what/interview";
import CompareLesson from "./Compare";
import { interview as compareInterview } from "./compare/interview";
import LineLesson from "./Line";
import { interview as lineInterview } from "./line/interview";
import ContextLesson from "./Context";
import { interview as contextInterview } from "./context/interview";
import VerifyLesson from "./Verify";
import { interview as verifyInterview } from "./verify/interview";
import BuildLesson from "./Build";
import { interview as buildInterview } from "./build/interview";
import PeopleLesson from "./People";
import { interview as peopleInterview } from "./people/interview";
import PitfallsLesson from "./Pitfalls";
import { interview as pitfallsInterview } from "./pitfalls/interview";
import AdoptLesson from "./Adopt";
import { interview as adoptInterview } from "./adopt/interview";

/** The idea first, then how to make one, then how to run one. */
export const lessons: readonly Lesson[] = [
  {
    id: "what",
    title: { en: "What is an AI software factory?", ja: "AIソフトウェア\u200bファクトリーとは" },
    tagline: { en: "Agents build, checks judge, and people decide what to make", ja: "エージェントが作り、チェックが判定し、人は何を作るかを決める" },
    icon: "⚙️",
    Body: WhatLesson,
    interview: whatInterview,
  },
  {
    id: "compare",
    title: { en: "Traditional and factory, side by side", ja: "従来の開発とファクトリーを比べる" },
    tagline: { en: "The same feature built both ways, and where the waiting moves", ja: "同じ機能を2通りの方法で作り、待ち時間がどこへ移るかを見る" },
    icon: "⚖️",
    Body: CompareLesson,
    interview: compareInterview,
  },
  {
    id: "line",
    title: { en: "The stations on the line", ja: "ラインの工程" },
    tagline: { en: "Follow one work order from a request to running software", ja: "1つの作業指示書が、依頼から動くソフトウェアになるまで" },
    icon: "🏭",
    Body: LineLesson,
    interview: lineInterview,
  },
  {
    id: "context",
    title: { en: "Specs and context", ja: "仕様とコンテキスト" },
    tagline: { en: "What an agent must know before it writes a line", ja: "エージェントがコードを書き始める前に知っておくべきこと" },
    icon: "🗺️",
    Body: ContextLesson,
    interview: contextInterview,
  },
  {
    id: "verify",
    title: { en: "Proving the code works", ja: "コードが動くことを確かめる" },
    tagline: { en: "Tests an agent can fool, and checks it cannot", ja: "エージェントがだませるテストと、だませないチェック" },
    icon: "🔬",
    Body: VerifyLesson,
    interview: verifyInterview,
  },
  {
    id: "build",
    title: { en: "Build a small factory", ja: "小さなファクトリーを作る" },
    tagline: { en: "A working factory in a few short files, run step by step", ja: "数個の短いファイルでできたファクトリーを、一歩ずつ動かしてみる" },
    icon: "🛠️",
    Body: BuildLesson,
    interview: buildInterview,
  },
  {
    id: "people",
    title: { en: "Where people stay", ja: "人が担う仕事" },
    tagline: { en: "Which changes need a person, and what an agent must never reach", ja: "どの変更に人の目が必要か、そしてエージェントに触らせてはいけないものは何か" },
    icon: "🧑‍🏭",
    Body: PeopleLesson,
    interview: peopleInterview,
  },
  {
    id: "pitfalls",
    title: { en: "How factories fail", ja: "ファクトリーはどう失敗するか" },
    tagline: { en: "Seven common failures, their signs, and the fix for each", ja: "よくある7つの失敗と、それぞれの兆候と対策" },
    icon: "⚠️",
    Body: PitfallsLesson,
    interview: pitfallsInterview,
  },
  {
    id: "adopt",
    title: { en: "Should you build one?", ja: "作るべきかどうか" },
    tagline: { en: "What the evidence says, and where to start", ja: "証拠からわかることと、最初の一歩" },
    icon: "🧭",
    Body: AdoptLesson,
    interview: adoptInterview,
  },
];
