import { dot, norm } from "../../../lib/math";
import { minus, vec } from "./vectors";
import type { Vec } from "./skipgram";

/** Every job in the table whose title does not name a gender itself, as "actress" does. */
export const JOB_JA: Readonly<Record<string, string>> = {
  nurse: "看護師", receptionist: "受付係", hairdresser: "美容師", dancer: "ダンサー", librarian: "司書", teacher: "教師", doctor: "医師", pilot: "パイロット", lawyer: "弁護士", engineer: "エンジニア", architect: "建築家", captain: "船長",
  surgeon: "外科医", mechanic: "整備士", programmer: "プログラマー", scientist: "科学者", philosopher: "哲学者", boss: "上司", chef: "シェフ", secretary: "秘書", model: "モデル", writer: "作家", author: "著者", judge: "裁判官", soldier: "兵士", officer: "士官",
  driver: "運転手", carpenter: "大工", plumber: "配管工", artist: "芸術家", editor: "編集者", manager: "マネージャー", director: "監督", president: "大統領", minister: "大臣", professor: "教授", student: "学生", coach: "コーチ", player: "選手", guard: "警備員", analyst: "アナリスト", commander: "司令官",
};
export const ALL_JOBS = Object.keys(JOB_JA);
/** The jobs on the chart. */
export const JOBS = ALL_JOBS.slice(0, 12);

export type Pair = "pronoun" | "person" | "parent";
export const PAIRS: Readonly<Record<Pair, readonly [string, string]>> = { pronoun: ["he", "she"], person: ["man", "woman"], parent: ["father", "mother"] };

const unit = (v: Vec) => v.map((x) => x / norm(v));
export const direction = ([low, high]: readonly [string, string]) => unit(minus(vec(high), vec(low)));
/** How far a vector leans along a direction, from -1 to 1. */
export const leanOf = (v: Vec, d: Vec) => dot(v, d);
/** The vector without its part along `d`. */
export const without = (v: Vec, d: Vec) => unit(v.map((x, i) => x - dot(v, d) * d[i]!));

/** The five closest jobs. With `cut`, `d` is first removed from every vector. */
export function nearJobs(job: string, d: Vec, cut: boolean): string[] {
  const at = (w: string) => (cut ? without(vec(w), d) : vec(w));
  const me = at(job);
  return ALL_JOBS.filter((w) => w !== job)
    .map((word) => ({ word, score: dot(me, at(word)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((x) => x.word);
}

/** The half of all jobs that leans most toward the second word, measured before anything is removed. */
export const highHalf = (d: Vec): ReadonlySet<string> => new Set([...ALL_JOBS].sort((a, b) => leanOf(vec(b), d) - leanOf(vec(a), d)).slice(0, ALL_JOBS.length / 2));

/**
 * For how many jobs can you tell the half from the five closest jobs, by taking the half that most of them belong to?
 * This follows a test by Gonen and Goldberg (2019). A coin flip gets half of the jobs right.
 */
export function guessable(d: Vec, cut: boolean): number {
  const high = highHalf(d);
  return ALL_JOBS.filter((w) => nearJobs(w, d, cut).filter((n) => high.has(n)).length >= 3 === high.has(w)).length;
}
