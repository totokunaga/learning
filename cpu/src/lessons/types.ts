import type { ComponentType } from "react";

export type Quiz = {
  question: string;
  choices: readonly string[];
  answer: number;
  explanation: string;
};

export type Lesson = {
  id: string;
  title: string;
  tagline: string;
  icon: string;
  Body: ComponentType;
  quiz: Quiz;
};
