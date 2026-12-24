import { describe, expect, it } from "vitest";
import { PLANS, memory, recover, total } from "./atomicity";

describe("a crash in the middle of a transfer", () => {
  it("inside one transaction, every crash point leaves $1,000", () => {
    const plan = PLANS.transaction;
    for (let n = 0; n <= plan.length; n++) expect(total(recover(plan, n).balances)).toBe(1000);
  });

  it("a crash before the commit undoes the first write", () => {
    expect(recover(PLANS.transaction, 2)).toEqual({ balances: { account1: 500, account2: 500 }, kept: [false, false] });
  });

  it("as two separate writes, a crash between them loses $100", () => {
    expect(total(recover(PLANS.separate, 2).balances)).toBe(900);
    expect(total(recover(PLANS.separate, 3).balances)).toBe(900);
  });

  it("memory shows the half-done transfer before the crash, in both modes", () => {
    expect(total(memory(PLANS.transaction, 1))).toBe(900);
    expect(total(memory(PLANS.separate, 1))).toBe(900);
  });

  it("once everything is logged, both modes end with the transfer done", () => {
    for (const plan of Object.values(PLANS)) expect(recover(plan, plan.length).balances).toEqual({ account1: 600, account2: 400 });
  });
});
