import type { Lang } from "../../../i18n";
import { sigmoid } from "../../../lib/math";
import { bandsCaught, hashSeeds, matches, shingles, signature } from "./minhash";

/**
 * A small cleaning pipeline, step by step as in C4, Gopher, and FineWeb, for English or Japanese text. Each step either
 * passes a page on or drops it, and the first step that drops a page gets the blame.
 */
export type Step = "language" | "rules" | "quality" | "dedup" | "test";
export const STEPS: readonly Step[] = ["language", "rules", "quality", "dedup", "test"];
export type Rule = "length" | "placeholder" | "bracket" | "hash" | "bullets" | "stopWords";
export type Detected = "en" | "ja" | "es" | "zh" | "unknown";

/** What a step is allowed to look at. English counts words, Japanese has no spaces and counts characters. */
type Spec = {
  units: (text: string) => string[];
  /** True when the units are words, so a stop word must be a whole unit. */
  byWord: boolean;
  minLength: number;
  placeholder: RegExp;
  /** Gopher: keep a page only if it has at least two of these words. */
  stopWords: readonly string[];
  /** Gopher: drop a page with more than this many "#" per unit. */
  maxHash: number;
  shingle: number;
  /** The quality model reads this many characters in a row. A Japanese character carries about as much as three Latin ones. */
  gram: number;
  /** GPT-3 looked for 13 words in a row from a test question. Japanese uses 13 characters. */
  overlap: number;
};

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
const characters = (text: string) => text.match(/[\p{L}\p{N}]/gu) ?? [];

export const SPECS: Readonly<Record<Lang, Spec>> = {
  en: { units: words, byWord: true, minLength: 30, placeholder: /lorem ipsum/i, stopWords: ["the", "be", "to", "of", "and", "that", "have", "with"], maxHash: 0.1, shingle: 3, gram: 3, overlap: 13 },
  ja: { units: characters, byWord: false, minLength: 60, placeholder: /ダミー/, stopWords: ["は", "が", "を", "に", "で", "と"], maxHash: 0.05, shingle: 4, gram: 1, overlap: 13 },
};

const EN = new Set(["the", "and", "of", "to", "is", "in", "that", "it", "with", "for", "on", "you", "are", "be", "have", "was", "this", "your"]);
const ES = new Set(["el", "la", "de", "que", "y", "en", "los", "las", "del", "un", "una", "se", "por", "con", "para", "a", "al"]);

/**
 * A rough language check. Kana means Japanese, Chinese characters without kana mean Chinese, and Latin text is
 * English or Spanish by its most common short words. Real pipelines use a trained classifier, such as fastText.
 */
export function identify(text: string): Detected {
  if (/[\u3040-\u30ff]/.test(text)) return "ja";
  if (/[\u4e00-\u9fff]/.test(text)) return "zh";
  const w = words(text);
  const en = w.filter((x) => EN.has(x)).length;
  const es = w.filter((x) => ES.has(x)).length;
  if (en === 0 && es === 0) return "unknown";
  return es > en ? "es" : "en";
}

/** The first Gopher or C4 rule that the page breaks, or null. */
export function brokenRule(text: string, spec: Spec): Rule | null {
  const units = spec.units(text);
  const lines = text.split("\n").filter((l) => l.trim());
  if (units.length < spec.minLength) return "length";
  if (spec.placeholder.test(text)) return "placeholder";
  if (text.includes("{")) return "bracket";
  if ((text.match(/#/g) ?? []).length / units.length > spec.maxHash) return "hash";
  if (lines.filter((l) => /^\s*[-•・*]/.test(l)).length / lines.length > 0.9) return "bullets";
  const found = spec.stopWords.filter((s) => (spec.byWord ? units.includes(s) : text.includes(s))).length;
  if (found < 2) return "stopWords";
  return null;
}

/** `n` characters in a row, the features of the quality model. */
const grams = (text: string, n: number) => {
  const s = ` ${text.toLowerCase().replace(/\s+/g, " ")} `;
  return Array.from({ length: Math.max(0, s.length - n + 1) }, (_, i) => s.slice(i, i + n));
};

export type QualityModel = { n: number; good: Map<string, number>; bad: Map<string, number>; goodTotal: number; badTotal: number; size: number };

/** Naive Bayes on characters in a row: which kind of text, good or bad, makes these more likely? */
export function trainQuality(good: readonly string[], bad: readonly string[], n: number): QualityModel {
  const count = (texts: readonly string[]) => {
    const m = new Map<string, number>();
    for (const t of texts) for (const g of grams(t, n)) m.set(g, (m.get(g) ?? 0) + 1);
    return m;
  };
  const [g, b] = [count(good), count(bad)];
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, v) => a + v, 0);
  return { n, good: g, bad: b, goodTotal: sum(g), badTotal: sum(b), size: new Set([...g.keys(), ...b.keys()]).size };
}

/** From 0 to 1: how much more the page looks like the good text than the bad. */
export function qualityScore(m: QualityModel, text: string): number {
  const all = grams(text, m.n);
  let r = 0;
  for (const g of all) r += Math.log(((m.good.get(g) ?? 0) + 1) / (m.goodTotal + m.size)) - Math.log(((m.bad.get(g) ?? 0) + 1) / (m.badTotal + m.size));
  return sigmoid((2 * r) / Math.max(1, all.length));
}

/** True when the page holds `n` units in a row from any test question. */
export function overlapsTest(text: string, tests: readonly string[], spec: Spec): boolean {
  const seen = new Set<string>();
  for (const t of tests) for (const s of shingles(spec.units(t), spec.overlap)) seen.add(s);
  return [...shingles(spec.units(text), spec.overlap)].some((s) => seen.has(s));
}

export type Piece = { kind: "text" | "email"; value: string };
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
/** Cuts out email addresses, as FineWeb did with regular expressions, so the view can show a placeholder. */
export function anonymize(text: string): Piece[] {
  const out: Piece[] = [];
  let at = 0;
  for (const m of text.matchAll(EMAIL)) {
    if (m.index > at) out.push({ kind: "text", value: text.slice(at, m.index) });
    out.push({ kind: "email", value: m[0] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ kind: "text", value: text.slice(at) });
  return out;
}

export type Input = { id: string; text: string };
export type Settings = { on: Readonly<Record<Step, boolean>>; threshold: number; hideEmails: boolean };
export type Verdict = {
  id: string;
  /** The step that dropped the page, and for the rules step which rule. Null means kept. */
  dropped: { step: Step; rule?: Rule; copyOf?: string } | null;
  detected: Detected;
  score: number;
  pieces: Piece[];
};

const SEEDS = hashSeeds(2024);

/** Runs every page through the steps that are on, in order. Duplicates keep the first page that was kept. */
export function clean(pages: readonly Input[], lang: Lang, settings: Settings, quality: QualityModel, tests: readonly string[]): Verdict[] {
  const spec = SPECS[lang];
  const kept: { id: string; sig: Uint32Array }[] = [];
  return pages.map(({ id, text }) => {
    const detected = identify(text);
    const score = qualityScore(quality, text);
    const sig = signature(shingles(spec.units(text), spec.shingle), SEEDS);
    const rule = brokenRule(text, spec);
    const copy = kept.find((k) => bandsCaught(matches(k.sig, sig)).some(Boolean));
    const dropped: Verdict["dropped"] =
      settings.on.language && detected !== lang
        ? { step: "language" }
        : settings.on.rules && rule
          ? { step: "rules", rule }
          : settings.on.quality && score < settings.threshold
            ? { step: "quality" }
            : settings.on.dedup && copy
              ? { step: "dedup", copyOf: copy.id }
              : settings.on.test && overlapsTest(text, tests, spec)
                ? { step: "test" }
                : null;
    if (!dropped) kept.push({ id, sig });
    return { id, dropped, detected, score, pieces: settings.hideEmails && !dropped ? anonymize(text) : [{ kind: "text", value: text }] };
  });
}
