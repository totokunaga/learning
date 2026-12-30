import { describe, expect, it } from "vitest";
import { measure } from "../scaling-laws/ladder";
import { flopsOfModel, LAWS, lossAt, MODELS, optimum } from "./chinchilla";
import { againstReport, daysOn, gpuHours, LLAMA_405B, trainingFlops } from "./cost";
import { bestOf, BUDGETS, flopsOf, rungsFor } from "./budgets";

const GOPHER = MODELS.find((m) => m.id === "gopher")!;
const CHINCHILLA = MODELS.find((m) => m.id === "chinchilla")!;

describe("splitting a budget with the published laws", () => {
  it("the optimum is the bottom of the IsoFLOP curve", () => {
    for (const l of Object.values(LAWS))
      for (const c of [1e20, 1e23, 1e26]) {
        const { n } = optimum(l, c);
        expect(lossAt(l, c, n)).toBeLessThan(lossAt(l, c, n * 1.1));
        expect(lossAt(l, c, n)).toBeLessThan(lossAt(l, c, n / 1.1));
      }
  });

  it("the 2024 refit puts Gopher's budget at about Chinchilla's size and 20 tokens per parameter", () => {
    const o = optimum(LAWS.besiroglu, flopsOfModel(GOPHER));
    expect(o.n).toBeGreaterThan(50e9);
    expect(o.n).toBeLessThan(90e9);
    expect(o.d / o.n).toBeGreaterThan(14);
    expect(o.d / o.n).toBeLessThan(30);
  });

  it("the published rounded constants ask for far more tokens per parameter than Chinchilla used", () => {
    const o = optimum(LAWS.hoffmann, flopsOfModel(GOPHER));
    expect(o.d / o.n).toBeGreaterThan(60);
    expect(o.n).toBeLessThan(40e9);
  });

  it("under both laws, Chinchilla beats Gopher at about the same compute", () => {
    expect(flopsOfModel(CHINCHILLA) / flopsOfModel(GOPHER)).toBeCloseTo(1.17, 1);
    for (const l of Object.values(LAWS)) expect(lossAt(l, flopsOfModel(GOPHER), CHINCHILLA.n)).toBeLessThan(lossAt(l, flopsOfModel(GOPHER), GOPHER.n));
  });
});

describe("the cost of a run", () => {
  it("6ND gives Llama 3 405B the 3.8e25 FLOPs its paper reports", () => {
    expect(trainingFlops(LLAMA_405B.n, LLAMA_405B.d) / 3.8e25).toBeCloseTo(1, 1);
  });

  it("at 40% MFU the estimate is within 25% below the reported GPU hours", () => {
    const h = gpuHours(trainingFlops(LLAMA_405B.n, LLAMA_405B.d), LLAMA_405B.mfu);
    expect(h / LLAMA_405B.reportedGpuHours).toBeGreaterThan(0.75);
    expect(h / LLAMA_405B.reportedGpuHours).toBeLessThan(1);
  });

  it("compares the estimate with Meta's report by the MFU it assumes", () => {
    const at = (mfu: number) => againstReport(gpuHours(trainingFlops(LLAMA_405B.n, LLAMA_405B.d), mfu), mfu);
    expect([0.2, 0.34].map(at)).toEqual(["over", "over"]);
    expect([0.35, 0.38, 0.4, 0.43].map(at)).toEqual(["under", "under", "under", "under"]);
    expect([0.44, 0.6].map(at)).toEqual(["fastMfu", "fastMfu"]);
  });

  it("a 70B model on 1.4T tokens takes about 17 days on 1,024 GPUs at 40%", () => {
    expect(daysOn(trainingFlops(70e9, 1.4e12), 0.4, 1024)).toBeCloseTo(16.8, 0);
  });
});

describe("the toy IsoFLOP runs", () => {
  const losses = BUDGETS.map((b) => rungsFor(b).map((r) => measure({ x: r.n, config: r.config })));

  it("every rung of a budget costs about the same FLOPs", () => {
    for (const b of BUDGETS.slice(1)) for (const r of rungsFor(b)) expect(6 * r.n * r.d / flopsOf(b)).toBeGreaterThan(0.9);
  });

  it("each budget has its best size in the middle, not at either end", () => {
    for (const ls of losses) {
      const b = bestOf(ls);
      expect(b).toBeGreaterThan(0);
      expect(b).toBeLessThan(ls.length - 1);
    }
  });

  it("a larger budget moves the best model to a larger size and lowers its loss", () => {
    const best = losses.map(bestOf);
    expect(best[2]!).toBeGreaterThan(best[0]!);
    expect(Math.min(...losses[2]!)).toBeLessThan(Math.min(...losses[0]!));
  });
});
