import type { Course, Interview, Page } from "./types";
import { lessons } from "./factory";

/** The courses in the order a student takes them. Each one builds on the courses before it. */
export const courses: readonly Course[] = [
  { id: "factory", title: { en: "AI Software Factories", ja: "AIソフトウェアファクトリー" }, lessons, challenges: [] },
];

/** One page in the deck, with its place inside its course. */
export type Entry = {
  course: Course;
  page: Page;
  interview: Interview | null;
  /** The URL hash, `<course>/<page>`. */
  hash: string;
  place: { kind: "lesson" | "challenge"; n: number; of: number };
};

export const entries: readonly Entry[] = courses.flatMap((course) => [
  ...course.lessons.map((page, i) => ({
    course,
    page,
    interview: page.interview,
    hash: `${course.id}/${page.id}`,
    place: { kind: "lesson" as const, n: i + 1, of: course.lessons.length },
  })),
  ...course.challenges.map((page, i) => ({
    course,
    page,
    interview: null,
    hash: `${course.id}/${page.id}`,
    place: { kind: "challenge" as const, n: i + 1, of: course.challenges.length },
  })),
]);
