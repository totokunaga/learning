import { count, erase, freeBlock, invalidate, nextFree, write, type Block } from "../pages/block";

/** A logical block number, the address the operating system writes to. */
export type Lba = number;

/** A physical page on the chip. */
export type Ppa = { readonly block: number; readonly page: number };

export type FlashBlock = { readonly pages: Block<Lba>; readonly erases: number };

export type Config = {
  readonly blocks: number;
  readonly pagesPerBlock: number;
  /** How many logical blocks the host can use. The rest of the flash is spare room. */
  readonly logical: number;
  /** Pick the least-worn free block, and move cold data off blocks that fall behind. */
  readonly leveling: boolean;
};

export type Ftl = {
  readonly config: Config;
  readonly blocks: readonly FlashBlock[];
  /** The mapping table: entry `lba` says where that logical block lives, or null if never written. */
  readonly map: readonly (Ppa | null)[];
  /** The block that new pages go into. */
  readonly active: number;
  readonly hostWrites: number;
  readonly flashWrites: number;
};

export type FtlEvent =
  | { readonly kind: "write"; readonly lba: Lba; readonly from: Ppa | null; readonly to: Ppa }
  | { readonly kind: "open"; readonly block: number }
  | { readonly kind: "collect"; readonly block: number; readonly valid: number; readonly reason: "space" | "wear" }
  | { readonly kind: "copy"; readonly lba: Lba; readonly from: Ppa; readonly to: Ppa }
  | { readonly kind: "erase"; readonly block: number };

/** One event and the state right after it, so a view can replay a step slowly. */
export type Frame = { readonly event: FtlEvent; readonly after: Ftl };

/** Garbage collection runs whenever fewer than this many erased blocks are left. */
export const RESERVE = 2;

/** With leveling on, a block whose erase count trails the most-worn block by more than this has its data moved. */
export const WEAR_GAP = 3;

export function create(config: Config): Ftl {
  const { blocks, pagesPerBlock, logical } = config;
  if (logical >= (blocks - RESERVE) * pagesPerBlock)
    throw new Error(`${logical} logical blocks leave no spare room in ${blocks}x${pagesPerBlock} pages`);
  return {
    config,
    blocks: Array.from({ length: blocks }, () => ({ pages: freeBlock<Lba>(pagesPerBlock), erases: 0 })),
    map: Array.from({ length: logical }, () => null),
    active: 0,
    hostWrites: 0,
    flashWrites: 0,
  };
}

const isErased = (b: FlashBlock) => count(b.pages, "free") === b.pages.length;

export const freeBlocks = (ftl: Ftl) => ftl.blocks.filter((b, i) => i !== ftl.active && isErased(b)).length;

export const writeAmplification = (ftl: Ftl) => (ftl.hostWrites === 0 ? 1 : ftl.flashWrites / ftl.hostWrites);

/** The host writes logical block `lba`. Returns the new state and every step the controller took. */
export function step(ftl: Ftl, lba: Lba): { next: Ftl; frames: readonly Frame[] } {
  if (lba < 0 || lba >= ftl.map.length) throw new Error(`no logical block ${lba}`);
  let s: Ftl = ftl;
  const frames: Frame[] = [];
  const log = (event: FtlEvent, next: Ftl) => {
    s = next;
    frames.push({ event, after: s });
  };
  const setBlock = (i: number, b: FlashBlock): readonly FlashBlock[] => s.blocks.map((old, k) => (k === i ? b : old));
  const setMap = (l: Lba, at: Ppa): readonly (Ppa | null)[] => s.map.map((old, k) => (k === l ? at : old));

  const open = () => {
    const free = s.blocks.flatMap((b, i) => (i !== s.active && isErased(b) ? [i] : []));
    if (free.length === 0) throw new Error("no erased block left");
    const pick = s.config.leveling
      ? free.reduce((best, i) => (s.blocks[i]!.erases < s.blocks[best]!.erases ? i : best))
      : free[0]!;
    log({ kind: "open", block: pick }, { ...s, active: pick });
  };

  /** Moves the page at `from` (or a new page if null) into the active block and points the map at it. */
  const place = (l: Lba, from: Ppa | null, kind: "write" | "copy") => {
    if (nextFree(s.blocks[s.active]!.pages) === null) open();
    const blocks = from
      ? setBlock(from.block, { ...s.blocks[from.block]!, pages: invalidate(s.blocks[from.block]!.pages, from.page) })
      : s.blocks;
    const target = blocks[s.active]!;
    const w = write(target.pages, l);
    if (!w.ok) throw new Error("active block is full");
    const to = { block: s.active, page: w.page };
    const next: Ftl = {
      ...s,
      blocks: blocks.map((b, k) => (k === s.active ? { ...target, pages: w.next } : b)),
      map: setMap(l, to),
      flashWrites: s.flashWrites + 1,
      hostWrites: s.hostWrites + (kind === "write" ? 1 : 0),
    };
    log(kind === "write" ? { kind, lba: l, from, to } : { kind, lba: l, from: from!, to }, next);
  };

  const collect = (victim: number, reason: "space" | "wear") => {
    const pages = s.blocks[victim]!.pages;
    log({ kind: "collect", block: victim, valid: count(pages, "valid"), reason }, s);
    pages.forEach((p, page) => p.kind === "valid" && place(p.data, { block: victim, page }, "copy"));
    const b = s.blocks[victim]!;
    const { next, lost } = erase(b.pages);
    if (lost.length > 0) throw new Error("erased a block that still held valid data");
    log({ kind: "erase", block: victim }, { ...s, blocks: setBlock(victim, { pages: next, erases: b.erases + 1 }) });
  };

  /** Candidates for collection: full blocks other than the one being written. */
  const used = () => s.blocks.flatMap((b, i) => (i !== s.active && !isErased(b) ? [i] : []));

  const greedyVictim = () =>
    used().reduce((best, i) => {
      const a = count(s.blocks[i]!.pages, "invalid");
      const b = count(s.blocks[best]!.pages, "invalid");
      return a > b ? i : best;
    });

  const reclaim = () => {
    while (freeBlocks(s) < RESERVE) {
      const victim = greedyVictim();
      if (count(s.blocks[victim]!.pages, "invalid") === 0) throw new Error("no block has an invalid page to reclaim");
      collect(victim, "space");
    }
  };

  place(lba, s.map[lba] ?? null, "write");
  reclaim();

  if (s.config.leveling) {
    const most = Math.max(...s.blocks.map((b) => b.erases));
    const cold = used().reduce<number | null>(
      (best, i) => (best === null || s.blocks[i]!.erases < s.blocks[best]!.erases ? i : best),
      null,
    );
    if (cold !== null && most - s.blocks[cold]!.erases > WEAR_GAP) {
      collect(cold, "wear");
      reclaim();
    }
  }

  return { next: s, frames };
}

export const run = (ftl: Ftl, lbas: readonly Lba[]) => lbas.reduce((s, l) => step(s, l).next, ftl);

/** A seeded random list of `writes` logical blocks, each one below `logical` and equally likely. */
export function uniform(writes: number, logical: number, seed: number): readonly Lba[] {
  let x = seed >>> 0 || 1;
  return Array.from({ length: writes }, () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) % logical;
  });
}
