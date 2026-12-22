import type { ComponentType } from "react";
import type { Bi } from "../i18n";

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
  Body: ComponentType;
  quiz: Quiz;
};
