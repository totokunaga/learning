/**
 * A tiny B-tree (DDIA pp. 79-83). Fixed-size pages hold sorted keys. A lookup starts at the root and follows one
 * child per level. An insert into a full page splits it in two and moves the middle key up to the parent.
 * Each key lives in exactly one page.
 */
export const PAGE_KEYS = 3;

export type Page = { readonly id: number; readonly keys: readonly number[]; readonly children: readonly number[] };

export type BTreeStats = {
  readonly userWrites: number;
  /** Entry-sized units written to disk: one per log record, and a whole page per page written. */
  readonly diskWrites: number;
  readonly pageWrites: number;
  readonly splits: number;
};

export type BTree = { readonly pages: ReadonlyMap<number, Page>; readonly root: number; readonly nextId: number; readonly stats: BTreeStats };

export const emptyBTree = (): BTree => ({
  pages: new Map([[1, { id: 1, keys: [], children: [] }]]),
  root: 1,
  nextId: 2,
  stats: { userWrites: 0, diskWrites: 0, pageWrites: 0, splits: 0 },
});

const isLeaf = (p: Page) => p.children.length === 0;
const childIndex = (p: Page, key: number) => p.keys.filter((k) => k < key).length;

/** The pages a lookup visits, root first. */
export function path(tree: BTree, key: number): number[] {
  const out: number[] = [];
  for (let id: number | undefined = tree.root; id !== undefined; ) {
    const p: Page = tree.pages.get(id)!;
    out.push(id);
    if (p.keys.includes(key) || isLeaf(p)) break;
    id = p.children[childIndex(p, key)];
  }
  return out;
}

export function lookup(tree: BTree, key: number): { found: boolean; pagesRead: number; path: number[] } {
  const visited = path(tree, key);
  const last = tree.pages.get(visited.at(-1)!)!;
  return { found: last.keys.includes(key), pagesRead: visited.length, path: visited };
}

export type InsertResult = { readonly tree: BTree; readonly path: readonly number[]; readonly written: readonly number[]; readonly split: boolean };

/** Inserts `key`, or rewrites its page in place if it is already there. */
export function insert(tree: BTree, key: number): InsertResult {
  const pages = new Map(tree.pages);
  const visited = path(tree, key);
  const written = new Set<number>();
  let nextId = tree.nextId;
  let root = tree.root;
  let splits = 0;
  const leafId = visited.at(-1)!;
  const leaf = pages.get(leafId)!;

  if (leaf.keys.includes(key)) written.add(leafId);
  else {
    pages.set(leafId, { ...leaf, keys: [...leaf.keys, key].sort((a, b) => a - b) });
    written.add(leafId);
    // Split upward while a page is overfull.
    for (let depth = visited.length - 1; depth >= 0; depth--) {
      const id = visited[depth]!;
      const p = pages.get(id)!;
      if (p.keys.length <= PAGE_KEYS) break;
      splits++;
      const mid = Math.floor(p.keys.length / 2);
      const up = p.keys[mid]!;
      const rightId = nextId++;
      const leftPage: Page = { id, keys: p.keys.slice(0, mid), children: isLeaf(p) ? [] : p.children.slice(0, mid + 1) };
      const rightPage: Page = { id: rightId, keys: p.keys.slice(mid + 1), children: isLeaf(p) ? [] : p.children.slice(mid + 1) };
      pages.set(id, leftPage);
      pages.set(rightId, rightPage);
      written.add(id).add(rightId);
      if (depth === 0) {
        const newRoot = nextId++;
        pages.set(newRoot, { id: newRoot, keys: [up], children: [id, rightId] });
        written.add(newRoot);
        root = newRoot;
      } else {
        const parentId = visited[depth - 1]!;
        const parent = pages.get(parentId)!;
        const at = parent.children.indexOf(id);
        pages.set(parentId, {
          ...parent,
          keys: [...parent.keys.slice(0, at), up, ...parent.keys.slice(at)],
          children: [...parent.children.slice(0, at + 1), rightId, ...parent.children.slice(at + 1)],
        });
        written.add(parentId);
      }
    }
  }
  const s = tree.stats;
  return {
    tree: {
      pages,
      root,
      nextId,
      stats: {
        userWrites: s.userWrites + 1,
        // One record in the write-ahead log, then every touched page written whole.
        diskWrites: s.diskWrites + 1 + written.size * PAGE_KEYS,
        pageWrites: s.pageWrites + written.size,
        splits: s.splits + splits,
      },
    },
    path: visited,
    written: [...written],
    split: splits > 0,
  };
}

export function depth(tree: BTree): number {
  let d = 1;
  for (let p = tree.pages.get(tree.root)!; !isLeaf(p); p = tree.pages.get(p.children[0]!)!) d++;
  return d;
}

/** Pages in key order, level by level, for drawing. Level 0 is the root. */
export function levels(tree: BTree): Page[][] {
  const out: Page[][] = [];
  for (let row = [tree.pages.get(tree.root)!]; row.length > 0; row = row.flatMap((p) => p.children.map((c) => tree.pages.get(c)!)))
    out.push(row);
  return out;
}

export function spaceUsed(tree: BTree): { stored: number; live: number } {
  const all = [...tree.pages.values()];
  return { stored: all.length * PAGE_KEYS, live: all.reduce((n, p) => n + p.keys.length, 0) };
}

/**
 * What the student sees first: a root page holding two of its three keys, so the second insert splits it. The
 * counters start at zero, so they count only the student's own writes.
 */
export const startBTree = (): BTree => ({ ...[31, 64].reduce((tree, key) => insert(tree, key).tree, emptyBTree()), stats: emptyBTree().stats });
