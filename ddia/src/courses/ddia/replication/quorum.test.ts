import { describe, expect, it } from "vitest";
import { N, create, read, setR, setW, toggle, write, type Quorum } from "./quorum";

const subsets = (n: number) => Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => ((m >> i) & 1) === 1));

/** Writes once, takes some replicas down and brings back others, then reads. */
function scenario(w: number, r: number, downDuringWrite: boolean[], seed: number): Quorum {
  let q: Quorum = { ...create(w, r), seed };
  downDuringWrite.forEach((d, i) => d && (q = toggle(q, i)));
  q = write(q);
  downDuringWrite.forEach((d, i) => d && (q = toggle(q, i)));
  return read(q);
}

describe("quorum reads and writes", () => {
  it("with w + r > n, every successful read returns the newest version", () => {
    for (const [w, r] of [[3, 3], [4, 2], [5, 1], [2, 4]] as const)
      for (const down of subsets(N))
        for (let seed = 1; seed < 20; seed++) {
          const q = scenario(w, r, down, seed);
          if (q.last?.kind === "read" && q.last.ok) expect(q.last.fresh, `w=${w} r=${r} seed=${seed}`).toBe(true);
        }
  });

  it("with w + r ≤ n, some reads return a stale version", () => {
    let stale = 0;
    for (let seed = 1; seed < 50; seed++) {
      const q = scenario(2, 2, Array(N).fill(false), seed);
      if (q.last?.kind === "read" && !q.last.fresh) stale++;
    }
    expect(stale).toBeGreaterThan(0);
  });

  it("a write fails when fewer than w replicas are up, and stores nothing", () => {
    let q = create(3, 3);
    q = toggle(toggle(toggle(q, 0), 1), 2);
    q = write(q);
    expect(q.last).toMatchObject({ kind: "write", ok: false, stored: [] });
    expect(q.versions).toEqual([1, 1, 1, 1, 1]);
    expect(q.latest).toBe(1);
  });

  it("n = 5 with w = r = 3 keeps working with 2 replicas down", () => {
    let q = toggle(toggle(create(3, 3), 3), 4);
    q = write(q);
    expect(q.last).toMatchObject({ kind: "write", ok: true });
    q = read(q);
    expect(q.last).toMatchObject({ kind: "read", ok: true, fresh: true, value: 2 });
  });

  it("read repair writes the newest version back to the stale replicas it asked", () => {
    let q = setR(setW(create(), 1), 5);
    q = write(q);
    expect(q.versions.filter((v) => v === 2)).toHaveLength(1);
    q = read(q);
    expect(q.last).toMatchObject({ kind: "read", fresh: true, value: 2 });
    expect(q.last?.kind === "read" && q.last.repaired).toHaveLength(4);
    expect(q.versions).toEqual([2, 2, 2, 2, 2]);
  });

  it("gives each operation a new id, even after the settings change", () => {
    let q = write(create());
    const first = q.last!.id;
    q = read(setW(q, 2));
    expect(q.last!.id).toBeGreaterThan(first);
  });
});
