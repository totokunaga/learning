import { describe, expect, it } from "vitest";
import { range } from "../../../lib/math";
import { addedScore, DIALS, reach, turnedScore, unseen } from "./rope";
import { ANIMALS, answer, sentence, startReader, STEPS } from "./who";

describe.each(["en", "ja"] as const)("who chases whom (%s)", (l) => {
  const [blind, placed] = [startReader(l, false), startReader(l, true)];
  for (const _ of range(STEPS)) {
    blind.step();
    placed.step();
  }
  const animals = ANIMALS[l];
  it("names the chaser in every pair, with positions", () => {
    animals.forEach((a, i) => animals.forEach((b) => a !== b && expect(answer(placed, l, sentence(l, a, b))[i], `${a} ${b}`).toBeGreaterThan(0.9)));
  });
  it("cannot tell the two animals apart without positions, in any order", () => {
    const [a, b] = [animals[0]!, animals[1]!];
    const there = answer(blind, l, sentence(l, a, b));
    const back = answer(blind, l, sentence(l, b, a));
    there.forEach((p, i) => expect(p).toBeCloseTo(back[i]!, 9));
    expect(there[0]! + there[1]!).toBeGreaterThan(0.9);
    expect(Math.abs(there[0]! - there[1]!)).toBeLessThan(0.02);
  });
});

describe("turning vectors", () => {
  it("gives a score that depends only on the distance", () => {
    for (const d of [0, 1, 7]) for (const p of [0, 5, 40]) expect(turnedScore(p, p + d)).toBeCloseTo(turnedScore(0, d));
    expect(turnedScore(3, 7)).toBeCloseTo(DIALS.reduce((s, rate) => s + Math.cos(4 * rate), 0));
  });
  it("does not hold when position vectors are added", () => {
    expect(Math.abs(addedScore(0, 4) - addedScore(20, 24))).toBeGreaterThan(0.5);
  });
  it("brings every angle of a longer text back into the trained range when positions are squeezed", () => {
    for (const s of DIALS) expect(reach(s, 128, 31 / 127)).toBeCloseTo(reach(s, 32));
    expect(unseen(32, 32)).toBe(0);
    expect(unseen(4, 2)).toBeCloseTo(3 / 10);
  });
});
