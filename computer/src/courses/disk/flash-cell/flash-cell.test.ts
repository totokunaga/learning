import { describe, expect, it } from "vitest";
import { cell, type Action, type Level } from "./cell";
import { CELL_TYPES, layout } from "./levels";

const run = (start: Level, actions: readonly Action[]) =>
  actions.reduce<{ level: Level; events: unknown[] }>(
    (acc, a) => {
      const { next, event } = cell(acc.level, a);
      return { level: next, events: [...acc.events, event] };
    },
    { level: start, events: [] },
  );

describe("flash cell", () => {
  it("an erased cell turns on at the read voltage and reads 1", () => {
    expect(cell("erased", "read").event).toEqual({ kind: "read", conducts: true, bit: 1 });
  });

  it("programming traps electrons, and the cell then stays off at the read voltage and reads 0", () => {
    const { level, events } = run("erased", ["program", "read"]);
    expect(level).toBe("programmed");
    expect(events).toEqual([{ kind: "tunnel-in" }, { kind: "read", conducts: false, bit: 0 }]);
  });

  it("erasing pulls the electrons out and the cell reads 1 again", () => {
    const { level, events } = run("programmed", ["erase", "read"]);
    expect(level).toBe("erased");
    expect(events).toEqual([{ kind: "tunnel-out" }, { kind: "read", conducts: true, bit: 1 }]);
  });

  it("with the power off, the trapped electrons stay and the cell still reads the same bit", () => {
    const { level, events } = run("erased", ["program", "unplug", "read"]);
    expect(level).toBe("programmed");
    expect(events.slice(1)).toEqual([
      { kind: "kept", electrons: 6 },
      { kind: "read", conducts: false, bit: 0 },
    ]);
  });

  it("reading many times never changes the bit", () => {
    expect(run("programmed", ["read", "read", "read"]).level).toBe("programmed");
    expect(run("erased", ["read", "read", "read"]).level).toBe("erased");
  });

  it("programming a programmed cell or erasing an erased cell changes nothing", () => {
    expect(cell("programmed", "program")).toEqual({ next: "programmed", event: { kind: "unchanged", action: "program" } });
    expect(cell("erased", "erase")).toEqual({ next: "erased", event: { kind: "unchanged", action: "erase" } });
  });
});

describe("bits per cell", () => {
  it("SLC, MLC, TLC, and QLC have 2, 4, 8, and 16 threshold voltage ranges", () => {
    expect(CELL_TYPES.map((t) => layout(t).ranges.length)).toEqual([2, 4, 8, 16]);
  });

  it("every range fits in the same window, in order, without overlapping", () => {
    for (const t of CELL_TYPES) {
      const { ranges } = layout(t);
      expect(ranges[0]!.lo).toBeCloseTo(0);
      expect(ranges.at(-1)!.hi).toBeCloseTo(1);
      ranges.slice(1).forEach((r, i) => expect(r.lo).toBeGreaterThan(ranges[i]!.hi));
    }
  });

  it("more bits per cell leave smaller gaps between ranges", () => {
    const gaps = CELL_TYPES.map((t) => layout(t).gap);
    gaps.slice(1).forEach((g, i) => expect(g).toBeLessThan(gaps[i]!));
  });

  it("there is one read voltage between each pair of neighboring ranges", () => {
    for (const t of CELL_TYPES) {
      const { ranges, refs } = layout(t);
      expect(refs).toHaveLength(ranges.length - 1);
      refs.forEach((v, i) => {
        expect(v).toBeGreaterThan(ranges[i]!.hi);
        expect(v).toBeLessThan(ranges[i + 1]!.lo);
      });
    }
  });

  it("the erased range is all 1s and each label is distinct", () => {
    expect(layout("MLC").ranges.map((r) => r.bits)).toEqual(["11", "10", "00", "01"]);
    for (const t of CELL_TYPES) {
      const labels = layout(t).ranges.map((r) => r.bits);
      expect(labels[0]).toMatch(/^1+$/);
      expect(new Set(labels).size).toBe(labels.length);
    }
  });

  it("neighboring ranges differ in exactly one bit, so a small drift flips at most one bit", () => {
    for (const t of CELL_TYPES) {
      const labels = layout(t).ranges.map((r) => r.bits);
      labels.slice(1).forEach((b, i) => {
        const diff = [...b].filter((c, k) => c !== labels[i]![k]).length;
        expect(diff).toBe(1);
      });
    }
  });
});
