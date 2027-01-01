import { describe, expect, it } from "vitest";
import { mean, rng } from "../../../lib/math";
import { BEST, RATES, agentMove, averageOf, coins, estimate, learningCurve, newGame, pull } from "./bandit";
import { ACTIONS, FIRST_WALLS, GOAL, PIT, START, bestAction, episode, episodes, land, newAgent, plan, shortest, step, toggleWall, type Agent } from "./grid";

describe("slot machines", () => {
  it("pays about as often as the hidden rate says", () => {
    const rand = rng(1);
    let g = newGame(rand);
    expect([...g.rates].sort()).toEqual([...RATES]);
    for (let i = 0; i < 4000; i++) g = pull(g, 2, "you", rand);
    expect(estimate(g, 2)).toBeCloseTo(g.rates[2]!, 1);
    expect(coins(g)).toBe(g.wins[2]);
  });
  it("says how many machines tied when it exploits", () => {
    const rand = rng(3);
    const first = agentMove(newGame(rand), 0, rand);
    expect(first.last).toMatchObject({ why: "exploit", tied: 4 });
    const g = { ...newGame(rand), pulls: [1, 1, 0, 0], wins: [1, 0, 0, 0] };
    expect(agentMove(g, 0, rand).last).toMatchObject({ machine: 0, tied: 1 });
  });
  it("earns most with a little exploration, and never more than the best machine", () => {
    const [never, some, always] = [0, 0.1, 1].map((e) => averageOf(learningCurve(e)));
    expect(some).toBeGreaterThan(never! + 0.05);
    expect(some).toBeGreaterThan(always! + 0.1);
    expect(some).toBeLessThan(BEST);
    expect(always).toBeCloseTo(mean(RATES), 1);
  });
});

describe("the maze", () => {
  const world = { walls: FIRST_WALLS, gamma: 0.9, epsilon: 0.2 };
  it("stops at walls and edges", () => {
    expect(land(FIRST_WALLS, START, "left")).toBe(START);
    expect(land(FIRST_WALLS, 13, "right")).toBe(13);
    expect(land(FIRST_WALLS, START, "up")).toBe(12);
  });
  it("learns only the last move from the first episode, because every other target is still 0", () => {
    const end = episode(world, newAgent(), rng(2)).at(-1)!;
    expect(end.q.flat().filter((v) => v !== 0)).toHaveLength(1);
    expect([GOAL, PIT]).toContain(end.last!.to);
  });
  it("moves a value halfway to the reward plus the discounted next value", () => {
    const q = newAgent().q.map((row, i) => (i === 4 ? [0, 0.8, 0, 0] : row));
    const s: Agent = step({ ...world, epsilon: 0 }, { ...newAgent(), q: q.map((row, i) => (i === 3 ? [0, 0.1, 0, 0] : row)), at: 3 }, rng(1));
    expect(s.at).toBe(4);
    expect(s.q[3]![ACTIONS.indexOf("right")]).toBeCloseTo(0.1 + 0.5 * (0.9 * 0.8 - 0.1));
    const u = s.last!;
    expect(u.gamma).toBe(0.9);
    expect(u.after).toBeCloseTo(u.before + 0.5 * (u.reward + u.gamma * u.next - u.before));
  });
  it("finds a shortest path after 100 episodes, and a value close to γ to the power of the steps left", () => {
    const s = episodes(world, newAgent(), 100, rng(5)).at(-1)!;
    expect(plan(FIRST_WALLS, s.q)!.length - 1).toBe(shortest(FIRST_WALLS));
    expect(Math.max(...s.q[START]!)).toBeCloseTo(0.9 ** (shortest(FIRST_WALLS)! - 1), 1);
    expect(bestAction(s.q, GOAL - 1)).toBe("right");
  });
  it("ends with values that satisfy the Bellman equation along the best path: 1 into the goal, then 0.9, 0.81", () => {
    const s = episodes(world, newAgent(), 300, rng(5)).at(-1)!;
    const path = plan(FIRST_WALLS, s.q)!;
    const steps = path.slice(0, -1).map((cell, i) => ({ value: Math.max(...s.q[cell]!), next: path[i + 1]! }));
    for (const { value, next } of steps) expect(value).toBeCloseTo((next === GOAL ? 1 : 0) + (next === GOAL ? 0 : 0.9 * Math.max(...s.q[next]!)), 2);
    expect(steps.map((x) => x.value).slice(-3).map((v) => v.toFixed(2))).toEqual(["0.81", "0.90", "1.00"]);
  });
  it("finds a new way when a wall blocks the old one", () => {
    const before = episodes(world, newAgent(), 100, rng(5)).at(-1)!;
    const walls = toggleWall(FIRST_WALLS, 13);
    const after = episodes({ ...world, walls }, before, 100, rng(6)).at(-1)!;
    expect(plan(walls, after.q)).not.toContain(13);
    expect(plan(walls, after.q)!.at(-1)).toBe(GOAL);
  });
  it("never puts a wall on the start or an end", () => {
    for (const c of [START, GOAL, PIT]) expect(toggleWall(FIRST_WALLS, c)).toBe(FIRST_WALLS);
  });
});
