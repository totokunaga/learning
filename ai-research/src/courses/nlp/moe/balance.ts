import { gaussian, mean, range, rng, softmax, sum } from "../../../lib/math";

export const KINDS = 6;
export const EXPERTS = 6;
export type Item = { x: readonly [number, number]; kind: number; target: number };
/** Six kinds of tokens around a circle. */
const CENTERS = range(KINDS).map((k) => [1.75 * Math.cos((k * Math.PI) / 3 + 0.3), 1.75 * Math.sin((k * Math.PI) / 3 + 0.3)] as const);
/** What the right answer is for each kind: a different straight rule for each. */
const RULES: readonly (readonly [number, number, number])[] = [[1.6, 0.4, 1.5], [-1.2, 1, -1.5], [0.6, -1.7, 1], [-0.8, -1.4, -1.2], [1.3, 1.1, 1.4], [-1.5, 0.3, -1]];

/** Made-up tokens in the plane, 20 of each kind. */
export function makeItems(seed = 4): Item[] {
  const rand = rng(seed);
  return CENTERS.flatMap((c, kind) =>
    range(20).map(() => {
      const x = [c[0] + gaussian(rand) * 0.3, c[1] + gaussian(rand) * 0.3] as const;
      const [a, b, d] = RULES[kind]!;
      return { x, kind, target: a * (x[0] - c[0]) + b * (x[1] - c[1]) + d };
    }),
  );
}

export type Mixture = { router: number[][]; experts: number[][] };
export type Snapshot = { mixture: Mixture; load: number[]; error: number };
const line = (w: readonly number[], x: readonly [number, number]) => w[0]! * x[0] + w[1]! * x[1] + w[2]!;
export const routerChances = (m: Mixture, x: readonly [number, number]) => softmax(m.router.map((w) => line(w, x)));
export const chosen = (m: Mixture, x: readonly [number, number]) => {
  const p = routerChances(m, x);
  return p.indexOf(Math.max(...p));
};

const look = (m: Mixture, items: readonly Item[]): Snapshot => {
  const load = range(EXPERTS).map(() => 0);
  const errors = items.map((it) => {
    const p = routerChances(m, it.x);
    const e = p.indexOf(Math.max(...p));
    load[e]!++;
    return (p[e]! * line(m.experts[e]!, it.x) - it.target) ** 2;
  });
  return { mixture: { router: m.router.map((r) => [...r]), experts: m.experts.map((r) => [...r]) }, load: load.map((n) => n / items.length), error: mean(errors) };
};

/**
 * Trains the linear experts and a router, with one expert per token as in the Switch Transformer. The chosen expert's
 * answer is multiplied by its probability, so the router learns too. `balance` is the weight of the Switch
 * Transformer's extra loss, which is smallest when every expert gets the same share.
 */
export function trainMixture(balance: number, seed: number, steps = 1000, every = 25, rate = 0.03): Snapshot[] {
  const rand = rng(seed);
  const items = makeItems();
  const start = (s: number) => range(EXPERTS).map(() => range(3).map(() => gaussian(rand) * s));
  const m: Mixture = { router: start(0.3), experts: start(0.3) };
  const empty = () => range(EXPERTS).map(() => [0, 0, 0]);
  const memory = { router: { m: empty(), s: empty() }, experts: { m: empty(), s: empty() } };
  const frames = [look(m, items)];
  for (let step = 1; step <= steps; step++) {
    const [gr, ge] = [m.router.map((r) => r.map(() => 0)), m.experts.map((r) => r.map(() => 0))];
    const all = items.map((it) => {
      const p = routerChances(m, it.x);
      return { it, p, e: p.indexOf(Math.max(...p)) };
    });
    const share = range(EXPERTS).map((i) => all.filter((a) => a.e === i).length / items.length);
    for (const { it, p, e } of all) {
      const f = line(m.experts[e]!, it.x);
      const d = (2 * (p[e]! * f - it.target)) / items.length;
      const xs = [it.x[0], it.x[1], 1];
      /** Slope of the extra loss, n * sum(share * mean probability), for the scores of this token. */
      const even = sum(share.map((s, j) => s * p[j]!));
      range(EXPERTS).forEach((j) => {
        const toScore = d * f * p[e]! * ((j === e ? 1 : 0) - p[j]!) + (balance * EXPERTS * p[j]! * (share[j]! - even)) / items.length;
        xs.forEach((x, c) => (gr[j]![c]! += toScore * x));
      });
      xs.forEach((x, c) => (ge[e]![c]! += d * p[e]! * x));
    }
    /** Adam, with a rate that falls to a tenth. */
    const now = rate * (1 - (0.9 * step) / steps);
    const adjust = (w: number[][], g: number[][], st: { m: number[][]; s: number[][] }) =>
      w.forEach((r, i) =>
        r.forEach((_, c) => {
          st.m[i]![c] = 0.9 * st.m[i]![c]! + 0.1 * g[i]![c]!;
          st.s[i]![c] = 0.99 * st.s[i]![c]! + 0.01 * g[i]![c]! ** 2;
          r[c]! -= (now * (st.m[i]![c]! / (1 - 0.9 ** step))) / (Math.sqrt(st.s[i]![c]! / (1 - 0.99 ** step)) + 1e-6);
        }),
      );
    adjust(m.router, gr, memory.router);
    adjust(m.experts, ge, memory.experts);
    if (step % every === 0) frames.push(look(m, items));
  }
  return frames;
}
