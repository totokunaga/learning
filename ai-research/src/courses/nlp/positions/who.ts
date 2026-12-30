import { range, softmax } from "../../../lib/math";
import type { Bi } from "../../../i18n";
import { adam, Tape } from "../shared/grad";
import { create, run, tables, type Tiny } from "../transformer/tiny";

type Lang = "en" | "ja";
export const ANIMALS: Bi<readonly string[]> = { en: ["dog", "cat", "fox", "goat"], ja: ["犬", "猫", "きつね", "やぎ"] };
/** Read last. The model answers at this token. */
export const ASK: Bi = { en: "who chases?", ja: "追うのは？" };
export const sentence = (lang: Lang, chaser: string, chased: string) => (lang === "en" ? ["the", chaser, "chases", "the", chased] : [chaser, "が", chased, "を", "追う"]);

export type Reader = { model: Tiny; words: readonly string[]; step: () => void };
export const STEPS = 260;

/** One attention head and one MLP that learn to name the chaser. Without positions, the table of places stays at 0. */
export function startReader(lang: Lang, positions: boolean): Reader {
  const animals = ANIMALS[lang];
  const pairs = animals.flatMap((a) => animals.filter((b) => b !== a).map((b) => [a, b] as const));
  const words = [...new Set([...animals, ...sentence(lang, animals[0]!, animals[1]!), ASK[lang]])];
  const model = create({ vocabulary: words.length, context: 6, size: 16, heads: 1, layers: 1, hidden: 24 }, 2);
  if (!positions) model.positions.v.fill(0);
  const update = adam(tables(model).filter((t) => positions || t !== model.positions), 0.008);
  const examples = pairs.map(([a, b]) => ({ ids: [...sentence(lang, a, b), ASK[lang]].map((w) => words.indexOf(w)), answer: words.indexOf(a) }));
  let done = 0;
  return {
    model,
    words,
    /** The rate falls to 0, so the answers settle. */
    step: () => {
      for (const e of examples) {
        const tape = new Tape();
        tape.backward(tape.loss(run(model, e.ids, tape).logits, [...range(e.ids.length - 1).map(() => -1), e.answer]));
      }
      update(1 / examples.length, Math.max(0, 1 - done++ / STEPS));
    },
  };
}

/** The probability of each animal as the answer. The words may stand in any order. */
export function answer(r: Reader, lang: Lang, words: readonly string[]): number[] {
  const ids = [...words, ASK[lang]].map((w) => r.words.indexOf(w));
  const { logits } = run(r.model, ids, new Tape());
  const p = softmax([...logits.v.subarray((ids.length - 1) * logits.c)]);
  return ANIMALS[lang].map((a) => p[r.words.indexOf(a)]!);
}
