import type { Bi } from "../../../i18n";
import { rng } from "../../../lib/math";

type Lang = "en" | "ja";
/** A made-up world. The place decides which things can be found, and nothing else in the sentence does. */
const PLACES: Bi<readonly { start: string; things: readonly string[] }[]> = {
  en: [
    { start: "in the field", things: ["cow", "horse", "sheep"] },
    { start: "in the kitchen", things: ["bread", "soup", "rice"] },
    { start: "in the street", things: ["car", "bus", "taxi"] },
  ],
  ja: [
    { start: "牧場 で", things: ["牛", "馬", "羊"] },
    { start: "台所 で", things: ["パン", "スープ", "ごはん"] },
    { start: "駅 で", things: ["電車", "バス", "タクシー"] },
  ],
};
const PEOPLE: Bi<readonly string[]> = { en: ["girl", "boy", "man", "woman", "student", "nurse"], ja: ["女の子", "男の子", "男の人", "女の人", "学生", "看護師"] };
const VERBS: Bi<readonly string[]> = { en: ["sees", "finds", "wants", "likes", "draws"], ja: ["見つける", "ほしがる", "好む", "描く", "眺める"] };
/** The start of a sentence whose place and person were never seen together. */
export const NEW_PAIR: Bi<readonly string[]> = { en: ["in", "the", "kitchen", "the", "man"], ja: ["台所", "で", "男の人", "が"] };
export const STOP: Bi = { en: ".", ja: "。" };

type Scene = { words: string[]; place: number; person: number; verb: number };
export function allScenes(lang: Lang): Scene[] {
  return PLACES[lang].flatMap(({ start, things }, place) =>
    PEOPLE[lang].flatMap((who, person) =>
      VERBS[lang].flatMap((does, verb) =>
        things.map((thing) => ({
          place,
          person,
          verb,
          words: lang === "en" ? [...start.split(" "), "the", who, does, "the", thing, STOP.en] : [...start.split(" "), who, "が", thing, "を", does, STOP.ja],
        })),
      ),
    ),
  );
}

/** A third of the pairs of a place and a person never appear in training, such as a man in the kitchen. */
export const isHeldOut = (s: Scene) => (s.place + s.person) % 3 === 0;
export function trainingSentences(lang: Lang): string[][] {
  const rand = rng(7);
  return allScenes(lang)
    .filter((s) => !isHeldOut(s))
    .map((s) => ({ s, r: rand() }))
    .sort((a, b) => a.r - b.r)
    .map(({ s }) => s.words);
}

/** Where the place word stands in a sentence: "kitchen" in English, 台所 in Japanese. */
const PLACE_AT: Bi<number> = { en: 2, ja: 0 };
/** Whether the place word is still inside a window of the last `window` words. */
export const placeInWindow = (lang: Lang, words: readonly string[], window: number) => words.length - window <= PLACE_AT[lang];
/** The place a thing can be found in, or -1 for any other word. */
export const placeOf = (lang: Lang, word: string) => PLACES[lang].findIndex((p) => p.things.includes(word));
/**
 * Once the place word has left the window, the number of places whose things share the guess for the next word, each
 * thing counted from a chance of 5%. It is 0 while the place is in view, or when the next word is not a thing.
 */
export function placesGuessed(lang: Lang, words: readonly string[], window: number, options: readonly { word: string; p: number }[]): number {
  if (placeInWindow(lang, words, window)) return 0;
  return new Set(options.filter((o) => o.p >= 0.05).map((o) => placeOf(lang, o.word)).filter((i) => i >= 0)).size;
}
