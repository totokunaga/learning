import { range } from "../../../lib/math";

export const ACTIONS = ["up", "right", "down", "left"] as const;
export type Action = (typeof ACTIONS)[number];
const MOVE: Readonly<Record<Action, readonly [number, number]>> = { up: [-1, 0], right: [0, 1], down: [1, 0], left: [0, -1] };

export const [ROWS, COLS] = [4, 6];
export const START = 18;
export const GOAL = 5;
export const PIT = 11;
export const FIRST_WALLS: ReadonlySet<number> = new Set([8, 14, 16]);

export type World = { walls: ReadonlySet<number>; gamma: number; epsilon: number };
const RATE = 0.5;

/** `q[cell][action]`: how much reward to expect from this action here, followed by the best known actions. */
export type Table = readonly (readonly number[])[];
/** One Q-learning update. `gamma` is the discount it used, which a later slider change does not alter. */
export type Update = { from: number; action: Action; to: number; reward: number; next: number; gamma: number; before: number; after: number; explored: boolean };
export type Agent = {
  q: Table;
  at: number;
  /** Finished episodes. */
  episodes: number;
  /** Moves in the running episode. */
  moves: number;
  /** Moves in the last finished episode. */
  lastLength: number | null;
  last: Update | null;
};

export const newAgent = (): Agent => ({ q: range(ROWS * COLS).map(() => [0, 0, 0, 0]), at: START, episodes: 0, moves: 0, lastLength: null, last: null });

/** Moving into a wall or off the edge leaves the agent where it is. */
export function land(walls: ReadonlySet<number>, from: number, action: Action): number {
  const [r, c] = [Math.floor(from / COLS) + MOVE[action][0], (from % COLS) + MOVE[action][1]];
  const to = r * COLS + c;
  return r < 0 || r >= ROWS || c < 0 || c >= COLS || walls.has(to) ? from : to;
}
const rewardAt = (cell: number) => (cell === GOAL ? 1 : cell === PIT ? -1 : 0);
export const isEnd = (cell: number) => cell === GOAL || cell === PIT;

/** One move and one Q-learning update. After an episode ends, the next move starts again from the start cell. */
export function step(world: World, s: Agent, rand: () => number): Agent {
  const values = s.q[s.at]!;
  const explored = rand() < world.epsilon;
  const top = range(4).filter((a) => values[a] === Math.max(...values));
  const a = explored ? Math.floor(rand() * 4) : top[Math.floor(rand() * top.length)]!;
  const action = ACTIONS[a]!;
  const to = land(world.walls, s.at, action);
  const reward = rewardAt(to);
  const next = isEnd(to) ? 0 : Math.max(...s.q[to]!);
  const before = values[a]!;
  const after = before + RATE * (reward + world.gamma * next - before);
  const ended = isEnd(to);
  return {
    q: s.q.map((row, i) => (i === s.at ? row.map((v, k) => (k === a ? after : v)) : row)),
    at: ended ? START : to,
    episodes: s.episodes + (ended ? 1 : 0),
    moves: ended ? 0 : s.moves + 1,
    lastLength: ended ? s.moves + 1 : s.lastLength,
    last: { from: s.at, action, to, reward, next, gamma: world.gamma, before, after, explored },
  };
}

/** Every state from here to the end of the running episode. Gives up after `limit` moves. */
export function episode(world: World, s: Agent, rand: () => number, limit = 5000): Agent[] {
  const out: Agent[] = [];
  const until = s.episodes + 1;
  while (s.episodes < until && out.length < limit) out.push((s = step(world, s, rand)));
  return out;
}
/** The state after each of the next `n` episodes. */
export function episodes(world: World, s: Agent, n: number, rand: () => number): Agent[] {
  return range(n).map(() => (s = episode(world, s, rand).at(-1)!));
}

export function toggleWall(walls: ReadonlySet<number>, cell: number): ReadonlySet<number> {
  if (cell === START || isEnd(cell)) return walls;
  const next = new Set(walls);
  if (!next.delete(cell)) next.add(cell);
  return next;
}

/** The best action in a cell, or null while the agent does not know a good one. */
export function bestAction(q: Table, cell: number): Action | null {
  const v = q[cell]!;
  const top = Math.max(...v);
  return top <= 0 && v.filter((x) => x === top).length > 1 ? null : ACTIONS[v.indexOf(top)]!;
}

/** Follows the best actions from the start. Null when they do not lead to the goal. */
export function plan(walls: ReadonlySet<number>, q: Table): number[] | null {
  const path = [START];
  while (path.at(-1) !== GOAL) {
    const action = bestAction(q, path.at(-1)!);
    const to = action && land(walls, path.at(-1)!, action);
    if (to === null || to === PIT || path.includes(to)) return null;
    path.push(to);
  }
  return path;
}

/** Moves in the shortest walk from the start to the goal, or null when walls block every way. */
export function shortest(walls: ReadonlySet<number>): number | null {
  let edge = [START];
  const seen = new Set(edge);
  for (let n = 0; edge.length; n++) {
    if (edge.includes(GOAL)) return n;
    edge = edge.flatMap((c) => ACTIONS.map((a) => land(walls, c, a))).filter((c) => c !== PIT && !seen.has(c) && seen.add(c));
  }
  return null;
}
