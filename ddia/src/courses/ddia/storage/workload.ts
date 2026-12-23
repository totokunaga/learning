import { mulberry32 } from "../reliability/random";
import { emptyBTree, insert, lookup, spaceUsed as btreeSpace, type BTree } from "./btree";
import { emptyLsm, read, spaceUsed as lsmSpace, write, type Lsm } from "./lsm";

/** One engine's numbers after a workload. */
export type Measured = {
  /** Entries written to disk for each entry the application wrote. */
  readonly writeAmp: number;
  /**
   * Places a read checks, averaged over reads spread through the run: the memtable and each table for the LSM-tree,
   * including tables its Bloom filter rules out, and the pages on the path for the B-tree.
   */
  readonly checksPerRead: number;
  /** Space taken, divided by the space the live data needs. */
  readonly spaceAmp: number;
};

export type Workload = { readonly writes: number; readonly keys: number; readonly seed?: number };

/** Random writes over `keys` distinct keys. Fewer keys means more overwrites of the same key. */
export function keysFor(w: Workload): number[] {
  const rng = mulberry32(w.seed ?? 5);
  return Array.from({ length: w.writes }, () => 1 + Math.floor(rng() * w.keys));
}

/** One read after every few writes, of a random key written so far. */
const READ_EVERY = 4;
const readPicker = (w: Workload, keys: readonly number[]) => {
  const rng = mulberry32((w.seed ?? 5) + 1);
  return (i: number) => keys[Math.floor(rng() * (i + 1))]!;
};
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

export function runLsm(w: Workload): { lsm: Lsm; measured: Measured } {
  let lsm = emptyLsm();
  const keys = keysFor(w);
  const pick = readPicker(w, keys);
  const reads: number[] = [];
  for (const [i, k] of keys.entries()) {
    lsm = write(lsm, k, i);
    if (i % READ_EVERY === READ_EVERY - 1) reads.push(read(lsm, pick(i)).probes.length);
  }
  const space = lsmSpace(lsm);
  return {
    lsm,
    measured: {
      writeAmp: lsm.stats.diskWrites / lsm.stats.userWrites,
      checksPerRead: mean(reads),
      spaceAmp: space.stored / Math.max(1, space.live),
    },
  };
}

export function runBTree(w: Workload): { tree: BTree; measured: Measured } {
  let tree = emptyBTree();
  const keys = keysFor(w);
  const pick = readPicker(w, keys);
  const reads: number[] = [];
  for (const [i, k] of keys.entries()) {
    tree = insert(tree, k).tree;
    if (i % READ_EVERY === READ_EVERY - 1) reads.push(lookup(tree, pick(i)).pagesRead);
  }
  const space = btreeSpace(tree);
  return {
    tree,
    measured: {
      writeAmp: tree.stats.diskWrites / tree.stats.userWrites,
      checksPerRead: mean(reads),
      spaceAmp: space.stored / Math.max(1, space.live),
    },
  };
}
