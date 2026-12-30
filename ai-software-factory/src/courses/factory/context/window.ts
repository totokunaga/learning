/** A made-up context window, in thousands of tokens. All sizes here are invented for the demo. */
export const WINDOW = 100;

export type DocId = "booking" | "style" | "database" | "payments" | "email" | "release" | "on-call" | "history";

/** Everything the team has written down, and how much room each subject takes. */
export const DOCS: readonly { id: DocId; size: number }[] = [
  { id: "booking", size: 6 },
  { id: "style", size: 8 },
  { id: "database", size: 10 },
  { id: "payments", size: 11 },
  { id: "email", size: 7 },
  { id: "release", size: 9 },
  { id: "on-call", size: 9 },
  { id: "history", size: 12 },
];

/** The short file: a few rules, and one line per doc that says where it is. */
export const MAP_SIZE = 2;

export type TaskId = "rule" | "mail" | "search";

/** The doc that each task needs. */
export const TASKS: Readonly<Record<TaskId, DocId>> = { rule: "booking", mail: "email", search: "database" };

export type StepId = "spec" | "code" | "write" | "test" | "failure" | "fix" | "retest" | "summary";

/** What the agent does in one session, in order. Each step leaves text in the window. */
export const STEPS: readonly { id: StepId; size: number }[] = [
  { id: "spec", size: 3 },
  { id: "code", size: 8 },
  { id: "write", size: 6 },
  { id: "test", size: 5 },
  { id: "failure", size: 5 },
  { id: "fix", size: 6 },
  { id: "retest", size: 5 },
  { id: "summary", size: 4 },
];

export type Mode = "manual" | "map";

export type Session = {
  /** The short file with the map. Zero when the manual is loaded instead. */
  map: number;
  /** Text about the task's own subject. */
  needed: number;
  /** Text about other subjects. */
  unneeded: number;
  /** Text from the steps that still fit. */
  work: number;
  free: number;
  /** The oldest steps, pushed out to make room. */
  lost: readonly StepId[];
};

const sum = (items: readonly { size: number }[]) => items.reduce((n, i) => n + i.size, 0);

/** The window after the first `done` steps. Instructions stay loaded, and the oldest steps leave first when the window is full. */
export function session(mode: Mode, task: TaskId, done: number): Session {
  const needed = DOCS.find((d) => d.id === TASKS[task])!.size;
  const unneeded = mode === "manual" ? sum(DOCS) - needed : 0;
  const map = mode === "map" ? MAP_SIZE : 0;
  const room = WINDOW - map - needed - unneeded;

  const kept = STEPS.slice(0, done);
  const lost: StepId[] = [];
  while (sum(kept) > room) lost.push(kept.shift()!.id);

  const work = sum(kept);
  return { map, needed, unneeded, work, free: room - work, lost };
}
