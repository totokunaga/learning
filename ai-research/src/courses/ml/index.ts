import { lazy } from "react";
import type { SubLesson } from "../types";
import { interview as supervised } from "./supervised/interview";
import { reading as supervisedReading } from "./supervised/reading";
import { interview as unsupervised } from "./unsupervised/interview";
import { reading as unsupervisedReading } from "./unsupervised/reading";
import { interview as selfSupervised } from "./self-supervised/interview";
import { reading as selfSupervisedReading } from "./self-supervised/reading";
import { interview as rlBasics } from "./rl-basics/interview";
import { reading as rlBasicsReading } from "./rl-basics/reading";
import { interview as learningTheory } from "./learning-theory/interview";
import { reading as learningTheoryReading } from "./learning-theory/reading";
import { interview as evaluation } from "./evaluation/interview";
import { reading as evaluationReading } from "./evaluation/reading";

export const subs: readonly SubLesson[] = [
  {
    id: "supervised",
    title: { en: "Supervised learning", ja: "教師あり学習" },
    tagline: { en: "Learning a rule from examples with answers", ja: "答えつきの例から規則を学ぶ" },
    icon: "🏷️",
    Body: lazy(() => import("./supervised/Lesson")),
    interview: supervised,
    reading: supervisedReading,
  },
  {
    id: "unsupervised",
    title: { en: "Unsupervised learning", ja: "教師なし学習" },
    tagline: { en: "Finding structure when nobody gives the answers", ja: "答えがなくても、データの構造を見つける" },
    icon: "🧩",
    Body: lazy(() => import("./unsupervised/Lesson")),
    interview: unsupervised,
    reading: unsupervisedReading,
  },
  {
    id: "self-supervised",
    title: { en: "Self-supervised learning", ja: "自己教師あり学習" },
    tagline: { en: "Hide part of the data and predict it from the rest", ja: "データの一部を隠し、残りから当てる" },
    icon: "🙈",
    Body: lazy(() => import("./self-supervised/Lesson")),
    interview: selfSupervised,
    reading: selfSupervisedReading,
  },
  {
    id: "rl-basics",
    title: { en: "Reinforcement learning fundamentals", ja: "強化学習の基礎" },
    tagline: { en: "Learning from rewards by trying things", ja: "試してみて、報酬から学ぶ" },
    icon: "🎮",
    Body: lazy(() => import("./rl-basics/Lesson")),
    interview: rlBasics,
    reading: rlBasicsReading,
  },
  {
    id: "learning-theory",
    title: { en: "Statistical learning theory", ja: "統計的学習理論" },
    tagline: { en: "Why learning from a sample can work at all", ja: "サンプルから学ぶだけで、なぜうまくいくのか" },
    icon: "📐",
    Body: lazy(() => import("./learning-theory/Lesson")),
    interview: learningTheory,
    reading: learningTheoryReading,
  },
  {
    id: "evaluation",
    title: { en: "Model evaluation and generalization", ja: "モデルの評価と汎化" },
    tagline: { en: "Will it work on data it has never seen?", ja: "見たことのないデータでも、うまくいくか" },
    icon: "🧪",
    Body: lazy(() => import("./evaluation/Lesson")),
    interview: evaluation,
    reading: evaluationReading,
  },
];
