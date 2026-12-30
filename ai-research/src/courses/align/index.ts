import { lazy } from "react";
import type { SubLesson } from "../types";
import { interview as sft } from "./sft/interview";
import { interview as peft } from "./peft/interview";
import { interview as distillation } from "./distillation/interview";
import { interview as rl } from "./rl/interview";
import { interview as rewardModels } from "./reward-models/interview";
import { interview as preference } from "./preference/interview";
import { interview as rlvr } from "./rlvr/interview";

export const subs: readonly SubLesson[] = [
  {
    id: "sft",
    title: { en: "Supervised fine-tuning (SFT)", ja: "教師ありファインチューニング（SFT）" },
    tagline: { en: "Teaching a text predictor to answer", ja: "続きを書くだけのモデルに、答え方を教える" },
    icon: "📝",
    Body: lazy(() => import("./sft/Lesson")),
    interview: sft,
  },
  {
    id: "peft",
    title: { en: "Parameter-efficient fine-tuning (LoRA, QLoRA)", ja: "パラメータ効率のよいファインチューニング（LoRA、QLoRA）" },
    tagline: { en: "Train a small add-on and leave the big model frozen", ja: "大きなモデルは固定し、小さな追加部品だけを学習する" },
    icon: "🪶",
    Body: lazy(() => import("./peft/Lesson")),
    interview: peft,
  },
  {
    id: "distillation",
    title: { en: "Knowledge distillation", ja: "知識蒸留" },
    tagline: { en: "A small student learns from a large teacher", ja: "小さな生徒モデルが、大きな教師モデルから学ぶ" },
    icon: "⚗️",
    Body: lazy(() => import("./distillation/Lesson")),
    interview: distillation,
  },
  {
    id: "rl",
    title: { en: "Reinforcement learning", ja: "強化学習" },
    tagline: { en: "Policy gradients, from a slot machine to an LLM", ja: "方策勾配を、スロットマシンからLLMまで" },
    icon: "🕹️",
    Body: lazy(() => import("./rl/Lesson")),
    interview: rl,
  },
  {
    id: "reward-models",
    title: { en: "Reward modeling", ja: "報酬モデル" },
    tagline: { en: "Turning human preferences into a score", ja: "人の好みをスコアに変える" },
    icon: "👍",
    Body: lazy(() => import("./reward-models/Lesson")),
    interview: rewardModels,
  },
  {
    id: "preference",
    title: { en: "Preference optimization (RLHF, PPO, DPO, GRPO)", ja: "選好最適化（RLHF、PPO、DPO、GRPO）" },
    tagline: { en: "Four ways to push a model toward better answers", ja: "モデルをよりよい答えへ導く4つの方法" },
    icon: "🧭",
    Body: lazy(() => import("./preference/Lesson")),
    interview: preference,
  },
  {
    id: "rlvr",
    title: { en: "Reinforcement Learning with Verifiable Rewards (RLVR)", ja: "検証可能な報酬による強化学習（RLVR）" },
    tagline: { en: "When a program can check the answer", ja: "プログラムが答えを確かめられるとき" },
    icon: "✅",
    Body: lazy(() => import("./rlvr/Lesson")),
    interview: rlvr,
  },
];
