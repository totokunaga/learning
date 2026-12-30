import { describe, expect, it } from "vitest";
import { ASSUMED, timeline } from "./overlap";
import { gradients, ringAllReduce, ringTime, sentPerGpu } from "./ring";

const sums = (data: number[][]) => data[0]!.map((_, c) => data.reduce((s, r) => s + r[c]!, 0));

describe("ring all-reduce", () => {
  for (const n of [3, 4, 5]) {
    it(`gives all ${n} GPUs the full sum in ${2 * (n - 1)} steps`, () => {
      const data = gradients(n);
      const frames = ringAllReduce(data);
      expect(frames).toHaveLength(2 * (n - 1) + 1);
      for (const row of frames.at(-1)!.values) expect(row).toEqual(sums(data));
      for (const row of frames.at(-1)!.counts) expect(row).toEqual(Array(n).fill(n));
    });
  }

  it("leaves each GPU with one finished chunk after reduce-scatter", () => {
    const n = 4;
    const frames = ringAllReduce(gradients(n));
    const mid = frames[n - 1]!;
    expect(mid.phase).toBe("reduce-scatter");
    for (const row of mid.counts) expect(row.filter((c) => c === n)).toHaveLength(1);
    mid.counts.forEach((row, g) => expect(row[(g + 1) % n]).toBe(n));
  });

  it("has every GPU send one chunk to its neighbor in every step", () => {
    for (const f of ringAllReduce(gradients(5)).slice(1)) {
      expect(f.sends).toHaveLength(5);
      for (const s of f.sends) expect(s.to).toBe((s.from + 1) % 5);
    }
  });

  it("sends 2(N − 1)/N of the array per GPU, close to twice the array however many GPUs there are", () => {
    expect(sentPerGpu(1, 4).ring).toBeCloseTo(1.5);
    expect(sentPerGpu(1, 1024).ring).toBeLessThan(2);
    expect(sentPerGpu(1, 1024).direct).toBe(1023);
  });

  it("matches the nccl-tests bus bandwidth formula when latency is zero", () => {
    const t = ringTime(1e9, 8, 50e9, 0);
    expect(t).toBeCloseTo((1e9 / 50e9) * ((2 * 7) / 8));
  });
});

describe("overlapping the all-reduce with the backward pass", () => {
  it("hides all communication with 25 MB buckets except that of the last layer", () => {
    const t = timeline(ASSUMED);
    expect(t.buckets).toBe(96);
    expect(t.comm).toBeLessThan(t.backward);
    expect(t.step - t.backward).toBeLessThan(0.01);
  });

  it("adds the whole all-reduce to the step without overlap", () => {
    const t = timeline({ ...ASSUMED, overlap: false, bucketBytes: Infinity });
    expect(t.buckets).toBe(1);
    expect(t.step).toBeCloseTo(t.backward + t.comm);
  });

  it("pays for latency with tiny buckets, so the middle sizes do best", () => {
    const step = (mb: number) => timeline({ ...ASSUMED, bucketBytes: mb * 1e6 }).step;
    expect(step(6.25)).toBeGreaterThan(step(25));
    expect(step(2400)).toBeGreaterThan(step(25));
  });

  it("cannot hide an all-reduce that takes longer than the backward pass", () => {
    const t = timeline({ ...ASSUMED, bandwidth: 5e9 });
    expect(t.comm).toBeGreaterThan(t.backward);
    expect(t.step).toBeGreaterThan(t.backward * 1.5);
  });
});
