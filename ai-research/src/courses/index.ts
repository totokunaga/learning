import type { Lesson, SubLesson } from "./types";
import { subs as math } from "./math";
import { subs as ml } from "./ml";
import { subs as dl } from "./dl";
import { subs as nlp } from "./nlp";
import { subs as pretrain } from "./pretrain";
import { subs as align } from "./align";
import { subs as infra } from "./infra";

/** The phases in the order a student takes them. Each one builds on the ones before it. */
export const lessons: readonly Lesson[] = [
  { id: "math", title: { en: "Mathematics", ja: "数学" }, subs: math },
  { id: "ml", title: { en: "Classical machine learning", ja: "古典的な機械学習" }, subs: ml },
  { id: "dl", title: { en: "Deep learning", ja: "深層学習" }, subs: dl },
  { id: "nlp", title: { en: "NLP and Transformers", ja: "自然言語処理とTransformer" }, subs: nlp },
  { id: "pretrain", title: { en: "LLM pre-training", ja: "LLMの事前学習" }, subs: pretrain },
  { id: "align", title: { en: "Post-training and alignment", ja: "事後学習とアラインメント" }, subs: align },
  { id: "infra", title: { en: "AI infrastructure and distributed training", ja: "AI基盤と分散学習" }, subs: infra },
];

/** One page in the deck, with its place inside its phase. */
export type Entry = {
  lesson: Lesson;
  sub: SubLesson;
  /** The URL hash, `<phase>/<sub-lesson>`. */
  hash: string;
  /** The number a student sees, such as 1.2. */
  phase: number;
  n: number;
};

export const entries: readonly Entry[] = lessons.flatMap((lesson, p) =>
  lesson.subs.map((sub, i) => ({ lesson, sub, hash: `${lesson.id}/${sub.id}`, phase: p + 1, n: i + 1 })),
);
