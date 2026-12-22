export type Theme = "rights" | "law" | "justice" | "thought" | "taxes";
export type Thinker = "montesquieu" | "voltaire" | "rousseau" | "diderot";

export const THEMES: readonly Theme[] = ["rights", "law", "justice", "thought", "taxes"];
export const THINKERS: readonly Thinker[] = ["montesquieu", "voltaire", "rousseau", "diderot"];

export type Article = {
  readonly n: number;
  readonly theme: Theme;
  /** Thinkers whose ideas this article is often said to echo. A reading, not a citation: the drafters rarely named their sources. */
  readonly echoes: readonly Thinker[];
  /** Olympe de Gouges rewrote this article in her Declaration of the Rights of Woman (1791), in a way the lesson quotes. */
  readonly gouges?: true;
};

/** The 17 articles of the Declaration of the Rights of Man and of the Citizen, adopted on 26 August 1789. */
export const ARTICLES: readonly Article[] = [
  { n: 1, theme: "rights", echoes: ["rousseau"], gouges: true },
  { n: 2, theme: "rights", echoes: [] },
  { n: 3, theme: "law", echoes: ["rousseau"] },
  { n: 4, theme: "rights", echoes: [] },
  { n: 5, theme: "law", echoes: [] },
  { n: 6, theme: "law", echoes: ["rousseau"] },
  { n: 7, theme: "justice", echoes: ["voltaire"] },
  { n: 8, theme: "justice", echoes: ["voltaire"] },
  { n: 9, theme: "justice", echoes: ["voltaire"] },
  { n: 10, theme: "thought", echoes: ["voltaire"], gouges: true },
  { n: 11, theme: "thought", echoes: ["voltaire", "diderot"] },
  { n: 12, theme: "law", echoes: [] },
  { n: 13, theme: "taxes", echoes: [] },
  { n: 14, theme: "taxes", echoes: [] },
  { n: 15, theme: "taxes", echoes: [] },
  { n: 16, theme: "law", echoes: ["montesquieu"] },
  { n: 17, theme: "rights", echoes: [] },
];

export function articlesEchoing(thinker: Thinker): readonly Article[] {
  return ARTICLES.filter((a) => a.echoes.includes(thinker));
}

export function articleNumber(n: number): Article {
  const a = ARTICLES.find((x) => x.n === n);
  if (!a) throw new Error(`no article ${n}`);
  return a;
}
