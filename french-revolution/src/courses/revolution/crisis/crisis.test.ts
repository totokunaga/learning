import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { ACCOUNT, ACCOUNTS, balance, scaleTop } from "./accounts";
import { ATTEMPTS, BLOCKERS, blockedSoFar } from "./attempts";

describe("the two accounts", () => {
  it("shows Necker's surplus of about 10.2 million livres in 1781", () => {
    expect(balance(ACCOUNT.necker1781, false)).toBeCloseTo(10.2, 5);
    expect(balance(ACCOUNT.necker1781, true)).toBeCloseTo(10.2, 5);
  });

  it("shows Brienne's ordinary deficit of 54.8 million and total deficit of 160.7 million in 1788", () => {
    expect(balance(ACCOUNT.brienne1788, false)).toBeCloseTo(-54.839540, 5);
    expect(balance(ACCOUNT.brienne1788, true)).toBeCloseTo(-160.737492, 5);
  });

  it("covers the 1788 gap with new borrowing and one-off receipts", () => {
    const a = ACCOUNT.brienne1788;
    expect(a.covered! + balance(a, true)).toBeCloseTo(7.393, 2);
  });

  it("puts both accounts on one scale that fits every bar", () => {
    const top = scaleTop(ACCOUNTS.map((id) => ACCOUNT[id]));
    expect(top).toBeCloseTo(231.994829 + 168.1305, 4);
  });
});

describe("the ways out", () => {
  it("runs in date order, each attempt starting before it ends", () => {
    for (const [i, a] of ATTEMPTS.entries()) {
      expect(dayNumber(a.from)).toBeLessThanOrEqual(dayNumber(a.to));
      if (i > 0) expect(dayNumber(a.from)).toBeGreaterThanOrEqual(dayNumber(ATTEMPTS[i - 1]!.to));
    }
  });

  it("ends with the summons of the Estates-General on 8 August 1788, the only plan nobody blocked", () => {
    const last = ATTEMPTS.at(-1)!;
    expect(last.from).toBe("1788-08-08");
    expect(last.outcome.kind).toBe("summoned");
    expect(ATTEMPTS.filter((a) => a.outcome.kind === "summoned")).toHaveLength(1);
  });

  it("meets every blocker once before the summons", () => {
    expect(blockedSoFar(ATTEMPTS.length - 1)).toEqual([...BLOCKERS]);
    expect(blockedSoFar(0)).toEqual(["court"]);
    expect(blockedSoFar(1)).toEqual(["court"]);
  });
});
