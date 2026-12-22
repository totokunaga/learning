import type { ComponentType } from "react";
import type { Bi } from "../i18n";
import type { Place } from "./shared/trip";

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
  /** The places on the trip map this lesson is about. */
  where: readonly Place[];
  Body: ComponentType;
  quiz: Quiz;
};
