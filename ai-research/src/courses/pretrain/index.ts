import { lazy } from "react";
import type { SubLesson } from "../types";
import { interview as data } from "./data/interview";
import { reading as dataReading } from "./data/reading";
import { interview as training } from "./training/interview";
import { reading as trainingReading } from "./training/reading";
import { interview as stability } from "./stability/interview";
import { reading as stabilityReading } from "./stability/reading";
import { interview as scalingLaws } from "./scaling-laws/interview";
import { reading as scalingLawsReading } from "./scaling-laws/reading";
import { interview as computeOptimal } from "./compute-optimal/interview";
import { reading as computeOptimalReading } from "./compute-optimal/reading";
import { interview as decoding } from "./decoding/interview";
import { reading as decodingReading } from "./decoding/reading";

export const subs: readonly SubLesson[] = [
  {
    id: "data",
    title: { en: "Dataset construction and preprocessing", ja: "データセットの構築と前処理" },
    tagline: { en: "From raw web pages to clean training text", ja: "生のウェブページから、きれいな学習用テキストへ" },
    icon: "🗂️",
    Body: lazy(() => import("./data/Lesson")),
    interview: data,
    reading: dataReading,
  },
  {
    id: "training",
    title: { en: "Training methodology", ja: "学習の進め方" },
    tagline: { en: "Batches, optimizers, schedules, and checkpoints", ja: "バッチ、オプティマイザ、スケジュール、チェックポイント" },
    icon: "🏋️",
    Body: lazy(() => import("./training/Lesson")),
    interview: training,
    reading: trainingReading,
  },
  {
    id: "stability",
    title: { en: "Training stability", ja: "学習の安定性" },
    tagline: { en: "Why a run blows up, and how to stop it", ja: "学習はなぜ発散し、どう防ぐのか" },
    icon: "🌡️",
    Body: lazy(() => import("./stability/Lesson")),
    interview: stability,
    reading: stabilityReading,
  },
  {
    id: "scaling-laws",
    title: { en: "Scaling laws", ja: "スケーリング則" },
    tagline: { en: "Loss falls on a straight line, if you plot it right", ja: "正しく描けば、損失は直線にのって下がる" },
    icon: "📏",
    Body: lazy(() => import("./scaling-laws/Lesson")),
    interview: scalingLaws,
    reading: scalingLawsReading,
  },
  {
    id: "compute-optimal",
    title: { en: "Compute-optimal training", ja: "計算量が最適な学習" },
    tagline: { en: "A fixed budget: bigger model or more data?", ja: "予算が同じなら、大きなモデルか、多くのデータか" },
    icon: "⚖️",
    Body: lazy(() => import("./compute-optimal/Lesson")),
    interview: computeOptimal,
    reading: computeOptimalReading,
  },
  {
    id: "decoding",
    title: { en: "Text generation and decoding strategies", ja: "テキスト生成とデコード戦略" },
    tagline: { en: "Turning probabilities into sentences", ja: "確率を文章に変える" },
    icon: "🎯",
    Body: lazy(() => import("./decoding/Lesson")),
    interview: decoding,
    reading: decodingReading,
  },
];
