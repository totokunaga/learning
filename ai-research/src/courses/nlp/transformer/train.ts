import { rng } from "../../../lib/math";
import { trainingSentences } from "../language-models/places";
import { adam, Tape } from "../shared/grad";
import { create, run, tables, type Tiny } from "./tiny";

type Lang = "en" | "ja";
export const STEPS = 500;
/** Random starts whose two blocks end up with clearly different jobs. Other starts divide the work in other ways. */
const SEED: Readonly<Record<Lang, number>> = { en: 4, ja: 7 };
export type Trained = { model: Tiny; words: readonly string[]; id: ReadonlyMap<string, number>; step: () => void };

/** The same made-up sentences as on the page about language models. One step reads 16 of them. */
export function startTraining(lang: Lang): Trained {
  const data = trainingSentences(lang);
  const words = [...new Set(data.flat())].sort();
  const id = new Map(words.map((w, i) => [w, i]));
  const model = create({ vocabulary: words.length, context: 9, size: 16, heads: 2, layers: 2, hidden: 32 }, SEED[lang]);
  const update = adam(tables(model), 0.004);
  const rand = rng(SEED[lang] + 50);
  return {
    model,
    words,
    id,
    step: () => {
      for (let b = 0; b < 16; b++) {
        const ids = data[Math.floor(rand() * data.length)]!.map((w) => id.get(w)!);
        const tape = new Tape();
        tape.backward(tape.loss(run(model, ids.slice(0, -1), tape).logits, ids.slice(1)));
      }
      update(1 / 16);
    },
  };
}
