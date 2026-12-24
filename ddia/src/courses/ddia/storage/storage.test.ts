import { describe, expect, it } from "vitest";
import { PAGE_KEYS, depth, emptyBTree, insert, levels, lookup, startBTree } from "./btree";
import { L0_LIMIT, MEMTABLE_LIMIT, START_WRITES, emptyLsm, read, spaceUsed, startLsm, write } from "./lsm";
import { keysFor, runBTree, runLsm } from "./workload";

describe("LSM-tree", () => {
  it("starts with two level-0 tables and a memtable that holds a tombstone", () => {
    const lsm = startLsm();
    expect(lsm.stats.userWrites).toBe(START_WRITES.length);
    expect(lsm.l0).toHaveLength(2);
    expect(lsm.l1).toBeNull();
    expect(lsm.memtable.map((v) => [v.key, v.value])).toEqual([[3, 57], [9, null]]);
    expect(read(lsm, 7)).toMatchObject({ value: 72, tablesRead: 1 });
    expect(read(lsm, 9).value).toBeNull();
  });

  it("flushes a full memtable into a sorted level-0 table", () => {
    let lsm = emptyLsm();
    for (const k of [9, 3, 7, 1]) lsm = write(lsm, k, k * 10);
    expect(lsm.memtable).toHaveLength(0);
    expect(lsm.l0).toHaveLength(1);
    expect(lsm.l0[0]!.entries.map((v) => v.key)).toEqual([1, 3, 7, 9]);
  });

  it("reads the newest value and finds it in the newest place first", () => {
    let lsm = emptyLsm();
    for (let i = 0; i < MEMTABLE_LIMIT; i++) lsm = write(lsm, 5, i);
    for (const k of [1, 2, 3, 4]) lsm = write(lsm, k, 0);
    lsm = write(lsm, 5, 99);
    expect(read(lsm, 5)).toMatchObject({ value: 99, tablesRead: 0 });
    expect(read(lsm, 1).value).toBe(0);
  });

  it("compacts level 0 into level 1, keeping one version per key and dropping deletes", () => {
    let lsm = emptyLsm();
    const writes = MEMTABLE_LIMIT * (L0_LIMIT + 1);
    for (let i = 0; i < writes - 1; i++) lsm = write(lsm, (i % 6) + 1, i);
    lsm = write(lsm, 6, null);
    expect(lsm.stats.compactions).toBe(1);
    expect(lsm.l0).toHaveLength(0);
    const keys = lsm.l1!.entries.map((v) => v.key);
    expect(keys).toEqual([1, 2, 3, 4, 5]);
    expect(read(lsm, 6).value).toBeNull();
    expect(spaceUsed(lsm)).toEqual({ stored: 5, live: 5 });
  });
});

describe("B-tree", () => {
  it("starts with a root page one key short of full, so the second insert splits it", () => {
    let tree = startBTree();
    expect([...tree.pages.values()].map((p) => p.keys)).toEqual([[31, 64]]);
    expect(tree.stats.pageWrites).toBe(0);
    tree = insert(tree, 50).tree;
    expect(depth(tree)).toBe(1);
    const r = insert(tree, 80);
    expect(r.split).toBe(true);
    expect(depth(r.tree)).toBe(2);
  });

  it("splits a full page and moves the middle key up", () => {
    let tree = emptyBTree();
    for (const k of [10, 20, 30]) tree = insert(tree, k).tree;
    expect(depth(tree)).toBe(1);
    const r = insert(tree, 40);
    expect(r.split).toBe(true);
    expect(depth(r.tree)).toBe(2);
    expect(levels(r.tree).map((row) => row.map((p) => p.keys))).toEqual([[[30]], [[10, 20], [40]]]);
  });

  it("keeps every key findable and the tree balanced", () => {
    let tree = emptyBTree();
    const keys = Array.from({ length: 40 }, (_, i) => ((i * 17) % 40) + 1);
    for (const k of keys) tree = insert(tree, k).tree;
    for (const k of keys) expect(lookup(tree, k).found).toBe(true);
    expect(lookup(tree, 99).found).toBe(false);
    const leafDepths = new Set(keys.map((k) => lookup(tree, k).path.length));
    expect(Math.max(...leafDepths)).toBe(depth(tree));
    for (const p of tree.pages.values()) expect(p.keys.length).toBeLessThanOrEqual(PAGE_KEYS);
  });

  it("rewrites the page in place when a key is updated", () => {
    let tree = emptyBTree();
    for (const k of [1, 2]) tree = insert(tree, k).tree;
    const r = insert(tree, 2);
    expect(r.written).toHaveLength(1);
    expect(r.tree.pages.size).toBe(tree.pages.size);
  });
});

describe("the same workload on both engines", () => {
  it("is repeatable", () => {
    expect(keysFor({ writes: 50, keys: 10 })).toEqual(keysFor({ writes: 50, keys: 10 }));
  });

  it("amplifies writes in both, and which is worse depends on the workload", () => {
    const few = { writes: 2000, keys: 16 };
    const many = { writes: 2000, keys: 200 };
    for (const w of [few, many]) {
      expect(runLsm(w).measured.writeAmp).toBeGreaterThan(1);
      expect(runBTree(w).measured.writeAmp).toBeGreaterThan(1);
    }
    expect(runBTree(few).measured.writeAmp).toBeGreaterThan(runLsm(few).measured.writeAmp);
    expect(runLsm(many).measured.writeAmp).toBeGreaterThan(runBTree(many).measured.writeAmp);
  });

  it("leaves space unused in half-empty B-tree pages", () => {
    expect(runBTree({ writes: 400, keys: 40 }).measured.spaceAmp).toBeGreaterThan(1.2);
  });
});
