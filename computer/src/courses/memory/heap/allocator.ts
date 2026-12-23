/**
 * A toy first-fit heap. Blocks are sorted by address and cover the heap with no gaps.
 * Two free blocks are never next to each other: free() merges them.
 */
export type Block = { start: number; size: number; used: boolean };
export type Heap = { size: number; blocks: readonly Block[] };

const replace = (blocks: readonly Block[], i: number, count: number, ...put: Block[]) => [
  ...blocks.slice(0, i),
  ...put,
  ...blocks.slice(i + count),
];

export const emptyHeap = (size: number): Heap => ({ size, blocks: [{ start: 0, size, used: false }] });

export const freeBytes = (h: Heap) => h.blocks.reduce((sum, b) => sum + (b.used ? 0 : b.size), 0);
export const largestHole = (h: Heap) => h.blocks.reduce((max, b) => (b.used ? max : Math.max(max, b.size)), 0);

export type MallocResult =
  | { kind: "ok"; next: Heap; ptr: number; split: boolean }
  | { kind: "fail"; free: number; largest: number };

/** Takes the first free block that is big enough, and splits off what is left over. */
export function malloc(h: Heap, size: number): MallocResult {
  const i = h.blocks.findIndex((b) => !b.used && b.size >= size);
  const hole = h.blocks[i];
  if (!hole) return { kind: "fail", free: freeBytes(h), largest: largestHole(h) };
  const split = hole.size > size;
  const taken: Block[] = [{ start: hole.start, size, used: true }];
  if (split) taken.push({ start: hole.start + size, size: hole.size - size, used: false });
  return { kind: "ok", next: { ...h, blocks: replace(h.blocks, i, 1, ...taken) }, ptr: hole.start, split };
}

/** Marks the block at `ptr` free and merges it with free neighbors. `merged` counts the neighbors it joined. */
export function free(h: Heap, ptr: number): { next: Heap; merged: number } {
  const i = h.blocks.findIndex((b) => b.start === ptr && b.used);
  const block = h.blocks[i];
  if (!block) throw new Error(`free(${ptr}): no block in use starts there`);
  const before = h.blocks[i - 1];
  const after = h.blocks[i + 1];
  const joinBefore = before !== undefined && !before.used;
  const joinAfter = after !== undefined && !after.used;
  const first = joinBefore ? i - 1 : i;
  const count = 1 + Number(joinBefore) + Number(joinAfter);
  const start = joinBefore ? before.start : block.start;
  const size = h.blocks.slice(first, first + count).reduce((sum, b) => sum + b.size, 0);
  return {
    next: { ...h, blocks: replace(h.blocks, first, count, { start, size, used: false }) },
    merged: count - 1,
  };
}

// ---- The malloc and free sandbox ----

/** A pointer variable in the student's program, and the block it got. */
export type Ptr = { name: string; at: number; size: number };

export type Sandbox = { heap: Heap; ptrs: readonly Ptr[]; named: number };

export type Cmd = { kind: "malloc"; size: number } | { kind: "free"; name: string };

export type SandboxEvent =
  | { kind: "malloc"; name: string; at: number; size: number; split: boolean }
  | { kind: "malloc-fail"; name: string; size: number; free: number; largest: number }
  | { kind: "free"; name: string; at: number; size: number; merged: number };

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
export const nameFor = (i: number) => LETTERS[i % 26]! + (i >= 26 ? String(Math.floor(i / 26) + 1) : "");

export const newSandbox = (size: number): Sandbox => ({ heap: emptyHeap(size), ptrs: [], named: 0 });

export function run(s: Sandbox, cmd: Cmd): { next: Sandbox; event: SandboxEvent } {
  if (cmd.kind === "malloc") {
    const name = nameFor(s.named);
    const r = malloc(s.heap, cmd.size);
    if (r.kind === "fail")
      return { next: { ...s, named: s.named + 1 }, event: { kind: "malloc-fail", name, size: cmd.size, free: r.free, largest: r.largest } };
    return {
      next: { heap: r.next, ptrs: [...s.ptrs, { name, at: r.ptr, size: cmd.size }], named: s.named + 1 },
      event: { kind: "malloc", name, at: r.ptr, size: cmd.size, split: r.split },
    };
  }
  const p = s.ptrs.find((p) => p.name === cmd.name);
  if (!p) throw new Error(`free(${cmd.name}): no such pointer`);
  const { next, merged } = free(s.heap, p.at);
  return {
    next: { ...s, heap: next, ptrs: s.ptrs.filter((q) => q !== p) },
    event: { kind: "free", name: p.name, at: p.at, size: p.size, merged },
  };
}

/** Four 16-byte blocks fill the heap. Freeing every other one leaves 32 free bytes in two 16-byte holes. */
export const FRAGMENT_SCRIPT: readonly Cmd[] = [
  { kind: "malloc", size: 16 },
  { kind: "malloc", size: 16 },
  { kind: "malloc", size: 16 },
  { kind: "malloc", size: 16 },
  { kind: "free", name: "a" },
  { kind: "free", name: "c" },
  { kind: "malloc", size: 24 },
];

// ---- Pointers, leaks, and a garbage collector ----

export const VARS = ["p", "q", "r"] as const;
export type VarName = (typeof VARS)[number];

/** A pointer variable holds a block's start, or null for NULL. A variable not declared yet is missing. */
export type World = { heap: Heap; vars: Partial<Record<VarName, number | null>> };

export type LeakLine =
  | { kind: "malloc"; v: VarName; size: number; declare: boolean }
  | { kind: "copy"; v: VarName; from: VarName };

export const LEAK_SCRIPT: readonly LeakLine[] = [
  { kind: "malloc", v: "p", size: 16, declare: true },
  { kind: "malloc", v: "q", size: 16, declare: true },
  { kind: "malloc", v: "p", size: 16, declare: false },
  { kind: "copy", v: "q", from: "p" },
  { kind: "malloc", v: "p", size: 16, declare: false },
  { kind: "malloc", v: "r", size: 16, declare: true },
];

export function codeOf(line: LeakLine): string {
  const lhs = line.kind === "malloc" && line.declare ? `char *${line.v}` : line.v;
  return line.kind === "malloc" ? `${lhs} = malloc(${line.size});` : `${lhs} = ${line.from};`;
}

export const newWorld = (size: number): World => ({ heap: emptyHeap(size), vars: {} });

export function exec(w: World, line: LeakLine): World {
  if (line.kind === "copy") return { ...w, vars: { ...w.vars, [line.v]: w.vars[line.from] ?? null } };
  const r = malloc(w.heap, line.size);
  return r.kind === "ok" ? { heap: r.next, vars: { ...w.vars, [line.v]: r.ptr } } : { ...w, vars: { ...w.vars, [line.v]: null } };
}

/** Block starts that some variable points at. In this toy, blocks hold no pointers, so these are all the reachable blocks. */
export function reachable(w: World): readonly number[] {
  const roots = Object.values(w.vars).filter((v): v is number => v !== null && v !== undefined);
  return w.heap.blocks.filter((b) => b.used && roots.includes(b.start)).map((b) => b.start);
}

/** Blocks still in use that no variable points at. The program can never free them. */
export function leaked(w: World): readonly number[] {
  const live = reachable(w);
  return w.heap.blocks.filter((b) => b.used && !live.includes(b.start)).map((b) => b.start);
}

/** How many bytes the blocks starting at `starts` hold. */
export const bytesAt = (h: Heap, starts: readonly number[]) =>
  h.blocks.reduce((sum, b) => sum + (starts.includes(b.start) ? b.size : 0), 0);

/** The sweep: frees every block the mark step did not reach. */
export function sweep(w: World): { next: World; swept: readonly number[] } {
  const swept = leaked(w);
  const heap = swept.reduce((h, at) => free(h, at).next, w.heap);
  return { next: { ...w, heap }, swept };
}
