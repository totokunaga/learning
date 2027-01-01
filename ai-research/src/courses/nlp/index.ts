import { lazy } from "react";
import type { SubLesson } from "../types";
import { interview as nlpBasics } from "./nlp-basics/interview";
import { reading as nlpBasicsReading } from "./nlp-basics/reading";
import { interview as tokenization } from "./tokenization/interview";
import { reading as tokenizationReading } from "./tokenization/reading";
import { interview as embeddings } from "./embeddings/interview";
import { reading as embeddingsReading } from "./embeddings/reading";
import { interview as languageModels } from "./language-models/interview";
import { reading as languageModelsReading } from "./language-models/reading";
import { interview as attention } from "./attention/interview";
import { reading as attentionReading } from "./attention/reading";
import { interview as transformer } from "./transformer/interview";
import { reading as transformerReading } from "./transformer/reading";
import { interview as positions } from "./positions/interview";
import { reading as positionsReading } from "./positions/reading";
import { interview as moe } from "./moe/interview";
import { reading as moeReading } from "./moe/reading";

export const subs: readonly SubLesson[] = [
  {
    id: "nlp-basics",
    title: { en: "Natural language processing", ja: "自然言語処理" },
    tagline: { en: "Why language is hard for a computer", ja: "コンピュータにとって、言葉はなぜ難しいのか" },
    icon: "💬",
    Body: lazy(() => import("./nlp-basics/Lesson")),
    interview: nlpBasics,
    reading: nlpBasicsReading,
  },
  {
    id: "tokenization",
    title: { en: "Tokenization", ja: "トークン化" },
    tagline: { en: "Cutting text into pieces a model can count", ja: "文章を、モデルが数えられるかけらに分ける" },
    icon: "✂️",
    Body: lazy(() => import("./tokenization/Lesson")),
    interview: tokenization,
    reading: tokenizationReading,
  },
  {
    id: "embeddings",
    title: { en: "Word embeddings", ja: "単語埋め込み" },
    tagline: { en: "Words as points, where near means similar", ja: "単語を点で表す。近いほど意味も似ている" },
    icon: "🗺️",
    Body: lazy(() => import("./embeddings/Lesson")),
    interview: embeddings,
    reading: embeddingsReading,
  },
  {
    id: "language-models",
    title: { en: "Language modeling", ja: "言語モデル" },
    tagline: { en: "Predict the next token, again and again", ja: "次のトークンを、何度も予測する" },
    icon: "🔮",
    Body: lazy(() => import("./language-models/Lesson")),
    interview: languageModels,
    reading: languageModelsReading,
  },
  {
    id: "attention",
    title: { en: "Attention mechanisms", ja: "アテンション機構" },
    tagline: { en: "Each token decides which others to look at", ja: "各トークンが、どのトークンを見るかを決める" },
    icon: "🔦",
    Body: lazy(() => import("./attention/Lesson")),
    interview: attention,
    reading: attentionReading,
  },
  {
    id: "transformer",
    title: { en: "Transformer architecture", ja: "Transformerの構造" },
    tagline: { en: "Attention and MLP blocks, stacked", ja: "アテンションとMLPのブロックを積み重ねる" },
    icon: "🤖",
    Body: lazy(() => import("./transformer/Lesson")),
    interview: transformer,
    reading: transformerReading,
  },
  {
    id: "positions",
    title: { en: "Positional encoding", ja: "位置エンコーディング" },
    tagline: { en: "Telling a model that word order matters", ja: "語順の大切さをモデルに伝える" },
    icon: "📍",
    Body: lazy(() => import("./positions/Lesson")),
    interview: positions,
    reading: positionsReading,
  },
  {
    id: "moe",
    title: { en: "Mixture of Experts (MoE)", ja: "混合エキスパート（MoE）" },
    tagline: { en: "Many experts, but only a few work on each token", ja: "専門家は大勢いても、各トークンを担当するのは数人だけ" },
    icon: "🧑‍🏫",
    Body: lazy(() => import("./moe/Lesson")),
    interview: moe,
    reading: moeReading,
  },
];
