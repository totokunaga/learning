import type { ComponentType } from "react";
import type { Bi } from "../i18n";

export type Quiz = {
  question: Bi;
  choices: readonly Bi[];
  answer: number;
  explanation: Bi;
};

export type Page = {
  id: string;
  title: Bi;
  tagline: Bi;
  icon: string;
  Body: ComponentType;
};

export type Lesson = Page & { quiz: Quiz };

/** One subject in the app, such as the CPU. Its lessons come first, then its challenges. */
export type Course = {
  id: string;
  title: Bi;
  lessons: readonly Lesson[];
  challenges: readonly Page[];
};
