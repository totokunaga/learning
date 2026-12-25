import { describe, expect, it } from "vitest";
import { ROLL_CALLS, SEATS, majority, seatAnswers, voting, votesFor } from "./votes";

const vote = (id: string) => ROLL_CALLS.find((r) => r.id === id)!;

describe("the four roll calls on the king", () => {
  it("accounts for every one of the 749 seats in each vote", () => {
    for (const r of ROLL_CALLS) {
      expect(r.answers.reduce((sum, a) => sum + a.n, 0)).toBe(SEATS);
      expect(seatAnswers(r)).toHaveLength(SEATS);
    }
  });

  it("finds no deputy who called the king innocent", () => {
    const guilt = vote("guilt");
    expect(guilt.answers.some((a) => a.lean === "for")).toBe(false);
    expect(votesFor(guilt, guilt.carrying)).toBe(705);
  });

  it("rejects the appeal to the people", () => {
    const appeal = vote("appeal");
    expect(votesFor(appeal, appeal.carrying)).toBeGreaterThanOrEqual(majority(appeal));
  });

  it("gives death with no condition exactly a majority, and 387 with the Mailhe votes", () => {
    const sentence = vote("sentence");
    expect(voting(sentence)).toBe(721);
    expect(majority(sentence)).toBe(361);
    expect(votesFor(sentence, ["death"])).toBe(361);
    expect(votesFor(sentence, ["death", "mailhe"])).toBe(387);
    expect(voting(sentence) - 387).toBe(334);
  });

  it("refuses the reprieve 380 to 310", () => {
    const reprieve = vote("reprieve");
    expect(voting(reprieve)).toBe(690);
    expect(majority(reprieve)).toBe(346);
    expect(votesFor(reprieve, reprieve.carrying)).toBe(380);
  });

  it("names the carrying answers from the vote's own list", () => {
    for (const r of ROLL_CALLS) for (const id of r.carrying) expect(r.answers.map((a) => a.id)).toContain(id);
  });
});
