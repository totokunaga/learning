import { describe, expect, it } from "vitest";
import { rng } from "../../../lib/math";
import { MODELS, cachedTokens, kvPerToken, serve, withoutGqa } from "./kvcache";
import { DRAFTS, TARGET, VOCAB, acceptance, expectedTokens, leftover, runMany, step } from "./speculative";

describe("KV cache", () => {
  it("matches vLLM's 800 KB per token for OPT-13B, and 1.6 GB for 2,048 tokens", () => {
    expect(kvPerToken(MODELS["opt-13b"])).toBe(819_200);
    expect(kvPerToken(MODELS["opt-13b"]) * 2048).toBeCloseTo(1.68e9, -7);
  });

  it("is 8 times smaller for Llama 3 70B with 8 KV heads than with 64", () => {
    const m = MODELS["llama3-70b"];
    expect(kvPerToken(withoutGqa(m)) / kvPerToken(m)).toBe(8);
    expect(kvPerToken(m)).toBe(327_680);
  });

  it("bounds one Llama 3 8B request on an H100 near 200 tokens per second", () => {
    const load = serve(MODELS["llama3-8b"], { context: 1, batch: 1, memory: 80e9, bandwidth: 3.35e12 });
    expect(load.tokensPerSecond).toBeGreaterThan(200);
    expect(load.tokensPerSecond).toBeLessThan(215);
  });

  it("gets more tokens per second from a batch, because the weights are read once for all of them", () => {
    const at = (batch: number) => serve(MODELS["llama3-8b"], { context: 4096, batch, memory: 80e9, bandwidth: 3.35e12 });
    expect(at(32).tokensPerSecond).toBeGreaterThan(10 * at(1).tokensPerSecond);
    expect(at(32).stepSeconds).toBeGreaterThan(at(1).stepSeconds);
  });

  it("stops Mistral 7B's cache at its 4,096-token window, 8 times smaller than a full cache at 32,768 tokens", () => {
    const m = MODELS["mistral-7b"];
    const cache = (context: number) => serve(m, { context, batch: 1, memory: 80e9, bandwidth: 3.35e12 }).cache;
    expect(cache(2048)).toBe(kvPerToken(m) * 2048);
    expect(cache(4096)).toBe(kvPerToken(m) * 4096);
    expect(cache(32768)).toBe(cache(4096));
    expect((kvPerToken(m) * 32768) / cache(32768)).toBe(8);
    expect(cachedTokens(MODELS["llama3-8b"], 32768)).toBe(32768);
  });

  it("does not fit GPT-3 175B's weights on one 80 GB GPU", () => {
    const load = serve(MODELS["gpt3-175b"], { context: 2048, batch: 1, memory: 80e9, bandwidth: 3.35e12 });
    expect(load.fits).toBe(false);
    expect(load.maxBatch).toBe(0);
  });
});

describe("speculative sampling", () => {
  it("uses tables whose rows are probabilities", () => {
    for (const t of [TARGET, DRAFTS.good, DRAFTS.poor]) for (const row of t) expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    for (const row of TARGET) expect(leftover(row, DRAFTS.poor[0]!).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  it("accepts more of a good draft than a poor one", () => {
    expect(acceptance(TARGET[0]!, DRAFTS.good[0]!)).toBeGreaterThan(0.8);
    expect(acceptance(TARGET[0]!, DRAFTS.poor[0]!)).toBeLessThan(0.5);
    expect(expectedTokens(0, 4, DRAFTS.good)).toBeGreaterThan(3);
    expect(expectedTokens(0, 4, DRAFTS.poor)).toBeLessThan(2);
  });

  it("scores all k draft tokens and stops checking at the first rejection", () => {
    const rand = rng(7);
    for (let i = 0; i < 200; i++) {
      const s = step(0, 4, DRAFTS.poor, rand);
      expect(s.drafted).toHaveLength(4);
      const rejected = s.proposals.findIndex((p) => !p.accepted);
      expect(rejected === -1 ? s.proposals.length : rejected + 1).toBe(s.proposals.length);
      expect(s.output).toHaveLength(s.extraFrom === "target" ? 5 : s.proposals.length);
    }
  });
  it("accepts every token when the draft is the target itself", () => {
    const rand = rng(1);
    for (let i = 0; i < 200; i++) expect(step(0, 4, TARGET, rand).output).toHaveLength(5);
    expect(expectedTokens(0, 4, TARGET)).toBeCloseTo(5);
  });

  for (const draft of ["good", "poor"] as const) {
    it(`gives the first token the target's own probabilities with the ${draft} draft`, () => {
      const run = runMany(0, 3, DRAFTS[draft], 40_000, rng(42));
      VOCAB.forEach((_, i) => expect(Math.abs(run.firstCounts[i]! / run.passes - TARGET[0]![i]!)).toBeLessThan(0.012));
      expect(Math.abs(run.meanTokens - expectedTokens(0, 3, DRAFTS[draft]))).toBeLessThan(0.03);
    });
  }
});
