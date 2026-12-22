import type { ComponentType } from "react";
import type { Bi } from "../i18n";
import type { Era } from "./era";

export type Quiz = {
  question: Bi;
  choices: readonly Bi[];
  answer: number;
  explanation: Bi;
};

export type Lesson = {
  id: string;
  title: Bi;
  tagline: Bi;
  icon: string;
  /** The years this lesson covers, shown on the course timeline. */
  era: Era;
  Body: ComponentType;
  quiz: Quiz;
};
