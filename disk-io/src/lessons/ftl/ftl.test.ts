import { describe, expect, it } from "vitest";
import { count } from "../pages/block";
import {
  RESERVE,
  create,
  freeBlocks,
  run,
  step,
  uniform,
  writeAmplification,
  type Config,
  type Ftl,
} from "./ftl";

const small: Config = { blocks: 4, pagesPerBlock: 4, logical: 6, leveling: false };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function expectConsistent(s: Ftl) {
  const valid = s.blocks.flatMap((b, block) =>
    b.pages.flatMap((p, page) => (p.kind === "valid" ? [{ lba: p.data, block, page }] : [])),
  );
  expect(valid.length).toBeLessThanOrEqual(s.config.logical);
  s.map.forEach((at, lba) => {
    const copies = valid.filter((v) => v.lba === lba);
    if (at === null) expect(copies).toEqual([]);
    else expect(copies).toEqual([{ lba, ...at }]);
  });
  for (const b of s.blocks) {
    const firstFree = b.pages.findIndex((p) => p.kind === "free");
    if (firstFree >= 0) expect(b.pages.slice(firstFree).every((p) => p.kind === "free")).toBe(true);
  }
}

describe("flash translation layer", () => {
  it("the first writes fill block 0 in page order", () => {
    const s = run(create(small), [0, 1, 2, 3]);
    expect(s.map).toEqual([
      { block: 0, page: 0 },
      { block: 0, page: 1 },
      { block: 0, page: 2 },
      { block: 0, page: 3 },
      null,
      null,
    ]);
  });

  it("rewriting a logical block moves its arrow to a new page and leaves the old page invalid", () => {
    const s = run(create(small), range(6));
    const { next, frames } = step(s, 2);
    expect(frames[0]!.event).toEqual({ kind: "write", lba: 2, from: { block: 0, page: 2 }, to: { block: 1, page: 2 } });
    expect(next.map[2]).toEqual({ block: 1, page: 2 });
    expect(next.blocks[0]!.pages[2]).toEqual({ kind: "invalid", data: 2 });
  });

  it("every logical block maps to exactly one valid page, which holds that block, after every step", () => {
    for (const leveling of [false, true]) {
      let s = create({ blocks: 6, pagesPerBlock: 6, logical: 20, leveling });
      for (const lba of uniform(3000, 20, 11)) {
        s = step(s, lba).next;
        expectConsistent(s);
        expect(freeBlocks(s)).toBeGreaterThanOrEqual(RESERVE);
      }
    }
  });

  it("garbage collection keeps erased blocks in reserve and picks the block with the most invalid pages", () => {
    let s = run(create({ blocks: 6, pagesPerBlock: 6, logical: 20, leveling: false }), range(20));
    let collections = 0;
    for (const lba of uniform(500, 20, 3)) {
      let before = s;
      const { next, frames } = step(s, lba);
      for (const { event, after } of frames) {
        if (event.kind === "collect") {
          collections++;
          const invalid = (i: number) => count(before.blocks[i]!.pages, "invalid");
          const candidates = before.blocks
            .map((_, i) => i)
            .filter((i) => i !== before.active && count(before.blocks[i]!.pages, "free") === 0);
          expect(invalid(event.block)).toBe(Math.max(...candidates.map(invalid)));
        }
        before = after;
      }
      s = next;
    }
    expect(collections).toBeGreaterThan(0);
  });

  it("collection copies valid pages before it erases, so no data is lost", () => {
    let s = run(create({ blocks: 6, pagesPerBlock: 6, logical: 20, leveling: false }), range(20));
    for (const lba of uniform(400, 20, 5)) {
      const { next, frames } = step(s, lba);
      let expected = 0;
      let copies = 0;
      for (const { event } of frames) {
        if (event.kind === "collect") [expected, copies] = [event.valid, 0];
        if (event.kind === "copy") copies++;
        if (event.kind === "erase") expect(copies).toBe(expected);
      }
      s = next;
    }
    expect(s.map.every((at) => at !== null)).toBe(true);
  });

  it("write amplification counts the extra copies: flash writes are at least host writes", () => {
    const fresh = run(create({ blocks: 6, pagesPerBlock: 6, logical: 20, leveling: false }), range(20));
    expect(writeAmplification(fresh)).toBe(1);
    const busy = run(fresh, uniform(1000, 20, 9));
    expect(busy.hostWrites).toBe(1020);
    expect(busy.flashWrites).toBeGreaterThan(busy.hostWrites);
  });

  it("less spare room means more write amplification", () => {
    const wa = (logical: number) =>
      writeAmplification(run(create({ blocks: 8, pagesPerBlock: 8, logical, leveling: false }), [...range(logical), ...uniform(4000, logical, 1)]));
    expect(wa(44)).toBeGreaterThan(wa(24));
  });

  it("wear leveling spreads erases evenly when most data never changes", () => {
    const config = { blocks: 12, pagesPerBlock: 8, logical: 64 };
    const work = [...range(64), ...uniform(3000, 16, 7)];
    const spread = (leveling: boolean) => {
      const erases = run(create({ ...config, leveling }), work).blocks.map((b) => b.erases);
      return { max: Math.max(...erases), min: Math.min(...erases) };
    };
    const without = spread(false);
    const withIt = spread(true);
    expect(without.min).toBe(0);
    expect(withIt.max).toBeLessThan(without.max);
    expect(withIt.max - withIt.min).toBeLessThan((without.max - without.min) / 4);
  });

  it("rejects a layout with no spare room for garbage collection", () => {
    expect(() => create({ blocks: 4, pagesPerBlock: 4, logical: 8, leveling: false })).toThrow();
  });
});
