export type Origin = "latin" | "gaulish" | "frankish";
export const ORIGINS: readonly Origin[] = ["latin", "gaulish", "frankish"];

export type WordId = "chene" | "cheval" | "guerre" | "fromage" | "alouette" | "jardin" | "maison" | "bleu" | "mouton";

/** A French word and the older word it grew from. `french` and `source` are content in French and its ancestors, so they are not translated. */
export type Word = { readonly id: WordId; readonly french: string; readonly source: string; readonly origin: Origin };

/** Etymologies from the Trésor de la langue française (CNRTL). Starred forms are rebuilt by linguists, not written down. */
export const WORDS: readonly Word[] = [
  { id: "chene", french: "chêne", source: "*cassanos", origin: "gaulish" },
  { id: "cheval", french: "cheval", source: "caballus", origin: "latin" },
  { id: "guerre", french: "guerre", source: "*werra", origin: "frankish" },
  { id: "fromage", french: "fromage", source: "formaticus", origin: "latin" },
  { id: "alouette", french: "alouette", source: "alauda", origin: "gaulish" },
  { id: "jardin", french: "jardin", source: "*gard", origin: "frankish" },
  { id: "maison", french: "maison", source: "mansio", origin: "latin" },
  { id: "bleu", french: "bleu", source: "*blao", origin: "frankish" },
  { id: "mouton", french: "mouton", source: "*multo", origin: "gaulish" },
];

export type Guesses = Partial<Record<WordId, Origin>>;

export function tally(guesses: Guesses) {
  let right = 0;
  let wrong = 0;
  for (const w of WORDS) {
    const g = guesses[w.id];
    if (g === undefined) continue;
    if (g === w.origin) right++;
    else wrong++;
  }
  return { right, wrong, left: WORDS.length - right - wrong };
}

/** The first word not yet sorted, or null when all are done. */
export const nextWord = (guesses: Guesses): Word | null => WORDS.find((w) => guesses[w.id] === undefined) ?? null;
