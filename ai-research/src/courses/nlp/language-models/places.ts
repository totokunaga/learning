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

export type Scene = { words: string[]; place: number; person: number; verb: number };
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
