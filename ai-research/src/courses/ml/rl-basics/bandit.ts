import { mean, range, rng, sum } from "../../../lib/math";

/** The chance that each machine pays one coin. They are shuffled for every new game. */
export const RATES = [0.2, 0.35, 0.5, 0.7] as const;
export const BEST = Math.max(...RATES);

export type Move = {
  machine: number;
  paid: 0 | 1;
  why: "you" | "explore" | "exploit";
  /** When the agent exploits: how many machines shared the best average, so that it had to pick one of them at random. */
  tied?: number;
};
export type Game = {
  rates: readonly number[];
  pulls: readonly number[];
  wins: readonly number[];
  last: Move | null;
};

export function newGame(rand: () => number): Game {
  const left = [...RATES];
  const rates = RATES.map(() => left.splice(Math.floor(rand() * left.length), 1)[0]!);
  return { rates, pulls: rates.map(() => 0), wins: rates.map(() => 0), last: null };
}

/** The average reward seen so far. A machine nobody tried counts as 0. */
export const estimate = (g: Game, machine: number) => (g.pulls[machine] ? g.wins[machine]! / g.pulls[machine]! : 0);

export function pull(g: Game, machine: number, why: Move["why"], rand: () => number): Game {
  const paid = rand() < g.rates[machine]! ? 1 : 0;
  const add = (v: readonly number[], by: number) => v.map((n, i) => (i === machine ? n + by : n));
  return { ...g, pulls: add(g.pulls, 1), wins: add(g.wins, paid), last: { machine, paid, why } };
}

/** Epsilon-greedy: with probability `epsilon` pick any machine, otherwise the one with the best average so far. */
export function agentMove(g: Game, epsilon: number, rand: () => number): Game {
  if (rand() < epsilon) return pull(g, Math.floor(rand() * g.rates.length), "explore", rand);
  const values = g.rates.map((_, i) => estimate(g, i));
  const top = range(values.length).filter((i) => values[i] === Math.max(...values));
  const next = pull(g, top[Math.floor(rand() * top.length)]!, "exploit", rand);
  return { ...next, last: { ...next.last!, tied: top.length } };
}

export const PULLS = 300;
const PLAYERS = 400;
const WINDOW = 10;
type Curve = readonly (readonly [number, number])[];

/** The average reward per pull over many simulated agents, in blocks of ten pulls. */
export function learningCurve(epsilon: number): Curve {
  const rand = rng(17);
  const total = range(PULLS / WINDOW).map(() => 0);
  for (let p = 0; p < PLAYERS; p++) {
    let g = newGame(rand);
    for (let i = 0; i < PULLS; i++) {
      g = agentMove(g, epsilon, rand);
      total[Math.floor(i / WINDOW)]! += g.last!.paid;
    }
  }
  return total.map((v, i) => [(i + 0.5) * WINDOW, v / (PLAYERS * WINDOW)] as const);
}
export const averageOf = (c: Curve) => mean(c.map((p) => p[1]));
export const coins = (g: Game) => sum(g.wins);
