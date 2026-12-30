import { describe, expect, it } from "vitest";
import { range, softmax, sum } from "../../../lib/math";
import { NEW_PAIR } from "../language-models/places";
import { Tape } from "../shared/grad";
import { countWeights, PRESETS } from "./count";
import { canRead, SIDES } from "./sight";
import { create, guess, keepsAnswer, run, tables } from "./tiny";
import { startTraining, STEPS, type Trained } from "./train";

describe("the backpropagation engine", () => {
  it("has gradients that match small steps, through a whole tiny Transformer", () => {
    const m = create({ vocabulary: 5, context: 4, size: 4, heads: 2, layers: 2, hidden: 6 }, 3);
    const lossOf = (tape: Tape) => tape.loss(run(m, [1, 3, 2, 4], tape).logits, [3, 2, 4, 0]);
    const tape = new Tape();
    tape.backward(lossOf(tape));
    for (const t of tables(m))
      for (let i = 0; i < t.v.length; i += 3) {
        const [w, e] = [t.v[i]!, 1e-5];
        t.v[i] = w + e;
        const up = lossOf(new Tape()).v[0]!;
        t.v[i] = w - e;
        const down = lossOf(new Tape()).v[0]!;
        t.v[i] = w;
        expect(t.g[i]).toBeCloseTo((up - down) / (2 * e), 5);
      }
  });
});

describe.each(["en", "ja"] as const)("the trained model (%s)", (l) => {
  const trained: Trained = startTraining(l);
  for (const _ of range(STEPS)) trained.step();
  const text = l === "en" ? [...NEW_PAIR.en, "sees", "the"] : [...NEW_PAIR.ja];
  const kitchen = l === "en" ? ["bread", "soup", "rice"] : ["パン", "スープ", "ごはん"];
  const others = l === "en" ? ["cow", "horse", "sheep", "car", "bus", "taxi"] : ["牛", "馬", "羊", "電車", "バス", "タクシー"];
  const last = text.length - 1;
  const see = (cut: string[] = []) => {
    const tape = new Tape();
    const trace = run(trained.model, text.map((w) => trained.id.get(w)!), tape, new Set(cut));
    const share = (n: { v: Float64Array; c: number }, words: string[]) => {
      const p = softmax([...n.v.subarray(last * n.c, (last + 1) * n.c)]);
      return sum(words.map((w) => p[trained.id.get(w)!]!));
    };
    return { trace, kitchen: share(trace.logits, kitchen), others: share(trace.logits, others), lens: trace.stops.map((s) => share(guess(trained.model, s.x, tape), kitchen)) };
  };
  it("names a kitchen thing, though it never saw this place with this person", () => {
    const { kitchen: k, lens } = see();
    expect(k).toBeGreaterThan(0.9);
    expect(lens[0]).toBeLessThan(0.05);
    expect(lens[2]).toBeLessThan(0.5);
  });
  it("fetches the place with the attention of block 2, and picks the wrong things without it", () => {
    const place = l === "en" ? 2 : 0;
    const looks = see().trace.stops[3]!.look!.map((w) => w.v[last * w.c + place]!);
    expect(Math.max(...looks)).toBeGreaterThan(0.6);
    const without = see(["attention1"]);
    expect(without.kitchen).toBeLessThan(0.3);
    expect(without.others).toBeGreaterThan(0.6);
    const chances = (cut: string[]) => {
      const n = run(trained.model, text.map((w) => trained.id.get(w)!), new Tape(), new Set(cut)).logits;
      return softmax([...n.v.subarray(last * n.c, (last + 1) * n.c)]);
    };
    expect(keepsAnswer(chances([]), chances(["attention1"]))).toBe(false);
  });
});

it("keeps an answer whose two nearly tied words swap, but not one that loses its chance", () => {
  expect(keepsAnswer([0.37, 0.36, 0.27], [0.36, 0.37, 0.27])).toBe(true);
  expect(keepsAnswer([0.9, 0.1], [0.5, 0.5])).toBe(false);
});

it("counts exactly the parameters of the published GPT-2 models", () => {
  // Hugging Face counts the causal masks too, layers x 1,024 x 1,024 numbers that are not trained.
  const published = { small: 137_022_720, medium: 379_988_992, large: 811_778_816, xl: 1_607_942_848 };
  for (const [name, total] of Object.entries(published)) {
    const size = PRESETS[name as keyof typeof PRESETS];
    expect(countWeights(size).total).toBe(total - size.layers * 1024 * 1024);
  }
  expect(countWeights(PRESETS.small).total).toBe(124_439_808);
});

it("lets an encoder read everything, a decoder read back, and a translation read the original", () => {
  const { words, split } = SIDES.both("en");
  expect(range(words.length).map((j) => canRead("both", split, 0, j))).toEqual([true, true, true, false, false, false]);
  expect(range(words.length).map((j) => canRead("both", split, 4, j))).toEqual([true, true, true, true, true, false]);
  expect(canRead("decoder", 0, 1, 2)).toBe(false);
  expect(canRead("encoder", 4, 1, 3)).toBe(true);
});
