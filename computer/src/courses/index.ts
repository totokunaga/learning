import type { Course, Interview, Page } from "./types";
import { lessons as cpuLessons } from "./cpu";
import { challenges as cpuChallenges } from "./cpu/pages";
import { lessons as memoryLessons } from "./memory";
import { lessons as diskLessons } from "./disk";

/** The courses in the order a student takes them. Each one builds on the courses before it. */
export const courses: readonly Course[] = [
  { id: "cpu", title: { en: "Inside the CPU", ja: "CPUのしくみ", fr: "Au cœur du processeur" }, langs: ["en", "ja", "fr"], lessons: cpuLessons, challenges: cpuChallenges },
  { id: "memory", title: { en: "Inside RAM", ja: "RAMのしくみ", fr: "Au cœur de la RAM" }, langs: ["en", "ja"], lessons: memoryLessons, challenges: [] },
  { id: "disk", title: { en: "Inside the Disk Drive", ja: "ディスクのしくみ", fr: "Au cœur du disque" }, langs: ["en", "ja"], lessons: diskLessons, challenges: [] },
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
