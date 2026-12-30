import { expect, it } from "vitest";
import { posesAt } from "../../../components/scene/scene";
import { PILEUP } from "./pileup.scene";

const count = (row: string, beat: number, tone: string) =>
  Object.entries(posesAt(PILEUP, beat)).filter(([id, p]) => new RegExp(`^${row}-\\d+$`).test(id) && p.shown && p.tone === tone).length;

it("draws as many merged and waiting changes as the captions say", () => {
  const drawn = [2, 3, 4].map((beat) => ["by-hand", "by-agent"].map((row) => [count(row, beat, "good"), count(row, beat, "warn")]));
  expect(drawn).toEqual([
    [[2, 0], [2, 2]],
    [[4, 0], [4, 4]],
    [[6, 0], [6, 6]],
  ]);
});
