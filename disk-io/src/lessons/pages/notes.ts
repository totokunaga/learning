import { erase, overwrite, write, type Block } from "./block";

/** What the student stores: a named note and how many times it was saved. */
export type Note = { readonly name: string; readonly version: number };

export type Op =
  | { readonly kind: "new" }
  | { readonly kind: "edit"; readonly page: number }
  | { readonly kind: "erase" };

export type NoteEvent =
  | { readonly kind: "wrote"; readonly page: number; readonly note: Note }
  | { readonly kind: "moved"; readonly from: number; readonly to: number; readonly note: Note }
  | { readonly kind: "full" }
  | { readonly kind: "stale"; readonly page: number }
  | { readonly kind: "erased"; readonly lost: readonly Note[] };

const NAMES = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

/** The first letter that no valid page uses. */
function freshName(block: Block<Note>): string {
  const used = new Set(block.flatMap((p) => (p.kind === "valid" ? [p.data.name] : [])));
  return NAMES.find((n) => !used.has(n)) ?? "?";
}

export function apply(block: Block<Note>, op: Op): { next: Block<Note>; event: NoteEvent } {
  switch (op.kind) {
    case "new": {
      const note = { name: freshName(block), version: 1 };
      const w = write(block, note);
      return w.ok ? { next: w.next, event: { kind: "wrote", page: w.page, note } } : { next: block, event: { kind: "full" } };
    }
    case "edit": {
      const p = block[op.page];
      if (p?.kind !== "valid") return { next: block, event: { kind: "stale", page: op.page } };
      const note = { name: p.data.name, version: p.data.version + 1 };
      const m = overwrite(block, op.page, note);
      return m.ok
        ? { next: m.next, event: { kind: "moved", from: m.from, to: m.to, note } }
        : { next: block, event: { kind: "full" } };
    }
    case "erase": {
      const { next, lost } = erase(block);
      return { next, event: { kind: "erased", lost } };
    }
  }
}
