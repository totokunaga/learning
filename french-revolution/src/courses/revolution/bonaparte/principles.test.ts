import { describe, expect, it } from "vitest";
import { PRINCIPLES, score, type Answers } from "./principles";

describe("the principles sorter", () => {
  it("deals every principle once, with both piles well filled", () => {
    const ids = PRINCIPLES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const kept = PRINCIPLES.filter((p) => p.verdict === "kept").length;
    expect(kept).toBeGreaterThanOrEqual(5);
    expect(ids.length - kept).toBeGreaterThanOrEqual(5);
  });

  it("does not deal one pile's cards all first", () => {
    const firstHalf = PRINCIPLES.slice(0, 6).map((p) => p.verdict);
    expect(new Set(firstHalf).size).toBe(2);
  });

  it("scores a right card, a wrong card, and the cards still to sort", () => {
    const answers: Answers = { equality: "kept", wives: "kept" };
    const { right, wrong, unsorted } = score(answers);
    expect(right).toEqual(["equality"]);
    expect(wrong).toEqual(["wives"]);
    expect(unsorted).toHaveLength(PRINCIPLES.length - 2);
  });

  it("gives full marks to the model answer", () => {
    const all = Object.fromEntries(PRINCIPLES.map((p) => [p.id, p.verdict])) as Answers;
    expect(score(all).right).toHaveLength(PRINCIPLES.length);
  });
});
