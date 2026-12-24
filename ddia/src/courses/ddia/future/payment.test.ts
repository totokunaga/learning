import { describe, expect, it } from "vitest";
import { AMOUNT, LEG, START_BALANCE, TIMEOUT, canRetry, frameAt, ledgerAt, lostNow, opId, pay, phoneAt, recentOutcome, retry, settled, type Scenario } from "./payment";

const lostThenRetried = (useId: boolean) => {
  let s: Scenario = { useId, attempts: [] };
  s = pay(s, 0, true);
  expect(phoneAt(s, TIMEOUT - 1)).toBe("waiting");
  expect(canRetry(s, TIMEOUT)).toBe(true);
  s = retry(s, TIMEOUT);
  return s;
};

describe("a payment whose reply is lost and which the person retries", () => {
  it("moves the money twice without an operation ID", () => {
    const s = lostThenRetried(false);
    const end = TIMEOUT + 2 * LEG;
    expect(phoneAt(s, end)).toBe("paid");
    const l = ledgerAt(s, end);
    expect(l.payee).toBe(2 * AMOUNT);
    expect(l.payer).toBe(START_BALANCE - 2 * AMOUNT);
    expect(l.results.map((r) => r.outcome)).toEqual(["applied", "applied"]);
  });

  it("moves the money once with an operation ID, and the retry still ends in paid", () => {
    const s = lostThenRetried(true);
    const end = TIMEOUT + 2 * LEG;
    expect(phoneAt(s, end)).toBe("paid");
    const l = ledgerAt(s, end);
    expect(l.payee).toBe(AMOUNT);
    expect(l.seen).toEqual([0]);
    expect(l.results.map((r) => r.outcome)).toEqual(["applied", "duplicate"]);
  });

  it("had already moved the money when the phone showed the error", () => {
    const s = pay({ useId: false, attempts: [] }, 0, true);
    expect(phoneAt(s, TIMEOUT)).toBe("timedOut");
    expect(ledgerAt(s, TIMEOUT).payee).toBe(AMOUNT);
  });
});

describe("money", () => {
  it("is never created or destroyed, and the payer never goes below zero", () => {
    for (const useId of [false, true]) {
      let s: Scenario = { useId, attempts: [] };
      let t = 0;
      for (let i = 0; i < 4; i++) {
        s = pay(s, t, true);
        t += TIMEOUT;
        s = retry(s, t);
        t += 2 * LEG;
      }
      const l = ledgerAt(s, t);
      expect(l.payer + l.payee).toBe(START_BALANCE);
      expect(l.payer).toBeGreaterThanOrEqual(0);
      expect(l.payee).toBe(useId ? 4 * AMOUNT : START_BALANCE);
      expect(l.results.some((r) => r.outcome === "rejected")).toBe(!useId);
      expect(settled(s, t)).toBe(true);
    }
  });
});

describe("flights", () => {
  it("shows a lost reply vanishing on its way back", () => {
    const s = pay({ useId: false, attempts: [] }, 0, true);
    expect(frameAt(s, 1).flights).toEqual([{ attempt: 0, leg: "request", progress: 1 / LEG, lost: false }]);
    expect(frameAt(s, LEG + 1).flights[0]?.leg).toBe("reply");
    expect(frameAt(s, 2 * LEG - 1).flights).toEqual([]);
    expect(frameAt(s, LEG + 4).flights[0]?.lost).toBe(true);
  });

  it("gives each payment its own operation ID", () => {
    expect(opId(0)).not.toBe(opId(1));
    expect(opId(0)).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("markers", () => {
  it("mark the lost reply and what the database just did", () => {
    const s = pay({ useId: true, attempts: [] }, 0, true);
    expect(recentOutcome(s, LEG - 1)).toBeNull();
    expect(recentOutcome(s, LEG)).toBe("applied");
    expect(lostNow(s, LEG + 5)).toBe(true);
    expect(lostNow(s, LEG + 3)).toBe(false);
    const again = retry(s, TIMEOUT);
    expect(recentOutcome(again, TIMEOUT + LEG)).toBe("duplicate");
  });
});
