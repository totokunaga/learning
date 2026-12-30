import type { ComponentType } from "react";
import type { Diagram } from "../components/diagram/types";
import type { Bi } from "../i18n";

/** An open interview question. `points` are what a strong answer covers, and `diagram` is what it would draw. Both stay hidden until the student asks. */
export type InterviewQuestion = {
  question: Bi;
  points: readonly [Bi, ...Bi[]];
  diagram?: Diagram;
};

/** At least three questions per lesson. */
export type Interview = readonly [InterviewQuestion, InterviewQuestion, InterviewQuestion, ...InterviewQuestion[]];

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
  lessons: readonly Lesson[];
  challenges: readonly Page[];
};
