import { describe, expect, it } from "vitest";
import { MEDIAN_MS, answeredWithin, retryStats } from "./retries";

describe("server response times", () => {
  it("have the stated median and a p99 near 1.3 s", () => {
    expect(answeredWithin(MEDIAN_MS)).toBeCloseTo(0.5, 6);
    expect(answeredWithin(1300)).toBeGreaterThan(0.985);
    expect(answeredWithin(1300)).toBeLessThan(0.995);
  });
});

describe("double charges per 1,000 payments", () => {
  it("fall as the timeout grows, but lost replies keep them above zero", () => {
    const at = (timeoutMs: number) => retryStats({ timeoutMs, loss: 0.01, useId: false }).doubleCharges;
    expect(at(300)).toBeGreaterThan(at(1000));
    expect(at(1000)).toBeGreaterThan(at(5000));
    expect(at(5000)).toBeGreaterThan(9);
    expect(at(5000)).toBeLessThan(11);
  });

  it("reach zero only when nothing is lost and nothing is slow", () => {
    expect(retryStats({ timeoutMs: 1e9, loss: 0, useId: false }).doubleCharges).toBeCloseTo(0, 6);
  });

  it("are always zero with an operation ID, while the retries stay the same", () => {
    for (const timeoutMs of [150, 500, 2000])
      for (const loss of [0, 0.02, 0.05]) {
        const plain = retryStats({ timeoutMs, loss, useId: false });
        const keyed = retryStats({ timeoutMs, loss, useId: true });
        expect(keyed.doubleCharges).toBe(0);
        expect(keyed.retries).toBeCloseTo(plain.retries, 9);
      }
  });

  it("rise with packet loss", () => {
    const at = (loss: number) => retryStats({ timeoutMs: 1000, loss, useId: false }).doubleCharges;
    expect(at(0.05)).toBeGreaterThan(at(0.01));
    expect(at(0.01)).toBeGreaterThan(at(0));
  });

  it("are about 32 for a 1 s timeout and 1% loss", () => {
    const r = retryStats({ timeoutMs: 1000, loss: 0.01, useId: false });
    expect(Math.round(r.doubleCharges)).toBeGreaterThanOrEqual(30);
    expect(Math.round(r.doubleCharges)).toBeLessThanOrEqual(34);
    expect(r.neverCharged).toBeLessThan(0.01);
  });
});
