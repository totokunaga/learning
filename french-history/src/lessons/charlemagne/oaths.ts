import type { Bi } from "../../i18n";

/**
 * One phrase of the opening of the Strasbourg oaths of 842, as Nithard recorded it.
 * Louis the German swore the `romance` words so Charles's army could follow. Charles swore the `german` words.
 * Each version is a list of words, kept as they are written, not translated.
 */
export type Phrase = {
  readonly romance: readonly string[];
  readonly german: readonly string[];
  readonly modern: readonly string[];
  readonly meaning: Bi;
};

export const PHRASES: readonly Phrase[] = [
  {
    romance: ["Pro", "Deo", "amur"],
    german: ["In", "Godes", "minna"],
    modern: ["Pour", "l'amour", "de", "Dieu"],
    meaning: { en: "For the love of God", ja: "神の愛のために" },
  },
  {
    romance: ["et", "pro", "christian", "poblo"],
    german: ["ind", "in", "thes", "christianes", "folches"],
    modern: ["et", "pour", "le", "peuple", "chrétien"],
    meaning: { en: "and for the Christian people", ja: "そして、キリスト教徒の民のために" },
  },
  {
    romance: ["et", "nostro", "commun", "salvament,"],
    german: ["ind", "unser", "bedhero", "gealtnissi,"],
    modern: ["et", "notre", "salut", "commun,"],
    meaning: { en: "and our common salvation,", ja: "そして、私たちに共通の救いのために、" },
  },
  {
    romance: ["d'ist", "di", "en", "avant,"],
    german: ["fon", "thesemo", "dage", "frammordes,"],
    modern: ["à", "partir", "d'aujourd'hui,"],
    meaning: { en: "from this day on,", ja: "今日から先、" },
  },
  {
    romance: ["in", "quant", "Deus", "savir", "et", "podir", "me", "dunat,"],
    german: ["so", "fram", "so", "mir", "Got", "geuuizci", "indi", "madh", "furgibit,"],
    modern: ["autant", "que", "Dieu", "me", "donnera", "savoir", "et", "pouvoir,"],
    meaning: { en: "as far as God gives me knowledge and power,", ja: "神が私に知恵と力を与えてくださるかぎり、" },
  },
  {
    romance: ["si", "salvarai", "eo", "cist", "meon", "fradre", "Karlo"],
    german: ["so", "haldih", "tesan", "minan", "bruodher"],
    modern: ["je", "secourrai", "ce", "mien", "frère", "Charles"],
    meaning: { en: "I will stand by this brother of mine, Charles", ja: "私はこのわが兄弟シャルルを助けよう" },
  },
];

/** A Romance word of 842 with the Latin it came from and the modern French word for the same idea. */
export type Word = { readonly latin: string; readonly modern: string; readonly meaning: Bi; readonly note?: Bi };

export const WORDS: Readonly<Record<string, Word>> = {
  pro: { latin: "pro", modern: "pour", meaning: { en: "for", ja: "〜のために" } },
  deo: { latin: "Deo", modern: "Dieu", meaning: { en: "God", ja: "神" } },
  amur: { latin: "amorem", modern: "amour", meaning: { en: "love", ja: "愛" } },
  et: { latin: "et", modern: "et", meaning: { en: "and", ja: "そして" } },
  christian: { latin: "christianum", modern: "chrétien", meaning: { en: "Christian", ja: "キリスト教徒の" } },
  poblo: { latin: "populum", modern: "peuple", meaning: { en: "people", ja: "民" } },
  nostro: { latin: "nostrum", modern: "notre", meaning: { en: "our", ja: "私たちの" } },
  commun: { latin: "communem", modern: "commun", meaning: { en: "common, shared", ja: "共通の" } },
  salvament: {
    latin: "salvamentum",
    modern: "salut",
    meaning: { en: "salvation", ja: "救い" },
    note: {
      en: "Modern French uses a different word here, salut, which comes from Latin salutem.",
      ja: "今のフランス語では別の単語 salut を使います。salut はラテン語の salutem から来ています。",
    },
  },
  "d'ist": { latin: "de isto", modern: "de ce", meaning: { en: "from this", ja: "この〜から" } },
  di: {
    latin: "diem",
    modern: "jour",
    meaning: { en: "day", ja: "日" },
    note: {
      en: "Modern French says jour for day, but di lives on in the names of the days, such as lundi and mardi.",
      ja: "今のフランス語で「日」は jour ですが、di は lundi（月曜日）や mardi（火曜日）など、曜日の名前に残っています。",
    },
  },
  en: { latin: "in", modern: "en", meaning: { en: "in, on", ja: "〜に" } },
  avant: { latin: "abante", modern: "avant", meaning: { en: "forward", ja: "前へ" } },
  in: { latin: "in", modern: "en", meaning: { en: "in", ja: "〜に" } },
  quant: { latin: "quantum", modern: "autant", meaning: { en: "as much as", ja: "〜するかぎり" } },
  deus: { latin: "Deus", modern: "Dieu", meaning: { en: "God", ja: "神" } },
  savir: { latin: "sapere", modern: "savoir", meaning: { en: "to know", ja: "知ること" } },
  podir: {
    latin: "potere",
    modern: "pouvoir",
    meaning: { en: "to be able", ja: "できること" },
    note: {
      en: "Potere is the spoken Latin form. Written Latin said posse.",
      ja: "potere は話し言葉のラテン語の形で、書き言葉のラテン語では posse と言いました。",
    },
  },
  me: { latin: "me", modern: "me", meaning: { en: "me, to me", ja: "私に" } },
  dunat: { latin: "donat", modern: "donne", meaning: { en: "gives", ja: "与える" } },
  si: { latin: "sic", modern: "ainsi", meaning: { en: "so, then", ja: "そうして" } },
  salvarai: {
    latin: "salvare habeo",
    modern: "sauverai",
    meaning: { en: "I will save, I will stand by", ja: "救おう、助けよう" },
    note: {
      en: "The French future tense grew out of two Latin words, salvare (to save) and habeo (I have). Sauverai still ends in -ai.",
      ja: "フランス語の未来形は、ラテン語の2つの単語 salvare（救う）と habeo（私は持つ）から生まれました。今の sauverai も -ai で終わります。",
    },
  },
  eo: { latin: "ego", modern: "je", meaning: { en: "I", ja: "私は" } },
  cist: { latin: "ecce istum", modern: "ce", meaning: { en: "this", ja: "この" } },
  meon: { latin: "meum", modern: "mon, mien", meaning: { en: "my", ja: "私の" } },
  fradre: { latin: "fratrem", modern: "frère", meaning: { en: "brother", ja: "兄弟" } },
  karlo: { latin: "Karolum", modern: "Charles", meaning: { en: "Charles", ja: "シャルル" } },
};

/** The card for a Romance word as written in the oath, ignoring capitals and trailing commas. */
export const wordOf = (token: string): Word | undefined => WORDS[token.toLowerCase().replace(/,$/, "")];
