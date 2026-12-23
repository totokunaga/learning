/** 4 KB pages, the usual size on a PC. The low 12 bits of an address, its last 3 hex digits, are the offset. */
export const PAGE_SIZE = 0x1000;
export const OFFSET_BITS = 12;

/** The toy machine: 8 virtual pages per program (0x0000 to 0x7FFF) and 8 frames of RAM. */
export const PAGES = 8;
export const FRAMES = 8;

/** One row of a page table. A page is in a RAM frame, waiting on disk, or not part of the program at all. */
export type Entry = { kind: "ram"; frame: number } | { kind: "disk" } | { kind: "none" };
export type PageTable = readonly Entry[];

const ram = (frame: number): Entry => ({ kind: "ram", frame });
const DISK: Entry = { kind: "disk" };
const NONE: Entry = { kind: "none" };

export type VirtualAddress = { page: number; offset: number };

export function splitVirtual(vaddr: number): VirtualAddress {
  return { page: vaddr >>> OFFSET_BITS, offset: vaddr & (PAGE_SIZE - 1) };
}

export const physicalAddress = (frame: number, offset: number) => frame * PAGE_SIZE + offset;

export type Translation =
  | { kind: "ok"; page: number; offset: number; frame: number; paddr: number }
  | { kind: "fault"; page: number; offset: number };

/** What the CPU does on every memory access: look up the page, keep the offset. */
export function translate(table: PageTable, vaddr: number): Translation {
  const { page, offset } = splitVirtual(vaddr);
  const entry = table[page] ?? NONE;
  return entry.kind === "ram"
    ? { kind: "ok", page, offset, frame: entry.frame, paddr: physicalAddress(entry.frame, offset) }
    : { kind: "fault", page, offset };
}

/** Two programs running at once. Page 0 is never mapped, so a null pointer always faults. Frame 0 holds the OS. */
export const PROCESS_A: PageTable = [NONE, ram(3), ram(6), NONE, ram(1), NONE, NONE, ram(4)];
export const PROCESS_B: PageTable = [NONE, ram(5), ram(7), NONE, ram(2), NONE, NONE, NONE];
export const OS_FRAME = 0;

export type Owner = "a" | "b" | "os" | "free";

export function frameOwners(a: PageTable, b: PageTable): readonly Owner[] {
  const owners = Array.from({ length: FRAMES }, (_, f): Owner => (f === OS_FRAME ? "os" : "free"));
  for (const [table, owner] of [[a, "a"], [b, "b"]] as const)
    for (const e of table) if (e.kind === "ram") owners[e.frame] = owner;
  return owners;
}

/** A program and the RAM frames the OS still has free to give it. */
export type Process = { table: PageTable; free: readonly number[] };

/** Code and data pages on disk wait until first use. Pages 0, 5, and 6 were never given to the program. */
export const FAULT_START: Process = {
  table: [NONE, ram(2), DISK, ram(5), DISK, NONE, NONE, ram(7)],
  free: [3, 6],
};

export type FrameUse = "os" | "mine" | "other" | "free";

/** Who holds each frame of RAM: the OS, this program, other programs, or nobody yet. */
export function frameUses(p: Process): readonly FrameUse[] {
  return Array.from({ length: FRAMES }, (_, f): FrameUse => {
    if (f === OS_FRAME) return "os";
    if (p.table.some((e) => e.kind === "ram" && e.frame === f)) return "mine";
    return p.free.includes(f) ? "free" : "other";
  });
}

export type Step =
  | { kind: "lookup"; page: number }
  | { kind: "fault"; page: number }
  | { kind: "load"; page: number; frame: number }
  | { kind: "retry"; page: number }
  | { kind: "done"; page: number; frame: number; paddr: number }
  | { kind: "segfault"; page: number };

/**
 * One memory access from start to finish. A page on disk causes a page fault: the OS loads it
 * into a free frame, fixes the page table, and the CPU tries again. A page the program was never
 * given causes a segmentation fault, and the OS stops the program.
 */
export function accessPage(p: Process, vaddr: number): { steps: readonly Step[]; next: Process } {
  const first = translate(p.table, vaddr);
  const { page } = first;
  if (first.kind === "ok") return { steps: [{ kind: "lookup", page }, { kind: "done", page, frame: first.frame, paddr: first.paddr }], next: p };
  if (p.table[page]?.kind !== "disk") return { steps: [{ kind: "lookup", page }, { kind: "fault", page }, { kind: "segfault", page }], next: p };

  const [frame, ...free] = p.free;
  if (frame === undefined) throw new Error("the toy machine ran out of free frames");
  const table = p.table.map((e, i) => (i === page ? ram(frame) : e));
  const again = translate(table, vaddr);
  if (again.kind !== "ok") throw new Error("a loaded page must translate");
  return {
    steps: [
      { kind: "lookup", page },
      { kind: "fault", page },
      { kind: "load", page, frame },
      { kind: "retry", page },
      { kind: "done", page, frame, paddr: again.paddr },
    ],
    next: { table, free },
  };
}

/** A toy address as 4 hex digits: the first digit is the page or frame, the other 3 are the offset. */
export const hex4 = (n: number) => `0x${n.toString(16).toUpperCase().padStart(4, "0")}`;
export const hexOffset = (n: number) => n.toString(16).toUpperCase().padStart(3, "0");
