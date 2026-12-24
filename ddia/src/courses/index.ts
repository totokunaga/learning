import type { Course, Page, Quiz } from "./types";
import { lessons } from "./ddia";

/** The courses in the order a student takes them. Each one builds on the courses before it. */
export const courses: readonly Course[] = [
  { id: "ddia", title: { en: "Designing Data Systems", ja: "データシステムの設計" }, lessons, challenges: [] },
];

/** One page in the deck, with its place inside its course. */
export type Entry = {
  course: Course;
  page: Page;
  quiz: Quiz | null;
  /** The URL hash, `<course>/<page>`. */
  hash: string;
  place: { kind: "lesson" | "challenge"; n: number; of: number };
};

export const entries: readonly Entry[] = courses.flatMap((course) => [
  ...course.lessons.map((page, i) => ({
    course,
    page,
    quiz: page.quiz,
    hash: `${course.id}/${page.id}`,
    place: { kind: "lesson" as const, n: i + 1, of: course.lessons.length },
  })),
  ...course.challenges.map((page, i) => ({
    course,
    page,
    quiz: null,
    hash: `${course.id}/${page.id}`,
    place: { kind: "challenge" as const, n: i + 1, of: course.challenges.length },
  })),
]);
