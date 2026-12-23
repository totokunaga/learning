import { describe, expect, it } from "vitest";
import { fnv1a32, hash16 } from "./hash";
import { NODES, WORKLOADS, WRITES, hotNodes, loads, readNodes, spans, writesFor, type Choice, type WorkloadId } from "./placement";

const all = (choice: Choice) => {
  const writes = writesFor(choice);
  return { writes, loads: loads(writes, WRITES), read: readNodes(writes, WRITES, choice) };
};

describe("fnv1a32", () => {
  it("matches the published FNV-1a test vectors", () => {
    expect(fnv1a32("")).toBe(0x811c9dc5);
    expect(fnv1a32("a")).toBe(0xe40c292c);
    expect(fnv1a32("foobar")).toBe(0xbf9cf968);
  });
});

describe("placing 24 writes on 4 nodes", () => {
  it("splits evenly spread names evenly either way, but only key ranges keep m to r together", () => {
    const range = all({ scheme: "range", workload: "users", spread: false });
    expect(range.loads).toEqual([6, 6, 6, 6]);
    expect(range.read).toBe(1);
    const hash = all({ scheme: "hash", workload: "users", spread: false });
    expect(Math.max(...hash.loads)).toBeLessThanOrEqual(7);
    expect(hotNodes(hash.loads).some(Boolean)).toBe(false);
    expect(hash.read).toBe(NODES);
  });

  it("sends every timestamp key to today's partition under key ranges", () => {
    const { loads, read } = all({ scheme: "range", workload: "sensors", spread: false });
    expect(loads).toEqual([0, 0, 0, 24]);
    expect(hotNodes(loads)).toEqual([false, false, false, true]);
    expect(read).toBe(1);
  });

  it("spreads timestamp keys with a hash, or with the sensor name in front, at the cost of the time-range read", () => {
    for (const choice of [
      { scheme: "hash", workload: "sensors", spread: false },
      { scheme: "range", workload: "sensors", spread: true },
    ] as const) {
      const { loads, read } = all(choice);
      expect(Math.max(...loads)).toBeLessThanOrEqual(7);
      expect(read).toBeGreaterThan(1);
    }
  });

  it("keeps one hot key on one node even with a hash", () => {
    for (const scheme of ["range", "hash"] as const) {
      const { loads } = all({ scheme, workload: "celebrity", spread: false });
      expect(Math.max(...loads)).toBe(WRITES);
    }
  });

  it("splits the hot key with a two-digit prefix, so reading every comment asks every node", () => {
    for (const scheme of ["range", "hash"] as const) {
      const { loads, read } = all({ scheme, workload: "celebrity", spread: true });
      expect(Math.max(...loads)).toBeLessThanOrEqual(8);
      expect(read).toBe(NODES);
    }
  });

  it("counts only the writes sent so far", () => {
    const writes = writesFor({ scheme: "range", workload: "sensors", spread: false });
    expect(loads(writes, 0)).toEqual([0, 0, 0, 0]);
    expect(loads(writes, 5)).toEqual([0, 0, 0, 5]);
    expect(readNodes(writes, 0, { scheme: "range", workload: "sensors", spread: false })).toBe(0);
  });

  it("asks every node for a range read once keys are hashed, since hashing loses the order", () => {
    for (const workload of ["users", "sensors"] as const) {
      const choice = { scheme: "hash", workload, spread: false } as const;
      expect(readNodes(writesFor(choice), 1, choice)).toBe(NODES);
    }
    const celebrity = { scheme: "hash", workload: "celebrity", spread: false } as const;
    expect(readNodes(writesFor(celebrity), WRITES, celebrity)).toBe(1);
  });
});

describe("node labels", () => {
  const ids = Object.keys(WORKLOADS) as WorkloadId[];

  it("cover the whole hash space without gaps", () => {
    const labels = spans({ scheme: "hash", workload: "users", spread: false });
    const bounds = labels.map((l) => l.split("–").map((n) => Number(n.replaceAll(",", ""))));
    expect(bounds[0]![0]).toBe(0);
    expect(bounds.at(-1)![1]).toBe(65_535);
    for (let p = 1; p < bounds.length; p++) expect(bounds[p]![0]).toBe(bounds[p - 1]![1]! + 1);
  });

  it("name the hash range that holds each hashed key", () => {
    for (const workload of ids)
      for (const spread of [false, true]) {
        const choice = { scheme: "hash", workload, spread } as const;
        const labels = spans(choice);
        for (const w of writesFor(choice)) {
          const [lo, hi] = labels[w.node]!.split("–").map((n) => Number(n.replaceAll(",", "")));
          expect(w.hash).toBe(hash16(w.key));
          expect(w.hash).toBeGreaterThanOrEqual(lo!);
          expect(w.hash).toBeLessThanOrEqual(hi!);
        }
      }
  });

  it("show a key range that holds each key under key-range partitioning", () => {
    for (const workload of ids)
      for (const spread of [false, true]) {
        const choice = { scheme: "range", workload, spread } as const;
        const labels = spans(choice);
        for (const w of writesFor(choice)) {
          const first = labels[w.node]!.split("–")[0]!.replace("/…", "");
          expect(w.key >= first).toBe(true);
          const next = labels[w.node + 1]?.split("–")[0]!.replace("/…", "");
          if (next) expect(w.key < next).toBe(true);
        }
      }
  });
});
