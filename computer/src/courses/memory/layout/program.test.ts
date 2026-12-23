import { describe, expect, it } from "vitest";
import { ITEMS, LOAD_STEPS, PROGRAM_FILE, SOURCE, linePieces, loadSnapshots, placeOf, tokenSpan } from "./program";

describe("where each thing lives", () => {
  it("puts a global with a starting value in data, and one without in BSS", () => {
    expect(placeOf({ kind: "global", start: 5 })).toEqual({ segment: "data" });
    expect(placeOf({ kind: "global", start: null })).toEqual({ segment: "bss" });
  });

  it("puts a global that starts at 0 in BSS too", () => {
    expect(placeOf({ kind: "global", start: 0 })).toEqual({ segment: "bss" });
  });

  it("puts code and string literals in the read-only text segment", () => {
    expect(placeOf({ kind: "function" })).toEqual({ segment: "text", part: "code" });
    expect(placeOf({ kind: "string-literal" })).toEqual({ segment: "text", part: "constants" });
  });

  it("puts locals on the stack and malloc'd blocks on the heap", () => {
    expect(placeOf({ kind: "local" }).segment).toBe("stack");
    expect(placeOf({ kind: "malloc" }).segment).toBe("heap");
  });

  it("answers the quiz: int count = 5; lives in the data segment", () => {
    const count = ITEMS.find((it) => it.id === "count")!;
    expect(SOURCE[count.line]).toBe("int count = 5;");
    expect(placeOf(count.thing).segment).toBe("data");
  });
});

describe("clickable code", () => {
  it("finds whole words only", () => {
    expect(tokenSpan("  int n = 3;", "n")).toEqual([6, 7]);
    expect(tokenSpan('char *name = "Ada";', '"Ada"')).toEqual([13, 18]);
    expect(tokenSpan("int counter;", "count")).toBeNull();
  });

  it("every item can be found on its line, and each line reads back unchanged", () => {
    for (const it of ITEMS) expect(tokenSpan(SOURCE[it.line]!, it.token), it.id).not.toBeNull();
    SOURCE.forEach((line, i) => expect(linePieces(i).map((p) => p.text).join("")).toBe(line));
  });

  it("splits a line with two items into both, in order", () => {
    expect(linePieces(12).filter((p) => p.item).map((p) => [p.item, p.text])).toEqual([
      ["box", "box"],
      ["block", "malloc(8)"],
    ]);
  });
});

describe("the loader", () => {
  const snaps = loadSnapshots(PROGRAM_FILE);
  const last = snaps.at(-1)!;

  it("starts with nothing set up", () => {
    expect(snaps[0]).toEqual({});
    expect(snaps).toHaveLength(LOAD_STEPS.length + 1);
  });

  it("copies the starting values of globals from the file", () => {
    expect(last.data).toContainEqual({ name: "count", value: "5" });
  });

  it("fills BSS with zeros, though the file holds only its names", () => {
    expect(PROGRAM_FILE.bss).toEqual(["total"]);
    expect(last.bss).toEqual([{ name: "total", value: "0" }]);
  });

  it("copies count = 5 before it zeroes total", () => {
    const hasCount = snaps.findIndex((s) => s.data?.some((c) => c.name === "count"));
    const hasTotal = snaps.findIndex((s) => s.bss?.some((c) => c.name === "total"));
    expect(hasCount).toBeGreaterThan(0);
    expect(hasTotal).toBeGreaterThan(hasCount);
  });

  it("ends with an empty heap and main's frame on the stack", () => {
    expect(last.heap).toEqual([]);
    expect(last.stack).toEqual([{ name: "main", value: null }]);
    expect(last.text?.map((c) => c.name)).toEqual(["square", "main", '"Ada"']);
  });
});
