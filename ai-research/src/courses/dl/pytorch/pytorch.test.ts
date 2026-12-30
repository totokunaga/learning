import { describe, expect, it } from "vitest";
import { variance } from "../../../lib/math";
import { HELD_OUT, run } from "./bugs";
import { QUESTIONS, broadcast, matmulShape, resultOf } from "./shapes";

describe("shapes", () => {
  // The expected values are what PyTorch 2.16 returned for the same shapes.
  it.each([
    [[3, 1], [4], [3, 4]],
    [[5, 3], [3], [5, 3]],
    [[5, 3], [5], null],
    [[2, 1, 4], [3, 4], [2, 3, 4]],
    [[2, 3], [3, 2], null],
    [[32, 1], [32], [32, 32]],
  ])("broadcasts %j with %j to %j", (a, b, out) => expect(broadcast(a, b)).toEqual(out));

  it.each([
    [[2, 3], [3, 4], [2, 4]],
    [[2, 3], [2, 3], null],
    [[8, 2, 3], [3, 4], [8, 2, 4]],
    [[8, 2, 3], [5, 3, 4], null],
    [[8, 1, 2, 3], [5, 3, 4], [8, 5, 2, 4]],
  ])("multiplies %j by %j to %j", (a, b, out) => expect(matmulShape(a, b)).toEqual(out));

  it("offers the right answer once in every question", () => {
    for (const q of QUESTIONS) expect(q.choices.filter((c) => JSON.stringify(c) === JSON.stringify(resultOf(q))), q.id).toHaveLength(1);
  });
});

describe("one bug at a time", () => {
  const end = (bug: Parameters<typeof run>[0]) => run(bug).at(-1)!;
  it("learns when nothing is wrong", () => expect(end("none").printed).toBeLessThan(0.08));
  it("explodes without zero_grad", () => expect(end("zeroGrad").printed).toBeGreaterThan(1000));
  it("ends in nan when the learning rate is far too high", () => expect(end("rate").printed).toBeNaN());
  it("answers with the average target when the shapes broadcast by mistake", () => {
    const f = end("shape");
    expect(f.printed).toBeGreaterThan(variance(HELD_OUT.map((p) => p[1])) - 0.01);
    expect(Math.max(...f.answers) - Math.min(...f.answers)).toBeLessThan(0.6);
  });
  it("scores worse with dropout left on, although the weights are the same", () => expect(end("evalMode").printed).toBeGreaterThan(1.5 * end("none").printed));
});
