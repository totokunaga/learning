import { describe, expect, it } from "vitest";
import {
  FRAGMENT_SCRIPT,
  LEAK_SCRIPT,
  codeOf,
  emptyHeap,
  exec,
  free,
  freeBytes,
  leaked,
  malloc,
  newSandbox,
  newWorld,
  reachable,
  run,
  sweep,
  type Heap,
  type MallocResult,
  type Sandbox,
} from "./allocator";

const ok = (r: MallocResult) => {
  if (r.kind !== "ok") throw new Error("malloc failed");
  return r;
};
const layout = (h: Heap) => h.blocks.map((b) => `${b.used ? "used" : "free"}:${b.size}`);

describe("malloc", () => {
  it("takes the first hole and splits off the rest", () => {
    const r = ok(malloc(emptyHeap(64), 16));
    expect(r.ptr).toBe(0);
    expect(r.split).toBe(true);
    expect(layout(r.next)).toEqual(["used:16", "free:48"]);
  });

  it("gives each block its own address", () => {
    const a = ok(malloc(emptyHeap(64), 8));
    const b = ok(malloc(a.next, 24));
    expect(b.ptr).toBe(8);
    expect(layout(b.next)).toEqual(["used:8", "used:24", "free:32"]);
  });

  it("does not split a hole of exactly the right size", () => {
    const r = ok(malloc(emptyHeap(64), 64));
    expect(r.split).toBe(false);
    expect(layout(r.next)).toEqual(["used:64"]);
  });

  it("fails when no hole is big enough", () => {
    const full = ok(malloc(emptyHeap(64), 64)).next;
    expect(malloc(full, 8)).toEqual({ kind: "fail", free: 0, largest: 0 });
  });
});

describe("free", () => {
  it("merges with free neighbors on both sides", () => {
    const a = ok(malloc(emptyHeap(64), 16));
    const b = ok(malloc(a.next, 16));
    const c = ok(malloc(b.next, 16));
    const holes = free(free(c.next, a.ptr).next, c.ptr).next;
    expect(layout(holes)).toEqual(["free:16", "used:16", "free:32"]);
    const { next, merged } = free(holes, b.ptr);
    expect(merged).toBe(2);
    expect(layout(next)).toEqual(["free:64"]);
  });

  it("refuses a pointer that is not the start of a block in use", () => {
    const a = ok(malloc(emptyHeap(64), 16));
    expect(() => free(a.next, 8)).toThrow();
    expect(() => free(free(a.next, 0).next, 0)).toThrow();
  });
});

describe("fragmentation", () => {
  const play = (s: Sandbox, cmds: typeof FRAGMENT_SCRIPT) =>
    cmds.reduce<{ s: Sandbox; events: ReturnType<typeof run>["event"][] }>(
      (acc, cmd) => {
        const { next, event } = run(acc.s, cmd);
        return { s: next, events: [...acc.events, event] };
      },
      { s, events: [] },
    );

  it("fails malloc(24) while 32 bytes are free, because no single hole holds 24", () => {
    const { s, events } = play(newSandbox(64), FRAGMENT_SCRIPT);
    expect(freeBytes(s.heap)).toBe(32);
    expect(events.at(-1)).toMatchObject({ kind: "malloc-fail", size: 24, free: 32, largest: 16 });
  });

  it("succeeds once freeing the block in the middle merges the holes", () => {
    const { s } = play(newSandbox(64), FRAGMENT_SCRIPT);
    const merged = run(s, { kind: "free", name: "b" });
    expect(merged.event).toMatchObject({ kind: "free", merged: 2 });
    const retry = run(merged.next, { kind: "malloc", size: 24 });
    expect(retry.event).toMatchObject({ kind: "malloc", at: 0, size: 24 });
  });

  it("names pointers a, b, c, and so on, and forgets a pointer once freed", () => {
    const { s } = play(newSandbox(64), FRAGMENT_SCRIPT.slice(0, 5));
    expect(s.ptrs.map((p) => p.name)).toEqual(["b", "c", "d"]);
  });
});

describe("leaks and garbage collection", () => {
  const worlds = LEAK_SCRIPT.reduce((ws, line) => [...ws, exec(ws.at(-1)!, line)], [newWorld(64)]);

  it("shows each line as C", () => {
    expect(LEAK_SCRIPT.map(codeOf)).toEqual([
      "char *p = malloc(16);",
      "char *q = malloc(16);",
      "p = malloc(16);",
      "q = p;",
      "p = malloc(16);",
      "char *r = malloc(16);",
    ]);
  });

  it("leaks the first block when p gets a new address", () => {
    expect(leaked(worlds[2]!)).toEqual([]);
    expect(leaked(worlds[3]!)).toEqual([0]);
  });

  it("leaks q's block when q is pointed at p's block", () => {
    expect(leaked(worlds[4]!)).toEqual([0, 16]);
    expect(worlds[4]!.vars.q).toBe(worlds[4]!.vars.p);
  });

  it("runs out of memory while half the heap is garbage", () => {
    const full = worlds.at(-1)!;
    expect(full.vars.r).toBeNull();
    expect(freeBytes(full.heap)).toBe(0);
    expect(leaked(full)).toEqual([0, 16]);
  });

  it("marks what the variables point at and sweeps the rest", () => {
    const full = worlds.at(-1)!;
    expect(reachable(full)).toEqual([32, 48]);
    const { next, swept } = sweep(full);
    expect(swept).toEqual([0, 16]);
    expect(layout(next.heap)).toEqual(["free:32", "used:16", "used:16"]);
    expect(leaked(next)).toEqual([]);
  });
});
