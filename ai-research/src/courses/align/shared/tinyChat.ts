import type { Lang } from "../../../i18n";
import { gaussian, rng, softmax } from "../../../lib/math";
import { adam, type Node, Tape, weights } from "../../nlp/shared/grad";
import { create, run, tables, type Tiny } from "../../nlp/transformer/tiny";
import { buildWorld, END, type Example, type World } from "./world";

/**
 * The tiny GPT-style model from the page about the Transformer, pre-trained here on the little world of `world.ts`.
 * Every page of this phase starts from this base model. Its random start differs by language, chosen so that both
 * languages end up with a base model that knows most facts. Other starts know fewer.
 */
export const SHAPE = { context: 16, size: 16, heads: 2, layers: 2, hidden: 32 } as const;
const SEED: Readonly<Record<Lang, number>> = { en: 5, ja: 3 };
export const PRETRAIN_STEPS = 600;
const BATCH = 16;

export type Base = { world: World; model: Tiny };

/** Pre-trains in steps of 16 lines of web text, so a page can show its progress. */
export function pretrainer(lang: Lang) {
  const world = buildWorld(lang);
  const model = create({ vocabulary: world.words.length, ...SHAPE }, SEED[lang]);
  const update = adam(tables(model), 0.01);
  const rand = rng(SEED[lang] + 9);
  return {
    base: { world, model } as Base,
    step: () => {
      for (let b = 0; b < BATCH; b++) {
        const tape = new Tape();
        tape.backward(exampleLoss(model, world.web[Math.floor(rand() * world.web.length)]!, tape));
      }
      update(1 / BATCH);
    },
  };
}

export function pretrain(lang: Lang): Base {
  const p = pretrainer(lang);
  for (let i = 0; i < PRETRAIN_STEPS; i++) p.step();
  return p.base;
}

/** A copy whose numbers can change without touching the original. */
export function cloneModel(m: Tiny): Tiny {
  const c = (n: Node) => weights(n.r, n.c, (i) => n.v[i]!);
  return {
    shape: m.shape,
    tokens: c(m.tokens),
    positions: c(m.positions),
    blocks: m.blocks.map((b) => Object.fromEntries(Object.entries(b).map(([k, n]) => [k, c(n)])) as unknown as Tiny["blocks"][number]),
    gain: c(m.gain),
    bias: c(m.bias),
  };
}

/** The average cross-entropy over the tokens of an example that count. */
export function exampleLoss(m: Tiny, e: Example, tape: Tape): Node {
  return tape.loss(run(m, e.ids.slice(0, -1), tape).logits, e.ids.slice(1).map((t, i) => (e.learn[i + 1] ? t : -1)));
}

export const lossOn = (m: Tiny, examples: readonly Example[]) => examples.reduce((s, e) => s + exampleLoss(m, e, new Tape()).v[0]!, 0) / examples.length;

/** The probability of every word coming next after `ids`. */
export function nextProbs(m: Tiny, ids: readonly number[]): number[] {
  const logits = run(m, ids.slice(-m.shape.context), new Tape()).logits;
  const at = Math.min(ids.length, m.shape.context) - 1;
  return softmax([...logits.v.subarray(at * logits.c, (at + 1) * logits.c)]);
}

/** The most likely word each time, until the end token or `max` words. Only the new words. */
export function greedy(m: Tiny, world: World, prompt: readonly number[], max = 6): number[] {
  const ids = [...prompt];
  for (let i = 0; i < max; i++) {
    const p = nextProbs(m, ids);
    const best = p.indexOf(Math.max(...p));
    ids.push(best);
    if (best === world.id(END)) break;
  }
  return ids.slice(prompt.length);
}

/** Each word drawn with its probability. Returns the words and the probability each one had. */
export function sampleAnswer(m: Tiny, world: World, prompt: readonly number[], rand: () => number, max = 6): { ids: number[]; probs: number[] } {
  const ids = [...prompt];
  const probs: number[] = [];
  for (let i = 0; i < max; i++) {
    const p = nextProbs(m, ids);
    let u = rand();
    let pick = p.length - 1;
    for (let k = 0; k < p.length; k++) if ((u -= p[k]!) < 0) {
      pick = k;
      break;
    }
    ids.push(pick);
    probs.push(p[pick]!);
    if (pick === world.id(END)) break;
  }
  return { ids: ids.slice(prompt.length), probs };
}

/** The log-probability of each word of `answer`, written after `prompt`. */
export function answerLogProbs(m: Tiny, prompt: readonly number[], answer: readonly number[]): number[] {
  const ids = [...prompt, ...answer];
  const logits = run(m, ids.slice(0, -1), new Tape()).logits;
  return answer.map((t, i) => {
    const row = prompt.length - 1 + i;
    return Math.log(softmax([...logits.v.subarray(row * logits.c, (row + 1) * logits.c)])[t]!);
  });
}

/** The matrices LoRA can adapt, in each block. */
export type Target = "q" | "k" | "v" | "o" | "up" | "down";
export type Lora = { rank: number; scale: number; targets: readonly Target[]; pairs: readonly Readonly<Record<Target, { A: Node; B: Node } | undefined>>[] };

/**
 * Two thin matrices next to each chosen matrix W, so that the model uses W + scale × A·B. Here a matrix multiplies a
 * row of inputs from the left, so A reads the input and B writes the output. A starts random and B starts at 0, as in
 * Hu and others (2021), so the model starts out exactly the same.
 */
export function newLora(m: Tiny, rank: number, alpha: number, targets: readonly Target[], seed: number): Lora {
  const rand = rng(seed);
  return {
    rank,
    scale: alpha / rank,
    targets,
    pairs: m.blocks.map((b) =>
      Object.fromEntries(targets.map((t) => [t, { A: weights(b[t].r, rank, () => gaussian(rand) / Math.sqrt(b[t].r)), B: weights(rank, b[t].c) }])) as Lora["pairs"][number],
    ),
  };
}

export const loraTables = (l: Lora): Node[] => l.pairs.flatMap((p) => l.targets.map((t) => [p[t]!.A, p[t]!.B]).flat());
export const loraSize = (l: Lora) => loraTables(l).reduce((s, n) => s + n.v.length, 0);
export const modelSize = (m: Tiny) => tables(m).reduce((s, n) => s + n.v.length, 0);

/** The model with its LoRA update, on a tape, so the gradient reaches A and B. */
export function adapted(m: Tiny, l: Lora, tape: Tape): Tiny {
  return {
    ...m,
    blocks: m.blocks.map((b, i) => {
      const out = { ...b };
      for (const t of l.targets) {
        const { A, B } = l.pairs[i]![t]!;
        out[t] = tape.add(b[t], tape.map(tape.matmul(A, B), (x) => x * l.scale, () => l.scale));
      }
      return out;
    }),
  };
}

/** Adds each update into its matrix for good, so the model needs no extra work when it runs. */
export function merge(m: Tiny, l: Lora): Tiny {
  const out = cloneModel(m);
  out.blocks.forEach((b, i) => {
    for (const t of l.targets) {
      const { A, B } = l.pairs[i]![t]!;
      const W = b[t];
      for (let r = 0; r < W.r; r++)
        for (let c = 0; c < W.c; c++) {
          let s = 0;
          for (let k = 0; k < l.rank; k++) s += A.v[r * l.rank + k]! * B.v[k * W.c + c]!;
          W.v[r * W.c + c]! += l.scale * s;
        }
    }
  });
  return out;
}

/**
 * One fine-tuning step on all the examples. With a LoRA, only A and B move, plus the embeddings of the template's
 * special tokens, which the base model never learned. PEFT calls these `trainable_token_indices`.
 */
export function tuner(m: Tiny, examples: readonly Example[], rate: number, lora?: Lora, newTokens: readonly number[] = []) {
  const params = lora ? [...loraTables(lora), m.tokens] : tables(m);
  const update = adam(params, rate);
  const size = m.tokens.c;
  return () => {
    for (const e of examples) {
      const tape = new Tape();
      tape.backward(exampleLoss(lora ? adapted(m, lora, tape) : m, e, tape));
    }
    if (lora) {
      const keep = m.tokens.g.slice();
      for (const n of tables(m)) n.g.fill(0);
      for (const t of newTokens) m.tokens.g.set(keep.subarray(t * size, (t + 1) * size), t * size);
    }
    update(1 / examples.length);
  };
}
