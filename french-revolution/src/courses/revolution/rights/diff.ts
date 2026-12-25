/**
 * A run of words that both texts share, that only the newer text has, or that only the older one
 * has. A shared run keeps each text's own spelling, since the two can differ in case and commas.
 */
export type Piece = { kind: "same"; text: string; older: string } | { kind: "added" | "removed"; text: string };

/**
 * Words with the space after them, so that joining the pieces gives back each text exactly. French
 * puts a space before ";" and ":", so such a mark joins the word before it.
 */
const words = (s: string) => s.match(/\S+(?:\s+[;:!?](?=\s|$))?\s*/g) ?? [];

/** Compares words without case, spacing, or the commas and colons the two printings use differently. */
const key = (w: string) => w.toLowerCase().replace(/[\s,;:.!?]+$/, "");

/** A word-by-word comparison of `older` and `newer`, from their longest common subsequence. */
export function diffWords(older: string, newer: string): Piece[] {
  const a = words(older), b = words(newer);
  // lcs[i][j] is the length of the longest common subsequence of a[i..] and b[j..].
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lcs[i]![j] = key(a[i]!) === key(b[j]!) ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);

  const out: Piece[] = [];
  const push = (p: Piece) => {
    const last = out.at(-1);
    if (last?.kind !== p.kind) return void out.push(p);
    last.text += p.text;
    if (last.kind === "same" && p.kind === "same") last.older += p.older;
  };
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && key(a[i]!) === key(b[j]!)) push({ kind: "same", text: b[j++]!, older: a[i++]! });
    else if (j < b.length && (i === a.length || lcs[i]![j + 1]! >= lcs[i + 1]![j]!)) push({ kind: "added", text: b[j++]! });
    else push({ kind: "removed", text: a[i++]! });
  }
  return out;
}

/** The older text, or the newer one, rebuilt from the pieces. */
export const olderText = (pieces: readonly Piece[]) => pieces.map((p) => (p.kind === "same" ? p.older : p.kind === "removed" ? p.text : "")).join("");
export const newerText = (pieces: readonly Piece[]) => pieces.map((p) => (p.kind === "removed" ? "" : p.text)).join("");

/** The share of the newer text's words that it took unchanged from the older one, from 0 to 1. */
export function keptShare(pieces: readonly Piece[]): number {
  const count = (kind: Piece["kind"]) => pieces.filter((p) => p.kind === kind).reduce((n, p) => n + words(p.text).length, 0);
  const same = count("same");
  return same / (same + count("added") || 1);
}
