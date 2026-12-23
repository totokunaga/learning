import { describe, expect, it } from "vitest";
import { apply, carve, emptyFs, extents, lookup, type Fs, type Op } from "./fs";

function run(fs: Fs, ...ops: Op[]): Fs {
  return ops.reduce((s, op) => {
    const r = apply(s, op);
    if (!r.ok) throw new Error(`${op.kind} refused: ${r.reason}`);
    return r.next;
  }, fs);
}

/** What a reader of the file gets back: the part numbers stored in its blocks, in order. */
function read(fs: Fs, name: string): readonly (string | null)[] {
  const file = lookup(fs, name)!;
  return file.inode.blocks.map((b) => {
    const c = fs.cells[b]!;
    return c.kind === "data" ? `${c.chunk.file}#${c.chunk.part}` : null;
  });
}

function checkInvariants(fs: Fs) {
  const owners = new Map<number, number>();
  fs.inodes.forEach((inode, i) =>
    inode?.blocks.forEach((b) => {
      expect(owners.has(b), `block ${b} owned twice`).toBe(false);
      owners.set(b, i);
    }),
  );
  fs.bitmap.forEach((used, b) => expect(used, `bitmap bit ${b}`).toBe(owners.has(b)));
  const linked = new Set(fs.dir.map((d) => d.inode));
  fs.inodes.forEach((inode, i) => expect(inode !== null, `inode ${i}`).toBe(linked.has(i)));
  for (const { name } of fs.dir) {
    const parts = read(fs, name);
    expect(parts).toEqual(parts.map((_, i) => `${name}#${i}`));
  }
}

describe("saving a file", () => {
  it("claims free blocks, writes the data, then the inode, then the name", () => {
    const r = apply(emptyFs(8, 4), { kind: "save", name: "cat.jpg", blocks: 2 });
    expect(r.ok && r.events.map((e) => e.kind)).toEqual(["claim", "claim", "write", "write", "inode", "link"]);
    if (!r.ok) return;
    expect(read(r.next, "cat.jpg")).toEqual(["cat.jpg#0", "cat.jpg#1"]);
    checkInvariants(r.next);
  });

  it("refuses a name that exists and a file that does not fit", () => {
    const fs = run(emptyFs(4, 4), { kind: "save", name: "a", blocks: 3 });
    expect(apply(fs, { kind: "save", name: "a", blocks: 1 })).toEqual({ ok: false, reason: "exists" });
    expect(apply(fs, { kind: "save", name: "b", blocks: 2 })).toEqual({ ok: false, reason: "full" });
    expect(apply(fs, { kind: "delete", name: "b" })).toEqual({ ok: false, reason: "missing" });
  });
});

describe("deleting a file", () => {
  const before = run(emptyFs(8, 4), { kind: "save", name: "notes.txt", blocks: 2 }, { kind: "save", name: "cat.jpg", blocks: 3 });
  const deleted = run(before, { kind: "delete", name: "cat.jpg" });

  it("changes only the name, the inode, and the bitmap", () => {
    expect(lookup(deleted, "cat.jpg")).toBeNull();
    expect(deleted.bitmap.filter(Boolean)).toHaveLength(2);
    expect(deleted.cells).toEqual(before.cells);
    checkInvariants(deleted);
  });

  it("leaves every byte for a recovery tool to find", () => {
    expect(carve(deleted, "cat.jpg", 3)).toEqual([2, 3, 4]);
  });

  it("loses the bytes that a new file overwrites", () => {
    const reused = run(deleted, { kind: "save", name: "song.mp3", blocks: 2 });
    expect(carve(reused, "cat.jpg", 3)).toEqual([null, null, 4]);
    checkInvariants(reused);
  });

  it("loses every byte once TRIM tells an SSD the blocks are free", () => {
    const trimmed = run(deleted, { kind: "trim" });
    expect(carve(trimmed, "cat.jpg", 3)).toEqual([null, null, null]);
    expect(read(trimmed, "notes.txt")).toEqual(["notes.txt#0", "notes.txt#1"]);
    checkInvariants(trimmed);
  });
});

describe("fragmentation", () => {
  const turns: Op[] = [
    { kind: "save", name: "video", blocks: 2 },
    { kind: "save", name: "game", blocks: 2 },
  ];
  for (let i = 0; i < 3; i++) turns.push({ kind: "grow", name: "video", blocks: 2 }, { kind: "grow", name: "game", blocks: 2 });
  const grown = run(emptyFs(24, 4), ...turns);

  it("splits files that grow in turns into many pieces", () => {
    expect(extents(lookup(grown, "video")!.inode.blocks)).toHaveLength(4);
    expect(extents(lookup(grown, "game")!.inode.blocks)).toHaveLength(4);
    checkInvariants(grown);
  });

  it("puts every file back in one piece after defragmenting, with the same contents", () => {
    const packed = run(grown, { kind: "defrag" });
    expect(extents(lookup(packed, "video")!.inode.blocks)).toEqual([{ start: 0, length: 8 }]);
    expect(extents(lookup(packed, "game")!.inode.blocks)).toEqual([{ start: 8, length: 8 }]);
    checkInvariants(packed);
  });

  it("keeps every invariant through a long mix of operations", () => {
    let fs = emptyFs(16, 6);
    const names = ["a", "b", "c", "d"];
    let seed = 7;
    const rand = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    for (let i = 0; i < 300; i++) {
      const name = names[rand(names.length)]!;
      const ops: Op[] = [
        { kind: "save", name, blocks: 1 + rand(3) },
        { kind: "grow", name, blocks: 1 + rand(2) },
        { kind: "delete", name },
        { kind: "trim" },
        { kind: "defrag" },
      ];
      const r = apply(fs, ops[rand(ops.length)]!);
      if (r.ok) fs = r.next;
      checkInvariants(fs);
    }
  });
});

describe("extents", () => {
  it("merges consecutive blocks", () => {
    expect(extents([3, 4, 5, 9, 10, 1])).toEqual([
      { start: 3, length: 3 },
      { start: 9, length: 2 },
      { start: 1, length: 1 },
    ]);
  });
});
