import { describe, expect, it } from "vitest";
import { V_TH, channelOf, chargeStep, currentInto, gatePhaseOf, type Rail } from "./gateCharge";

function run(volts: number, rail: Rail, seconds: number, dt = 1 / 60) {
  for (let t = 0; t < seconds; t += dt) volts = chargeStep(volts, rail, dt);
  return volts;
}

describe("charging the gate", () => {
  it("rises toward the power line and settles there", () => {
    const v = run(0, "supply", 3);
    expect(v).toBe(1);
    expect(gatePhaseOf(v, "supply")).toBe("on");
    expect(channelOf(v)).toBeCloseTo(1, 2);
  });

  it("falls back to 0 V on ground and the channel disappears", () => {
    const v = run(1, "ground", 3);
    expect(v).toBe(0);
    expect(gatePhaseOf(v, "ground")).toBe("off");
    expect(channelOf(v)).toBe(0);
  });

  it("passes the threshold partway through, not instantly", () => {
    const early = run(0, "supply", 0.05);
    expect(early).toBeLessThan(V_TH);
    expect(gatePhaseOf(early, "supply")).toBe("charging");
    expect(run(0, "supply", 0.5)).toBeGreaterThan(V_TH);
  });

  it("draws current only while the voltage is changing", () => {
    expect(currentInto(0, "supply")).toBe(1);
    expect(currentInto(1, "ground")).toBe(-1);
    expect(Math.abs(currentInto(run(0, "supply", 3), "supply"))).toBeLessThan(0.01);
    expect(Math.abs(currentInto(run(0, "supply", 0.3), "supply"))).toBeLessThan(currentInto(0, "supply"));
  });

  it("never overshoots the rail", () => {
    let v = 0;
    for (let i = 0; i < 600; i++) {
      v = chargeStep(v, "supply", 1 / 60);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});
