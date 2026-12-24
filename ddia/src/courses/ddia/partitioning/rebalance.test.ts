import { describe, expect, it } from "vitest";
import { KEYS, KEYS_PER_PARTITION, PARTITIONS, addNode, initial, keysPerNode, moved, placement, resize } from "./rebalance";

const spread = (xs: readonly number[]) => Math.max(...xs) - Math.min(...xs);

describe("the 60 keys", () => {
  it("are distinct, with 5 in each of the 12 partitions", () => {
    expect(new Set(KEYS.map((k) => k.name)).size).toBe(PARTITIONS * KEYS_PER_PARTITION);
    for (let p = 0; p < PARTITIONS; p++) expect(KEYS.filter((k) => k.partition === p)).toHaveLength(KEYS_PER_PARTITION);
  });
});

describe("hash mod N", () => {
  it("moves most keys when a fifth node joins", () => {
    const before = initial("modN", 4);
    expect(moved(before, resize(before, 5)) / KEYS.length).toBeGreaterThan(0.7);
  });
});

describe("a fixed number of partitions", () => {
  it("moves whole partitions only, and few of them, when a fifth node joins", () => {
    const before = initial("fixed", 4);
    const after = resize(before, 5);
    const a = placement(before);
    const b = placement(after);
    for (let p = 0; p < PARTITIONS; p++) {
      const keys = KEYS.flatMap((k, i) => (k.partition === p ? [i] : []));
      const movedHere = keys.filter((i) => a[i] !== b[i]).length;
      expect([0, KEYS_PER_PARTITION]).toContain(movedHere);
    }
    expect(moved(before, after)).toBe(10);
  });

  it("keeps every node within one partition of the others as nodes come and go", () => {
    let c = initial("fixed", 3);
    for (const n of [4, 5, 6, 5, 4, 3, 6]) {
      c = resize(c, n);
      expect(spread(keysPerNode(c))).toBeLessThanOrEqual(KEYS_PER_PARTITION);
      expect(keysPerNode(c).every((k) => k > 0)).toBe(true);
    }
  });

  it("moves 1 in 11 partitions when 1,000 partitions on 10 nodes gain an 11th node", () => {
    const owner = Array.from({ length: 1000 }, (_, p) => p % 10);
    const next = addNode(owner, 10);
    expect(next.filter((n, p) => n !== owner[p]).length).toBe(90);
    const perNode = Array.from({ length: 11 }, (_, n) => next.filter((o) => o === n).length);
    expect(spread(perNode)).toBeLessThanOrEqual(1);
  });

  it("puts a leaving node's partitions on the others", () => {
    const after = resize(initial("fixed", 4), 3);
    expect(placement(after).every((n) => n < 3)).toBe(true);
    expect(keysPerNode(after)).toEqual([20, 20, 20]);
  });
});
