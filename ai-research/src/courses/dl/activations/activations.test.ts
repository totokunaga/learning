import { describe, expect, it } from "vitest";
import { mean, variance } from "../../../lib/math";
import { CURVES, isFlat, saturates, type CurveId } from "./curves";
import { ODD, RAW, normalize, withOdd } from "./norm";
import { DEPTH, health, push } from "./signal";

describe("the curves", () => {
  it.each(Object.keys(CURVES) as CurveId[])("%s has the slope that a small nudge measures", (id) => {
    for (const z of [-3, -0.7, 0.4, 2.5]) {
      const h = 1e-5;
      expect(CURVES[id].slope(z)).toBeCloseTo((CURVES[id].f(z + h) - CURVES[id].f(z - h)) / (2 * h), 3);
    }
  });
  it("lets at most a quarter of the gradient through a sigmoid", () => {
    expect(CURVES.sigmoid.slope(0)).toBe(0.25);
    expect(CURVES.sigmoid.slope(1)).toBeLessThan(0.25);
  });
  it("is flat far from 0 for the S-shaped curves, and never for a positive ReLU sum", () => {
    expect(isFlat("tanh", 4)).toBe(true);
    expect(isFlat("sigmoid", -5)).toBe(true);
    expect(isFlat("relu", 100)).toBe(false);
  });
});

describe("saturation", () => {
  it("is a flat end, not the flat bottom of the dip that GELU and Swish have below 0", () => {
    expect(saturates("sigmoid", 4)).toBe(true);
    expect(saturates("tanh", -3)).toBe(true);
    expect(saturates("gelu", -4)).toBe(true);
    expect(isFlat("gelu", -0.75)).toBe(true);
    expect(saturates("gelu", -0.75)).toBe(false);
    expect(isFlat("silu", -1.28)).toBe(true);
    expect(saturates("silu", -1.28)).toBe(false);
  });
});

describe("a signal through 30 layers", () => {
  const end = (curve: CurveId, scale: number, norm: "none" | "layer" | "rms" = "none") => push({ curve, scale, norm })[DEPTH]!;
  const first = (curve: CurveId, scale: number, norm: "none" | "layer" | "rms" = "none") => push({ curve, scale, norm })[0]!;
  it("fades with small weights and explodes with large ones", () => {
    expect(health(end("relu", 1).spread)).toBe("faded");
    expect(health(end("relu", 2.5).spread)).toBe("exploded");
    expect(health(end("tanh", 0.5).spread)).toBe("faded");
  });
  it("survives with ReLU when the scale is the square root of 2", () => {
    expect(health(end("relu", Math.SQRT2).spread)).toBe("healthy");
    expect(health(first("relu", Math.SQRT2).gradient)).toBe("healthy");
  });
  it("keeps the values of a sigmoid but loses the gradient", () => {
    expect(health(end("sigmoid", 1).spread)).toBe("healthy");
    expect(health(first("sigmoid", 1).gradient)).toBe("faded");
  });
  it("no longer depends on the scale once a layer is normalized", () => {
    for (const norm of ["layer", "rms"] as const)
      for (const scale of [0.25, 3]) {
        expect(health(end("relu", scale, norm).spread)).toBe("healthy");
        expect(end("relu", scale, norm).spread).toBeCloseTo(end("relu", 1, norm).spread, 6);
      }
  });
});

describe("normalization", () => {
  it("gives each column mean 0 and variance 1 in batch norm, and each row in layer norm", () => {
    const batch = normalize(RAW, "batch");
    const layer = normalize(RAW, "layer");
    for (let c = 0; c < 5; c++) {
      expect(mean(batch.map((r) => r[c]!))).toBeCloseTo(0);
      expect(variance(batch.map((r) => r[c]!))).toBeCloseTo(1);
    }
    for (const row of layer) expect(variance(row)).toBeCloseTo(1);
  });
  it("lets one odd example change the others only in batch norm", () => {
    const others = (kind: "batch" | "layer" | "rms", m = RAW) => normalize(m, kind).filter((_, r) => r !== ODD);
    expect(others("layer", withOdd(RAW))).toEqual(others("layer"));
    expect(others("rms", withOdd(RAW))).toEqual(others("rms"));
    expect(others("batch", withOdd(RAW))).not.toEqual(others("batch"));
  });
});
