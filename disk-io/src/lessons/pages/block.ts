/** A flash page. Data can only go into a free page. Erasing the whole block is the only way back to free. */
export type Page<D> =
  | { readonly kind: "free" }
  | { readonly kind: "valid"; readonly data: D }
  | { readonly kind: "invalid"; readonly data: D };

export type Block<D> = readonly Page<D>[];

const FREE = { kind: "free" } as const;

function put<D>(block: Block<D>, at: number, page: Page<D>): Block<D> {
  return block.map((p, i) => (i === at ? page : p));
}

export function freeBlock<D>(pages: number): Block<D> {
  return Array.from({ length: pages }, () => FREE);
}

/** Pages in a block are written in order, so the free pages are always at the end. */
export function nextFree<D>(block: Block<D>): number | null {
  const i = block.findIndex((p) => p.kind === "free");
  return i < 0 ? null : i;
}

export type Written<D> =
  | { readonly ok: true; readonly next: Block<D>; readonly page: number }
  | { readonly ok: false; readonly reason: "full" };

/** Writes `data` into the next free page. */
export function write<D>(block: Block<D>, data: D): Written<D> {
  const page = nextFree(block);
  if (page === null) return { ok: false, reason: "full" };
  return { ok: true, next: put(block, page, { kind: "valid", data }), page };
}

/** Marks a valid page as stale. Its bytes stay on the chip until the block is erased. */
export function invalidate<D>(block: Block<D>, page: number): Block<D> {
  const p = block[page];
  if (p?.kind !== "valid") throw new Error(`page ${page} is not valid`);
  return put(block, page, { kind: "invalid", data: p.data });
}

export type Moved<D> =
  | { readonly ok: true; readonly next: Block<D>; readonly from: number; readonly to: number }
  | { readonly ok: false; readonly reason: "full" | "not-valid" };

/** Changes the data in a valid page: the new version goes to the next free page and the old page turns invalid. */
export function overwrite<D>(block: Block<D>, from: number, data: D): Moved<D> {
  if (block[from]?.kind !== "valid") return { ok: false, reason: "not-valid" };
  const w = write(block, data);
  if (!w.ok) return w;
  return { ok: true, next: invalidate(w.next, from), from, to: w.page };
}

/** Resets every page to free. Returns the valid data that was destroyed with it. */
export function erase<D>(block: Block<D>): { next: Block<D>; lost: readonly D[] } {
  const lost = block.flatMap((p) => (p.kind === "valid" ? [p.data] : []));
  return { next: freeBlock(block.length), lost };
}

export function count<D>(block: Block<D>, kind: Page<D>["kind"]): number {
  return block.filter((p) => p.kind === kind).length;
}
