import type { ComponentType } from "react";
import type { Bi, Lang } from "../i18n";

/** Who would be asked this in a job interview. */
export type Track = "hardware" | "software";

/** An open interview question. The student answers in their own words, then compares with the model answer. */
export type InterviewQuestion = {
  tracks: readonly [Track, ...Track[]];
  question: Bi;
  /** One or two sentences, shown in bold, that answer the question directly. A "why" question's starts with "Because". */
  short: Bi;
  /** The explanation that follows the short answer. */
  answer: Bi;
};

/** Two or more questions, so a lesson cannot ship with fewer. */
export type Interview = readonly [InterviewQuestion, InterviewQuestion, ...InterviewQuestion[]];

export type Page = {
  id: string;
  title: Bi;
  tagline: Bi;
  icon: string;
  Body: ComponentType;
};

export type Lesson = Page & { interview: Interview };

/** One subject in the app, such as the CPU. Its lessons come first, then its challenges. */
export type Course = {
  id: string;
  title: Bi;
  /** The languages its text is written in. Every course has English and Japanese. */
  langs: readonly ["en", "ja", ...Lang[]];
  lessons: readonly Lesson[];
  challenges: readonly Page[];
};
