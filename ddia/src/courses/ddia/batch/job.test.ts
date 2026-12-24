import { describe, expect, it } from "vitest";
import { INPUT, KEYS, MAX_REDUCERS, carryTick, nextStop, outputsAt, phaseAt, placeOf, planJob, reducerOf, reducerState, toyHash, type Dataset } from "./job";

const datasets: Dataset[] = ["even", "skewed"];
const counts = (d: Dataset) => {
  const c = new Map<string, number>();
  for (const k of INPUT[d].flat()) c.set(k, (c.get(k) ?? 0) + 1);
  return c;
};

describe("the toy hash", () => {
  it("adds up character codes, so a student can check it by hand", () => {
    expect(toyHash("/home")).toBe(47 + 104 + 111 + 109 + 101);
    expect(reducerOf("/home", 3)).toBe(472 % 3);
  });

  it("spreads the six pages evenly over 2 and 3 reducers", () => {
    for (const r of [2, 3]) {
      const per = Array.from({ length: r }, (_, i) => KEYS.filter((k) => reducerOf(k, r) === i).length);
      expect(per.every((n) => n === 6 / r)).toBe(true);
    }
  });
});

describe("a MapReduce job", () => {
  it("counts every page exactly, for any number of reducers", () => {
    for (const d of datasets)
      for (let r = 1; r <= MAX_REDUCERS; r++) {
        const job = planJob(INPUT[d], r);
        const out = new Map(job.outputs.map((o) => [o.key, o.count]));
        expect(out).toEqual(counts(d));
        expect(job.outputs.length).toBe(KEYS.length);
      }
  });

  it("sends every pair with the same page to the same reducer", () => {
    const job = planJob(INPUT.even, 3);
    for (const k of KEYS) expect(new Set(job.tokens.filter((t) => t.key === k).map((t) => t.reducer)).size).toBe(1);
  });

  it("hands each reducer its pairs sorted by page", () => {
    const job = planJob(INPUT.skewed, 2);
    for (let r = 0; r < 2; r++) {
      const keys = job.tokens.filter((t) => t.reducer === r).sort((a, b) => a.pileSlot - b.pileSlot).map((t) => t.key);
      expect(keys).toEqual([...keys].sort());
    }
  });

  it("finishes when its slowest reducer finishes", () => {
    for (const d of datasets) {
      const job = planJob(INPUT[d], 3);
      expect(job.end).toBe(job.shuffleEnd + Math.max(...job.load));
      expect(Math.max(...job.reducerEnd)).toBe(job.end);
    }
  });

  it("takes longer on skewed input, and a fourth reducer does not help", () => {
    const even = planJob(INPUT.even, 3);
    const skew3 = planJob(INPUT.skewed, 3);
    const skew4 = planJob(INPUT.skewed, 4);
    expect(even.end).toBe(18);
    expect(skew3.end).toBe(26);
    expect(skew4.end).toBe(skew3.end);
    expect(Math.max(...skew3.load)).toBe(14 + 2);
  });

  it("moves each pair forward through input, bin, belt, pile and reduced, never back", () => {
    const order = ["input", "bin", "belt", "pile", "reduced"];
    const job = planJob(INPUT.skewed, 3);
    for (const t of job.tokens) {
      const seen = Array.from({ length: job.end + 1 }, (_, tick) => order.indexOf(placeOf(job, t, tick).kind));
      expect(seen).toEqual([...seen].sort((a, b) => a - b));
      expect(seen[0]).toBe(0);
      expect(seen.at(-1)).toBe(4);
    }
  });

  it("writes an output line only once its last value is added", () => {
    const job = planJob(INPUT.even, 3);
    expect(outputsAt(job, job.shuffleEnd)).toEqual([]);
    expect(outputsAt(job, job.end)).toHaveLength(KEYS.length);
  });

  it("reports reducer states that match the clock", () => {
    const job = planJob(INPUT.skewed, 3);
    const hot = reducerOf("/viral", 3);
    expect(reducerState(job, hot, job.mapEnd).kind).toBe("waiting");
    expect(reducerState(job, hot, job.shuffleEnd + 5)).toEqual({ kind: "working", left: 16 - 5 });
    expect(reducerState(job, hot, job.end)).toEqual({ kind: "done", at: job.end });
  });

  it("steps through the phases in order", () => {
    const job = planJob(INPUT.even, 3);
    const phases = [0, nextStop(job, 0), nextStop(job, job.mapEnd), nextStop(job, job.shuffleEnd)].map((t) => phaseAt(job, t));
    expect(phases).toEqual(["ready", "map", "shuffle", "done"]);
  });

  it("keeps a finished job finished when the student changes the reducers", () => {
    const a = planJob(INPUT.skewed, 3);
    const b = planJob(INPUT.skewed, 2);
    expect(carryTick(a, b, a.end)).toBe(b.end);
    expect(carryTick(a, b, 4)).toBe(4);
  });
});
