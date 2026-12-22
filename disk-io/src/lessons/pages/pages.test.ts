import { describe, expect, it } from "vitest";
import { count, erase, freeBlock, overwrite, write, type Block, type Page } from "./block";
import { apply, type Note, type Op } from "./notes";

const filled = (data: readonly string[], size = 4): Block<string> =>
  data.reduce((b, d) => {
    const w = write(b, d);
    if (!w.ok) throw new Error("full");
    return w.next;
  }, freeBlock<string>(size));

describe("a flash block", () => {
  it("writes pages in order, starting at page 0", () => {
    const w1 = write(freeBlock<string>(4), "a");
    expect(w1.ok && w1.page).toBe(0);
    const w2 = w1.ok ? write(w1.next, "b") : w1;
    expect(w2.ok && w2.page).toBe(1);
  });

  it("refuses to write when no page is free, and leaves the block as it was", () => {
    const full = filled(["a", "b", "c", "d"]);
    expect(write(full, "e")).toEqual({ ok: false, reason: "full" });
    expect(overwrite(full, 0, "a2")).toEqual({ ok: false, reason: "full" });
  });

  it("an overwrite puts the new data in the next free page and marks the old page invalid", () => {
    const m = overwrite(filled(["a", "b"]), 0, "a2");
    expect(m).toEqual({
      ok: true,
      from: 0,
      to: 2,
      next: [
        { kind: "invalid", data: "a" },
        { kind: "valid", data: "b" },
        { kind: "valid", data: "a2" },
        { kind: "free" },
      ],
    });
  });

  it("only a valid page can be overwritten", () => {
    const m = overwrite(filled(["a", "b"]), 0, "a2");
    if (!m.ok) throw new Error("expected ok");
    expect(overwrite(m.next, 0, "a3")).toEqual({ ok: false, reason: "not-valid" });
    expect(overwrite(m.next, 3, "x")).toEqual({ ok: false, reason: "not-valid" });
  });

  it("erasing frees every page and reports the valid data it destroyed", () => {
    const m = overwrite(filled(["a", "b", "c"]), 1, "b2");
    if (!m.ok) throw new Error("expected ok");
    const { next, lost } = erase(m.next);
    expect(count(next, "free")).toBe(4);
    expect(lost).toEqual(["a", "c", "b2"]);
  });
});

describe("the student's notes", () => {
  const play = (ops: readonly Op[], size = 8) =>
    ops.reduce<{ block: Block<Note>; events: unknown[] }>(
      (acc, op) => {
        const { next, event } = apply(acc.block, op);
        return { block: next, events: [...acc.events, event] };
      },
      { block: freeBlock<Note>(size), events: [] },
    );

  it("editing note A moves version 2 to the next free page and leaves version 1 invalid", () => {
    const { block, events } = play([{ kind: "new" }, { kind: "new" }, { kind: "edit", page: 0 }]);
    expect(events.at(-1)).toEqual({ kind: "moved", from: 0, to: 2, note: { name: "A", version: 2 } });
    expect(block.slice(0, 3)).toEqual([
      { kind: "invalid", data: { name: "A", version: 1 } },
      { kind: "valid", data: { name: "B", version: 1 } },
      { kind: "valid", data: { name: "A", version: 2 } },
    ]);
  });

  it("clicking an invalid page changes nothing", () => {
    const { block, events } = play([{ kind: "new" }, { kind: "edit", page: 0 }, { kind: "edit", page: 0 }]);
    expect(events.at(-1)).toEqual({ kind: "stale", page: 0 });
    expect(count(block, "valid")).toBe(1);
  });

  it("when every page is used, an edit fails until the block is erased", () => {
    const ops: Op[] = [{ kind: "new" }, { kind: "edit", page: 0 }, { kind: "edit", page: 1 }, { kind: "edit", page: 2 }];
    const { block, events } = play([...ops, { kind: "edit", page: 3 }], 4);
    expect(events.at(-1)).toEqual({ kind: "full" });
    expect(apply(block, { kind: "erase" }).event).toEqual({ kind: "erased", lost: [{ name: "A", version: 4 }] });
  });

  it("over any sequence of actions, a page goes free, then valid, then invalid, and only an erase makes it free again", () => {
    const allowed: Record<Page<Note>["kind"], readonly Page<Note>["kind"][]> = {
      free: ["free", "valid"],
      valid: ["valid", "invalid"],
      invalid: ["invalid"],
    };
    let seed = 7;
    const rand = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    let block = freeBlock<Note>(8);
    for (let i = 0; i < 2000; i++) {
      const r = rand(10);
      const op: Op = r === 0 ? { kind: "erase" } : r < 4 ? { kind: "new" } : { kind: "edit", page: rand(8) };
      const { next } = apply(block, op);
      if (op.kind !== "erase")
        next.forEach((p, k) => {
          const before = block[k]!;
          expect(allowed[before.kind]).toContain(p.kind);
          if (before.kind !== "free") expect(p.kind === "free" ? null : p.data).toEqual(before.data);
        });
      const names = next.flatMap((p) => (p.kind === "valid" ? [p.data.name] : []));
      expect(new Set(names).size).toBe(names.length);
      block = next;
    }
  });
});
