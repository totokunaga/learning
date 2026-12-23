/**
 * A tiny MapReduce job that counts page visits (DDIA pp. 399-402).
 * Three machines each hold one input block of 8 log records. Each mapper emits one (page, 1) pair per record
 * and files it under reducer `toyHash(page) mod R`. The shuffle copies every pair to its reducer, which sorts
 * them by page and adds them up. Time runs in ticks: a mapper reads one record per tick, the shuffle takes
 * `SHUFFLE_TICKS`, and a reducer adds one value per tick.
 */
export const KEYS = ["/blog", "/home", "/news", "/shop", "/team", "/viral"] as const;
export type Key = (typeof KEYS)[number];

export type Dataset = "even" | "skewed";
export const MAPPERS = 3;
export const BLOCK_SIZE = 8;
export const MAX_REDUCERS = 4;
export const SHUFFLE_TICKS = 2;

/** One input block per machine. "even" has every page 4 times; "skewed" has one viral page 14 times. */
export const INPUT: Record<Dataset, readonly (readonly Key[])[]> = {
  even: [
    ["/home", "/news", "/shop", "/blog", "/team", "/viral", "/home", "/news"],
    ["/shop", "/blog", "/team", "/viral", "/home", "/news", "/shop", "/blog"],
    ["/team", "/viral", "/home", "/news", "/shop", "/blog", "/team", "/viral"],
  ],
  skewed: [
    ["/viral", "/home", "/viral", "/news", "/viral", "/viral", "/shop", "/viral"],
    ["/viral", "/blog", "/viral", "/viral", "/team", "/viral", "/home", "/viral"],
    ["/news", "/viral", "/shop", "/viral", "/blog", "/viral", "/team", "/viral"],
  ],
};

/** A toy hash that a student can check by hand: add up the character codes. Real systems use stronger hashes. */
export const toyHash = (key: string) => [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0);
export const reducerOf = (key: string, reducers: number) => toyHash(key) % reducers;

/** One (page, 1) pair, from the record it came from to the reducer that adds it up. */
export type Token = {
  readonly id: number;
  readonly key: Key;
  readonly mapper: number;
  /** Position of its record in the input block, which is also the order the mapper reads it. */
  readonly slot: number;
  readonly reducer: number;
  /** Position among the pairs that one mapper files for one reducer. */
  readonly binSlot: number;
  readonly binSize: number;
  /** Position in the reducer's input after the merge. Slot 0 is added first. */
  readonly pileSlot: number;
  readonly mappedAt: number;
  readonly reducedAt: number;
};

/** One line of a reducer's output file, such as `/home 4`. */
export type Output = { readonly reducer: number; readonly key: Key; readonly count: number; readonly doneAt: number };

export type Job = {
  readonly reducers: number;
  readonly tokens: readonly Token[];
  readonly mapEnd: number;
  readonly shuffleEnd: number;
  /** How many values each reducer gets. */
  readonly load: readonly number[];
  readonly reducerEnd: readonly number[];
  readonly end: number;
  readonly outputs: readonly Output[];
};

export function planJob(blocks: readonly (readonly Key[])[], reducers: number): Job {
  const mapEnd = Math.max(...blocks.map((b) => b.length));
  const shuffleEnd = mapEnd + SHUFFLE_TICKS;
  const base = blocks.flatMap((block, mapper) =>
    block.map((key, slot) => ({ key, mapper, slot, reducer: reducerOf(key, reducers), mappedAt: slot + 1 })),
  );

  const binIndex = new Map<string, number>();
  const binSlots = base.map((t) => {
    const bin = `${t.mapper}:${t.reducer}`;
    const i = binIndex.get(bin) ?? 0;
    binIndex.set(bin, i + 1);
    return i;
  });

  // The merge on each reducer orders pairs by key. Pairs with the same key keep mapper and record order.
  const pile = new Map<number, number>();
  const load = Array.from({ length: reducers }, () => 0);
  const order = base.map((_, i) => i).sort((a, b) => cmp(base[a]!, base[b]!));
  for (const i of order) {
    const r = base[i]!.reducer;
    pile.set(i, load[r]!);
    load[r]!++;
  }

  const tokens: Token[] = base.map((t, i) => ({
    id: i,
    ...t,
    binSlot: binSlots[i]!,
    binSize: binIndex.get(`${t.mapper}:${t.reducer}`)!,
    pileSlot: pile.get(i)!,
    reducedAt: shuffleEnd + pile.get(i)! + 1,
  }));

  const reducerEnd = load.map((n) => shuffleEnd + n);
  const outputs: Output[] = [];
  for (const t of [...tokens].sort((a, b) => a.reducer - b.reducer || a.pileSlot - b.pileSlot)) {
    const last = outputs.at(-1);
    if (last && last.reducer === t.reducer && last.key === t.key)
      outputs[outputs.length - 1] = { ...last, count: last.count + 1, doneAt: t.reducedAt };
    else outputs.push({ reducer: t.reducer, key: t.key, count: 1, doneAt: t.reducedAt });
  }

  return { reducers, tokens, mapEnd, shuffleEnd, load, reducerEnd, end: Math.max(...reducerEnd), outputs };
}

const cmp = (a: { key: string; mapper: number; slot: number }, b: typeof a) =>
  a.key < b.key ? -1 : a.key > b.key ? 1 : a.mapper - b.mapper || a.slot - b.slot;

/** Where a pair is at tick `t`. The scene turns each place into a position. */
export type Place =
  | { readonly kind: "input"; readonly mapper: number; readonly slot: number }
  | { readonly kind: "bin"; readonly mapper: number; readonly reducer: number; readonly slot: number }
  | { readonly kind: "belt"; readonly mapper: number; readonly reducer: number; readonly slot: number; readonly of: number }
  | { readonly kind: "pile"; readonly reducer: number; readonly slot: number; readonly of: number }
  | { readonly kind: "reduced"; readonly reducer: number };

export function placeOf(job: Job, t: Token, tick: number): Place {
  if (tick < t.mappedAt) return { kind: "input", mapper: t.mapper, slot: t.slot };
  if (tick <= job.mapEnd) return { kind: "bin", mapper: t.mapper, reducer: t.reducer, slot: t.binSlot };
  if (tick < job.shuffleEnd) return { kind: "belt", mapper: t.mapper, reducer: t.reducer, slot: t.binSlot, of: t.binSize };
  if (tick < t.reducedAt) return { kind: "pile", reducer: t.reducer, slot: t.pileSlot, of: job.load[t.reducer]! };
  return { kind: "reduced", reducer: t.reducer };
}

export type Phase = "ready" | "map" | "shuffle" | "reduce" | "done";

/** The phase that tick `tick` belongs to. Ticks 1 to `mapEnd` are map ticks, then shuffle ticks, then reduce ticks. */
export function phaseAt(job: Job, tick: number): Phase {
  if (tick <= 0) return "ready";
  if (tick <= job.mapEnd) return "map";
  if (tick <= job.shuffleEnd) return "shuffle";
  return tick >= job.end ? "done" : "reduce";
}

/** The ticks where one phase ends and the next can start: before map, after map, after shuffle, after reduce. */
export const stops = (job: Job): readonly number[] => [0, job.mapEnd, job.shuffleEnd, job.end];

/** The first stop after `tick`, or the end. */
export const nextStop = (job: Job, tick: number) => stops(job).find((s) => s > tick) ?? job.end;

/** Moves a tick from one job to another with different reducers, keeping a finished job finished. */
export const carryTick = (from: Job, to: Job, tick: number) => (tick >= from.end ? to.end : Math.min(tick, to.end));

export type ReducerState =
  | { readonly kind: "waiting" }
  | { readonly kind: "working"; readonly left: number }
  | { readonly kind: "done"; readonly at: number };

export function reducerState(job: Job, r: number, tick: number): ReducerState {
  if (tick < job.shuffleEnd) return { kind: "waiting" };
  const end = job.reducerEnd[r]!;
  return tick >= end ? { kind: "done", at: end } : { kind: "working", left: end - tick };
}

/** Output lines written so far. */
export const outputsAt = (job: Job, tick: number) => job.outputs.filter((o) => o.doneAt <= tick);
