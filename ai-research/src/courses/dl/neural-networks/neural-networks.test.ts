import { describe, expect, it } from "vitest";
import { linspace } from "../../../lib/math";
import { place, split, type Space } from "./fold";
import { CORNERS, RULES, correct, fire, type V2 } from "./neuron";
import { newNet, points, score, train } from "./train";

const right = (ok: readonly boolean[]) => ok.filter(Boolean).length;

describe("one neuron", () => {
  it("learns AND and OR with the right weights", () => {
    expect(right(correct({ w1: 2, w2: 2, b: -3 }, "and"))).toBe(4);
    expect(right(correct({ w1: 2, w2: 2, b: -1 }, "or"))).toBe(4);
  });
  it("never gets more than 3 of 4 on XOR, for any slider setting", () => {
    let best = 0;
    for (const w1 of linspace(-4, 4, 17)) for (const w2 of linspace(-4, 4, 17)) for (const b of linspace(-6, 6, 25)) best = Math.max(best, right(correct({ w1, w2, b }, "xor")));
    expect(best).toBe(3);
  });
  it("is undecided on the line where its sum is 0", () => expect(fire({ w1: 1, w2: -1, b: 0 }, [1, 1])).toBe(0.5));
});

describe("folding the plane", () => {
  const best = (space: Space) => {
    const at = CORNERS.map((c) => place(space, c));
    const ends: V2[] = linspace(-1, 1.6, 14).flatMap((x) => linspace(-1, 1.6, 14).map((y) => [x, y] as const));
    return Math.max(...ends.flatMap((a) => ends.filter((b) => b !== a).map((b) => split(a, b, at, RULES.xor).right)));
  };
  it("lets one line split XOR only after ReLU", () => {
    expect(best("input")).toBe(3);
    expect(best("weights")).toBe(3);
    expect(best("relu")).toBe(4);
  });
});

describe("the trained network", () => {
  const after = (width: number, act: "none" | "relu" | "tanh", id: "ring" | "xor") => {
    const net = newNet(width, act, 1);
    train(net, points(id), 1500);
    return score(net, points(id)).accuracy;
  };
  it("solves the ring with three hidden neurons but not with two", () => {
    expect(after(3, "relu", "ring")).toBeGreaterThan(0.98);
    expect(after(2, "relu", "ring")).toBeLessThan(0.95);
  });
  it("stays near a straight-line guess with no activation function, however wide", () => {
    expect(after(8, "none", "ring")).toBeLessThan(0.75);
    expect(after(8, "none", "xor")).toBeLessThan(0.75);
  });
});
