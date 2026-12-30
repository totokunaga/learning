import type { Bi, Lang } from "../../../i18n";
import { rng } from "../../../lib/math";

/**
 * A made-up little world for the tiny language model. Its "web text" states the color of 12 things and the sound of
 * 6 animals, and some pages list quiz questions with no answers, so a base model learns to ask more questions.
 */
const COLORS: Bi<readonly (readonly [string, string])[]> = {
  en: [["sky", "blue"], ["grass", "green"], ["banana", "yellow"], ["snow", "white"], ["coal", "black"], ["tomato", "red"], ["sea", "blue"], ["leaf", "green"], ["lemon", "yellow"], ["milk", "white"], ["crow", "black"], ["cherry", "red"]],
  ja: [["空", "青"], ["草", "緑"], ["バナナ", "黄色"], ["雪", "白"], ["炭", "黒"], ["トマト", "赤"], ["海", "青"], ["葉", "緑"], ["レモン", "黄色"], ["牛乳", "白"], ["カラス", "黒"], ["さくらんぼ", "赤"]],
};
const SOUNDS: Bi<readonly (readonly [string, string])[]> = {
  en: [["cow", "moo"], ["dog", "woof"], ["cat", "meow"], ["duck", "quack"], ["sheep", "baa"], ["owl", "hoot"]],
  ja: [["牛", "モー"], ["犬", "ワン"], ["猫", "ニャー"], ["アヒル", "ガー"], ["羊", "メー"], ["フクロウ", "ホー"]],
};

/** How each kind of sentence is written. */
const SAY: Bi<{
  fact: (thing: string, color: string) => string[];
  sound: (animal: string, s: string) => string[];
  question: (thing: string) => string[];
  soundQuestion: (animal: string) => string[];
  answer: (word: string) => string[];
}> = {
  en: {
    fact: (t, c) => ["the", t, "is", c, "."],
    sound: (a, s) => ["the", a, "says", s, "."],
    question: (t) => ["what", "color", "is", "the", t, "?"],
    soundQuestion: (a) => ["what", "does", "the", a, "say", "?"],
    answer: (w) => [w, "."],
  },
  ja: {
    fact: (t, c) => [t, "の", "色", "は", c, "。"],
    sound: (a, s) => [a, "は", s, "と", "鳴く", "。"],
    question: (t) => [t, "は", "何色", "？"],
    soundQuestion: (a) => [a, "は", "何と", "鳴く", "？"],
    answer: (w) => [w, "です", "。"],
  },
};

/** A text as token ids, with `learn[i]` true where predicting token i counts toward the loss. */
export type Example = { readonly ids: readonly number[]; readonly learn: readonly boolean[] };

/** The tokens of the chat template. The base model never saw them, so their embeddings start random. */
export const USER = "<|user|>";
export const BOT = "<|assistant|>";
export const END = "<|end|>";

/** The six things the fine-tuning data asks about, one of each color. The other six are never asked about. */
export const TUNED = 6;

export type World = {
  lang: Lang;
  words: readonly string[];
  id: (w: string) => number;
  /** Pre-training text, one example per line. */
  web: readonly Example[];
  /** Color facts and animal sounds, to measure what fine-tuning keeps and forgets. */
  colorFacts: readonly Example[];
  soundFacts: readonly Example[];
  /** Chats about the six tuned things. Only the answer and the end token count toward the loss. */
  chats: readonly Example[];
  /** The same chats, with every token counted. */
  chatsAll: readonly Example[];
  colors: readonly (readonly [string, string])[];
  sounds: readonly (readonly [string, string])[];
  say: (typeof SAY)[Lang];
  /** The prompt of a chat about one thing, ending with the assistant token. */
  ask: (question: readonly string[]) => number[];
};

export function buildWorld(lang: Lang): World {
  const say = SAY[lang];
  const colors = COLORS[lang];
  const sounds = SOUNDS[lang];
  const rand = rng(11);
  const shuffle = <T,>(xs: readonly T[]) => xs.map((x) => ({ x, r: rand() })).sort((a, b) => a.r - b.r).map((o) => o.x);

  const lines: string[][] = [];
  for (let rep = 0; rep < 3; rep++) {
    for (const [t, c] of colors) lines.push(say.fact(t, c));
    for (const [a, s] of sounds) lines.push(say.sound(a, s));
  }
  for (let q = 0; q < 16; q++) {
    const picks = shuffle(colors).slice(0, 3);
    const extra = q % 2 ? say.soundQuestion(shuffle(sounds)[0]![0]) : [];
    lines.push([...picks.flatMap(([t]) => say.question(t)), ...extra]);
  }
  for (const [t, c] of colors) lines.push([...say.question(t), ...say.answer(c)]);

  const chatLines = colors.slice(0, TUNED).map(([t, c]) => ({ prompt: [USER, ...say.question(t), BOT], answer: [...say.answer(c), END] }));
  const words = ["·", USER, BOT, END, ...new Set([...lines.flat(), ...chatLines.flatMap((c) => [...c.prompt, ...c.answer])].filter((w) => ![USER, BOT, END].includes(w)))];
  const index = new Map(words.map((w, i) => [w, i]));
  const id = (w: string) => {
    const i = index.get(w);
    if (i === undefined) throw new Error(`unknown word ${w}`);
    return i;
  };
  const plain = (ws: readonly string[]): Example => ({ ids: ws.map(id), learn: ws.map(() => true) });

  return {
    lang,
    words,
    id,
    web: shuffle(lines).map(plain),
    colorFacts: colors.map(([t, c]) => plain(say.fact(t, c))),
    soundFacts: sounds.map(([a, s]) => plain(say.sound(a, s))),
    chats: chatLines.map(({ prompt, answer }) => ({ ids: [...prompt, ...answer].map(id), learn: [...prompt.map(() => false), ...answer.map(() => true)] })),
    chatsAll: chatLines.map(({ prompt, answer }) => plain([...prompt, ...answer])),
    colors,
    sounds,
    say,
    ask: (question) => [USER, ...question, BOT].map(id),
  };
}
