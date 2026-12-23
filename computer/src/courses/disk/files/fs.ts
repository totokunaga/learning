/** The bytes of one part of one file. Which file wrote a block is what the data blocks really hold. */
export type Chunk = { readonly file: string; readonly part: number };

export type Cell =
  | { readonly kind: "empty" }
  | { readonly kind: "data"; readonly chunk: Chunk }
  /** The operating system sent TRIM for this block. The SSD knows the bytes are junk and will not return them. */
  | { readonly kind: "trimmed"; readonly chunk: Chunk };

export type Inode = { readonly blocks: readonly number[] };
export type DirEntry = { readonly name: string; readonly inode: number };

export type Fs = {
  /** One bit per data block: true means some file owns it. */
  readonly bitmap: readonly boolean[];
  /** What is physically stored in each data block, owned or not. */
  readonly cells: readonly Cell[];
  readonly inodes: readonly (Inode | null)[];
  readonly dir: readonly DirEntry[];
};

export type Op =
  | { readonly kind: "save"; readonly name: string; readonly blocks: number }
  | { readonly kind: "grow"; readonly name: string; readonly blocks: number }
  | { readonly kind: "delete"; readonly name: string }
  | { readonly kind: "trim" }
  | { readonly kind: "defrag" };

/** One write to the disk. A save or delete is a short list of these, in the order the file system issues them. */
export type FsEvent =
  | { readonly kind: "claim"; readonly block: number }
  | { readonly kind: "write"; readonly block: number; readonly chunk: Chunk }
  | { readonly kind: "inode"; readonly inode: number; readonly blocks: readonly number[] }
  | { readonly kind: "link"; readonly entry: DirEntry }
  | { readonly kind: "unlink"; readonly name: string }
  | { readonly kind: "free-inode"; readonly inode: number }
  | { readonly kind: "release"; readonly block: number }
  | { readonly kind: "trim"; readonly block: number }
  | { readonly kind: "erase"; readonly block: number };

export type Refusal = "exists" | "missing" | "full" | "no-inode";

export type Applied = { readonly ok: true; readonly next: Fs; readonly events: readonly FsEvent[] } | { readonly ok: false; readonly reason: Refusal };

export function emptyFs(blocks: number, inodes: number): Fs {
  return {
    bitmap: Array.from({ length: blocks }, () => false),
    cells: Array.from({ length: blocks }, () => ({ kind: "empty" }) as const),
    inodes: Array.from({ length: inodes }, () => null),
    dir: [],
  };
}

const set = <T,>(xs: readonly T[], i: number, x: T): readonly T[] => xs.map((old, j) => (j === i ? x : old));

/** Applies one low-level write. Views replay events through this to animate a save step by step. */
export function step(fs: Fs, e: FsEvent): Fs {
  switch (e.kind) {
    case "claim":
      return { ...fs, bitmap: set(fs.bitmap, e.block, true) };
    case "release":
      return { ...fs, bitmap: set(fs.bitmap, e.block, false) };
    case "write":
      return { ...fs, cells: set(fs.cells, e.block, { kind: "data", chunk: e.chunk }) };
    case "trim": {
      const cell = fs.cells[e.block]!;
      return cell.kind === "data" ? { ...fs, cells: set(fs.cells, e.block, { kind: "trimmed", chunk: cell.chunk }) } : fs;
    }
    case "erase":
      return { ...fs, cells: set(fs.cells, e.block, { kind: "empty" }) };
    case "inode":
      return { ...fs, inodes: set(fs.inodes, e.inode, { blocks: e.blocks }) };
    case "free-inode":
      return { ...fs, inodes: set(fs.inodes, e.inode, null) };
    case "link":
      return { ...fs, dir: [...fs.dir, e.entry] };
    case "unlink":
      return { ...fs, dir: fs.dir.filter((d) => d.name !== e.name) };
  }
}

export const replay = (fs: Fs, events: readonly FsEvent[]): Fs => events.reduce(step, fs);

export function lookup(fs: Fs, name: string): { entry: DirEntry; inode: Inode } | null {
  const entry = fs.dir.find((d) => d.name === name);
  const inode = entry ? fs.inodes[entry.inode] : null;
  return entry && inode ? { entry, inode } : null;
}

/** First fit: the lowest-numbered free blocks. */
function freeBlocks(fs: Fs, n: number): readonly number[] | null {
  const free = fs.bitmap.flatMap((used, b) => (used ? [] : [b]));
  return free.length >= n ? free.slice(0, n) : null;
}

/** Data first, then the inode that lists it, then the name. A crash midway never leaves a name pointing at garbage. */
function writeFile(name: string, inode: number, old: readonly number[], fresh: readonly number[]): FsEvent[] {
  return [
    ...fresh.map((block): FsEvent => ({ kind: "claim", block })),
    ...fresh.map((block, i): FsEvent => ({ kind: "write", block, chunk: { file: name, part: old.length + i } })),
    { kind: "inode", inode, blocks: [...old, ...fresh] },
  ];
}

function plan(fs: Fs, op: Op): readonly FsEvent[] | Refusal {
  switch (op.kind) {
    case "save": {
      if (lookup(fs, op.name)) return "exists";
      const inode = fs.inodes.indexOf(null);
      if (inode < 0) return "no-inode";
      const blocks = freeBlocks(fs, op.blocks);
      if (!blocks) return "full";
      return [...writeFile(op.name, inode, [], blocks), { kind: "link", entry: { name: op.name, inode } }];
    }
    case "grow": {
      const file = lookup(fs, op.name);
      if (!file) return "missing";
      const blocks = freeBlocks(fs, op.blocks);
      if (!blocks) return "full";
      return writeFile(op.name, file.entry.inode, file.inode.blocks, blocks);
    }
    case "delete": {
      const file = lookup(fs, op.name);
      if (!file) return "missing";
      return [
        { kind: "unlink", name: op.name },
        { kind: "free-inode", inode: file.entry.inode },
        ...file.inode.blocks.map((block): FsEvent => ({ kind: "release", block })),
      ];
    }
    case "trim": {
      const junk = fs.cells.flatMap((c, b) => (c.kind === "data" && !fs.bitmap[b] ? [b] : []));
      return [...junk.map((block): FsEvent => ({ kind: "trim", block })), ...junk.map((block): FsEvent => ({ kind: "erase", block }))];
    }
    case "defrag":
      return defrag(fs);
  }
}

/** Packs every file into one run of blocks, in directory order, from block 0. */
function defrag(fs: Fs): readonly FsEvent[] {
  const writes: FsEvent[] = [];
  const inodes: FsEvent[] = [];
  const target = new Set<number>();
  let next = 0;
  for (const { name, inode } of fs.dir) {
    const old = fs.inodes[inode]!.blocks;
    const blocks = old.map((_, part) => next + part);
    next += old.length;
    blocks.forEach((block, part) => {
      target.add(block);
      const cell = fs.cells[block]!;
      if (cell.kind !== "data" || cell.chunk.file !== name || cell.chunk.part !== part)
        writes.push({ kind: "write", block, chunk: { file: name, part } });
    });
    if (blocks.some((b, i) => b !== old[i])) inodes.push({ kind: "inode", inode, blocks });
  }
  const bitmap = fs.bitmap.flatMap((used, block): FsEvent[] => {
    if (target.has(block) && !used) return [{ kind: "claim", block }];
    if (!target.has(block) && used) return [{ kind: "release", block }];
    return [];
  });
  return [...writes, ...inodes, ...bitmap];
}

export function apply(fs: Fs, op: Op): Applied {
  const events = plan(fs, op);
  return typeof events === "string" ? { ok: false, reason: events } : { ok: true, next: replay(fs, events), events };
}

/**
 * What a recovery tool finds by scanning every block for pieces of `name`: for each part, the block
 * holding it, or null if a newer file overwrote it or the SSD threw it away after TRIM.
 */
export function carve(fs: Fs, name: string, parts: number): readonly (number | null)[] {
  return Array.from({ length: parts }, (_, part) => {
    const block = fs.cells.findIndex((c) => c.kind === "data" && c.chunk.file === name && c.chunk.part === part);
    return block < 0 ? null : block;
  });
}

export type Extent = { readonly start: number; readonly length: number };

/** Runs of consecutive blocks, in file order. One extent means the file is in one piece. */
export function extents(blocks: readonly number[]): readonly Extent[] {
  const out: Extent[] = [];
  for (const b of blocks) {
    const last = out.at(-1);
    if (last && last.start + last.length === b) out[out.length - 1] = { start: last.start, length: last.length + 1 };
    else out.push({ start: b, length: 1 });
  }
  return out;
}
