import { lazy } from "react";
import type { SubLesson } from "../types";
import { interview as linearAlgebra } from "./linear-algebra/interview";
import { reading as linearAlgebraReading } from "./linear-algebra/reading";
import { interview as calculus } from "./calculus/interview";
import { reading as calculusReading } from "./calculus/reading";
import { interview as probability } from "./probability/interview";
import { reading as probabilityReading } from "./probability/reading";
import { interview as informationTheory } from "./information-theory/interview";
import { reading as informationTheoryReading } from "./information-theory/reading";
import { interview as optimization } from "./optimization/interview";
import { reading as optimizationReading } from "./optimization/reading";

export const subs: readonly SubLesson[] = [
  {
    id: "linear-algebra",
    title: { en: "Linear algebra", ja: "線形代数" },
    tagline: { en: "Vectors and matrices, the language every model is written in", ja: "ベクトルと行列は、あらゆるモデルを書き表す言葉" },
    icon: "🧮",
    Body: lazy(() => import("./linear-algebra/Lesson")),
    interview: linearAlgebra,
    reading: linearAlgebraReading,
  },
  {
    id: "calculus",
    title: { en: "Calculus", ja: "微積分" },
    tagline: { en: "How a small change in the input moves the output", ja: "入力を少し変えると、出力はどれだけ動くか" },
    icon: "📈",
    Body: lazy(() => import("./calculus/Lesson")),
    interview: calculus,
    reading: calculusReading,
  },
  {
    id: "probability",
    title: { en: "Probability and statistics", ja: "確率と統計" },
    tagline: { en: "Putting numbers on uncertainty, and learning from samples", ja: "不確かさを数で表し、サンプルから学ぶ" },
    icon: "🎲",
    Body: lazy(() => import("./probability/Lesson")),
    interview: probability,
    reading: probabilityReading,
  },
  {
    id: "information-theory",
    title: { en: "Information theory", ja: "情報理論" },
    tagline: { en: "How surprised should you be, measured in bits", ja: "どれだけ驚くべきかを、ビットで測る" },
    icon: "📡",
    Body: lazy(() => import("./information-theory/Lesson")),
    interview: informationTheory,
    reading: informationTheoryReading,
  },
  {
    id: "optimization",
    title: { en: "Optimization theory", ja: "最適化理論" },
    tagline: { en: "Finding the lowest point of a valley you cannot see", ja: "見えない地形の、いちばん低い場所を探す" },
    icon: "⛰️",
    Body: lazy(() => import("./optimization/Lesson")),
    interview: optimization,
    reading: optimizationReading,
  },
];
