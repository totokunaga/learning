import { describe, expect, it } from "vitest";
import { FAULT_START, PAGE_SIZE, PROCESS_A, PROCESS_B, accessPage, frameOwners, frameUses, hex4, hexOffset, splitVirtual, translate } from "./logic";

describe("translating a virtual address", () => {
  it("splits 0x4ABC into page 4 and offset 0xABC", () => {
    expect(splitVirtual(0x4abc)).toEqual({ page: 4, offset: 0xabc });
    expect(PAGE_SIZE).toBe(4096);
  });

  it("sends the same virtual address in two programs to two different places in RAM", () => {
    const a = translate(PROCESS_A, 0x4000);
    const b = translate(PROCESS_B, 0x4000);
    expect(a.kind).toBe("ok");
    expect(b.kind).toBe("ok");
    if (a.kind !== "ok" || b.kind !== "ok") return;
    expect(a.paddr).not.toBe(b.paddr);
    expect(a.paddr).toBe(0x1000);
    expect(b.paddr).toBe(0x2000);
  });

  it("keeps the offset and swaps only the page number for a frame number", () => {
    expect(translate(PROCESS_A, 0x2abc)).toMatchObject({ kind: "ok", frame: 6, paddr: 0x6abc });
    expect(translate(PROCESS_B, 0x2abc)).toMatchObject({ kind: "ok", frame: 7, paddr: 0x7abc });
  });

  it("never lets the two programs share a frame, and never hands out the OS frame", () => {
    const owners = frameOwners(PROCESS_A, PROCESS_B);
    expect(owners[0]).toBe("os");
    const framesA = PROCESS_A.flatMap((e) => (e.kind === "ram" ? [e.frame] : []));
    const framesB = PROCESS_B.flatMap((e) => (e.kind === "ram" ? [e.frame] : []));
    expect(framesA.filter((f) => framesB.includes(f))).toEqual([]);
    expect([...framesA, ...framesB]).not.toContain(0);
    expect(framesA.every((f) => owners[f] === "a")).toBe(true);
    expect(framesB.every((f) => owners[f] === "b")).toBe(true);
  });

  it("faults on address 0, the null pointer, in both programs", () => {
    expect(translate(PROCESS_A, 0x0000).kind).toBe("fault");
    expect(translate(PROCESS_B, 0x0000).kind).toBe("fault");
  });
});

describe("page faults and segmentation faults", () => {
  it("reads a page that is already in RAM without any fault", () => {
    const { steps, next } = accessPage(FAULT_START, 0x1010);
    expect(steps.map((s) => s.kind)).toEqual(["lookup", "done"]);
    expect(steps.at(-1)).toMatchObject({ paddr: 0x2010 });
    expect(next).toBe(FAULT_START);
  });

  it("loads a page from disk into a free frame, then the retry succeeds", () => {
    const { steps, next } = accessPage(FAULT_START, 0x2008);
    expect(steps.map((s) => s.kind)).toEqual(["lookup", "fault", "load", "retry", "done"]);
    expect(steps.at(-1)).toMatchObject({ frame: 3, paddr: 0x3008 });
    expect(next.table[2]).toEqual({ kind: "ram", frame: 3 });
    expect(next.free).toEqual([6]);
  });

  it("does not fault the second time, because the page is now in RAM", () => {
    const once = accessPage(FAULT_START, 0x2008).next;
    expect(accessPage(once, 0x2fff).steps.map((s) => s.kind)).toEqual(["lookup", "done"]);
  });

  it("stops the program on a page it was never given, such as the null page", () => {
    for (const vaddr of [0x0000, 0x6000]) {
      const { steps, next } = accessPage(FAULT_START, vaddr);
      expect(steps.map((s) => s.kind)).toEqual(["lookup", "fault", "segfault"]);
      expect(next).toBe(FAULT_START);
    }
  });

  it("moves a frame from free to this program when a page loads", () => {
    expect(frameUses(FAULT_START)).toEqual(["os", "other", "mine", "free", "other", "mine", "free", "mine"]);
    expect(frameUses(accessPage(FAULT_START, 0x2008).next)[3]).toBe("mine");
  });

  it("has a free frame for every page waiting on disk", () => {
    const waiting = FAULT_START.table.filter((e) => e.kind === "disk").length;
    expect(FAULT_START.free.length).toBeGreaterThanOrEqual(waiting);
    let p = FAULT_START;
    for (const vaddr of [0x2000, 0x4000]) p = accessPage(p, vaddr).next;
    expect(p.table.filter((e) => e.kind === "disk")).toEqual([]);
  });
});

describe("writing toy addresses", () => {
  it("shows the page as the first hex digit and the offset as the last 3", () => {
    expect(hex4(0x4abc)).toBe("0x4ABC");
    expect(hex4(0x10)).toBe("0x0010");
    expect(hexOffset(0xa)).toBe("00A");
  });
});
