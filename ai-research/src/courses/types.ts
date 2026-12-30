import type { ComponentType } from "react";
import type { Bi } from "../i18n";

/** Who would be asked this in a job interview at an AI lab. */
export type Track = "scientist" | "engineer";

/** An open interview question. The student answers in their own words, then compares with the model answer. */
export type InterviewQuestion = {
  tracks: readonly [Track, ...Track[]];
  question: Bi;
  /** One or two sentences, shown in bold, that answer the question directly. A "why" question's starts with "Because". */
  short: Bi;
  /** The explanation that follows the short answer. */
  answer: Bi;
};

/** Two or more questions, so a sub-lesson cannot ship with fewer. */
export type Interview = readonly [InterviewQuestion, InterviewQuestion, ...InterviewQuestion[]];

/** One page. Its folder is `src/courses/<phase>/<id>/`. */
export type SubLesson = {
  id: string;
  title: Bi;
  tagline: Bi;
  icon: string;
  Body: ComponentType;
  interview: Interview;
};

/** One phase of the course. The student takes its sub-lessons in order. */
export type Lesson = {
  id: string;
  title: Bi;
  subs: readonly SubLesson[];
};
