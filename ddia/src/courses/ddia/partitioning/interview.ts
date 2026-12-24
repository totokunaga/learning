import type { Interview } from "../../types";

const todo = (n: number) => ({ question: { en: `TODO ${n}`, ja: `TODO ${n}` }, points: [{ en: "TODO", ja: "TODO" }] as const });

export const interview: Interview = [todo(1), todo(2), todo(3)];
