import type { Bi } from "../../../i18n";

export type Group = "animal" | "food" | "vehicle";
export const GROUPS = ["animal", "food", "vehicle"] as const;

/** The words that get a place on the map. */
export const NOUNS: Readonly<Record<Group, Bi<readonly string[]>>> = {
  animal: { en: ["cat", "dog", "horse", "rabbit"], ja: ["猫", "犬", "馬", "うさぎ"] },
  food: { en: ["bread", "rice", "soup", "cake"], ja: ["パン", "ごはん", "スープ", "ケーキ"] },
  vehicle: { en: ["car", "bus", "train", "truck"], ja: ["車", "バス", "電車", "トラック"] },
};

/** Made-up sentence patterns. `_` is the noun. The Japanese is already split into words. */
export const PATTERNS: Readonly<Record<Group, Bi<readonly string[]>>> = {
  animal: {
    en: ["the _ sleeps outside", "a hungry _ sleeps", "we feed the _", "the _ runs and plays", "a small _ plays outside", "the hungry _ eats grass"],
    ja: ["_ が 外 で 眠る", "おなか を すかせた _ が 眠る", "_ に えさ を やる", "_ が 走って 遊ぶ", "小さい _ が 外 で 遊ぶ", "おなか を すかせた _ が 草 を かむ"],
  },
  food: {
    en: ["we cook the _", "she eats warm _", "the _ tastes good", "he eats _ for lunch", "warm _ tastes sweet", "she bakes _ for lunch"],
    ja: ["_ を 台所 で 作る", "温かい _ を 食べる", "_ は 味 が よい", "昼 に _ を 食べる", "温かい _ は 味 が 甘い", "昼 に _ を 作る"],
  },
  vehicle: {
    en: ["he drives the _", "the _ stops at the station", "she drives a new _", "the _ needs fuel", "a new _ leaves the station", "the _ leaves late"],
    ja: ["_ を 運転 する", "_ が 駅 で 止まる", "新しい _ を 運転 する", "_ に 燃料 を 入れる", "新しい _ が 駅 を 出る", "_ が 遅れて 出る"],
  },
};

/** A word that does not exist. The student chooses which sentences it appears in. */
export const NEW_WORD: Bi = { en: "zorp", ja: "ゾープ" };
export type Life = Group | "mixed" | "none";

const fill = (patterns: readonly string[], noun: string) => patterns.map((p) => p.replace("_", noun).split(" "));

/** Which sentences the new word appears in. */
export function newSentences(life: Life, lang: "en" | "ja"): string[][] {
  if (life === "none") return [];
  if (life === "mixed") return [...fill(PATTERNS.animal[lang].slice(0, 3), NEW_WORD[lang]), ...fill(PATTERNS.vehicle[lang].slice(0, 3), NEW_WORD[lang])];
  return fill(PATTERNS[life][lang], NEW_WORD[lang]);
}

export const sentences = (life: Life, lang: "en" | "ja"): string[][] => [...GROUPS.flatMap((g) => NOUNS[g][lang].flatMap((n) => fill(PATTERNS[g][lang], n))), ...newSentences(life, lang)];
