import { loadDefaultJapaneseParser } from "budoux";
import type { Lang } from "../../i18n";
import type { Diagram, NodeKind } from "./types";

/** The answer panel is 786px wide at a 1280px window and 312px at 420px. */
export const WIDE_WIDTH = 780;
export const NARROW_WIDTH = 310;

export type Text = { x: number; y: number; lines: readonly string[]; size: number; lineHeight: number; maxW: number; muted?: boolean; source: string };
export type BoxKind = NodeKind | "actor" | "note" | "note-bad" | "note-good" | "label";
export type Box = { x: number; y: number; w: number; h: number; kind: BoxKind; texts: readonly Text[]; nodeId?: string };
export type Line = { x1: number; y1: number; x2: number; y2: number; dashed: boolean; arrow: "end" | "both" | "none"; lost?: boolean; from?: string; to?: string };
export type Drawing = { width: number; height: number; boxes: readonly Box[]; labels: readonly Box[]; lines: readonly Line[] };

const CJK = "\u3000-\u30ff\u3400-\u9fff\uff00-\uffef";
const CJK_CHAR = new RegExp(`[${CJK}]`);
/** Characters that must not start a line. */
const NO_START = /^[、。，．」』）！？ー…ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/;
const phrases = loadDefaultJapaneseParser();

/** A conservative estimate of Inter and Hiragino widths. The browser check measures the real text. */
export function textWidth(s: string, size: number): number {
  let em = 0;
  for (const ch of s) em += CJK_CHAR.test(ch) ? 1 : ch === " " ? 0.3 : /[A-Z0-9MW@%&]/.test(ch) ? 0.68 : 0.56;
  return em * size;
}

/**
 * Pieces of text that a line may break between. English breaks at spaces, and Japanese between the phrases BudouX finds.
 * A space inside Japanese marks a break point in a long compound, such as "タイムライン キャッシュ", and is not drawn.
 */
function tokens(text: string): string[] {
  return (text.match(/\S+|\s+/g) ?? []).flatMap((part) => (CJK_CHAR.test(part) ? phrases.parse(part) : [part]));
}

/** A kanji or katakana run with the hiragana after it, such as 済みの, so a split never cuts a word from its ending. */
const SCRIPT_RUNS = /[\u3400-\u9fff々]+[ぁ-ゖ、。，．」』）！？…]*|[\u30a0-\u30ffー]+[ぁ-ゖ、。，．」』）！？…]*|[^\u3400-\u9fff々\u30a0-\u30ffー]+/gu;

/** Greedy line filling over `pieces`, joined with `sep`. */
function fill(pieces: readonly string[], sep: (prev: string, next: string) => string, maxW: number, size: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const p of pieces) {
    const next = line ? line + sep(line, p) + p : p;
    if (!line || textWidth(next, size) <= maxW) line = next;
    else {
      lines.push(line);
      line = p;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Splits a phrase too long for one line where kanji meets katakana, then between characters, never before a character in NO_START. */
function chop(phrase: string, maxW: number, size: number): { lines: string[]; chopped: boolean } {
  const byScript = fill(phrase.match(SCRIPT_RUNS) ?? [phrase], () => "", maxW, size);
  if (byScript.every((l) => textWidth(l, size) <= maxW)) return { lines: byScript, chopped: false };
  const chars = [...phrase].reduce<string[]>((out, ch) => (out.length && NO_START.test(ch) ? [...out.slice(0, -1), out.at(-1) + ch] : [...out, ch]), []);
  return { lines: fill(chars, () => "", maxW, size), chopped: true };
}

/** Greedy line breaking over `tokens`. `chopped` is true when a word had to break between characters. */
export function wrapText(text: string, maxW: number, size: number): { lines: string[]; chopped: boolean } {
  const lines: string[] = [];
  let chopped = false;
  let line = "";
  let space = false;
  for (const tok of tokens(text)) {
    if (/^\s+$/.test(tok)) {
      space = line !== "";
      continue;
    }
    const between = space && !(CJK_CHAR.test(line.at(-1) ?? "") && CJK_CHAR.test(tok[0]!)) ? " " : "";
    const next = line + between + tok;
    space = false;
    if (textWidth(next, size) <= maxW) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    const pieces = textWidth(tok, size) > maxW && CJK_CHAR.test(tok) ? chop(tok, maxW, size) : { lines: [tok], chopped: false };
    chopped ||= pieces.chopped;
    lines.push(...pieces.lines.slice(0, -1));
    line = pieces.lines.at(-1)!;
  }
  if (line) lines.push(line);
  return { lines, chopped };
}

export const wrap = (text: string, maxW: number, size: number) => wrapText(text, maxW, size).lines;

const fonts = (narrow: boolean) => {
  const size = narrow ? 11 : 12;
  return { size, small: size - 1, lh: Math.round(size * 1.3), lhSmall: Math.round((size - 1) * 1.3) };
};
const PAD = 6;

/** Where a ray from the center of a box toward (dx, dy) leaves the box, plus a small gap for the arrowhead. */
function exit(cx: number, cy: number, hw: number, hh: number, dx: number, dy: number, gap = 3) {
  const len = Math.hypot(dx, dy) || 1;
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  return { x: cx + dx * t + (dx / len) * gap, y: cy + dy * t + (dy / len) * gap };
}

function labelBox(text: string, cx: number, cy: number, maxW: number, narrow: boolean): Box {
  const f = fonts(narrow);
  const lines = wrap(text, maxW - 8, f.small);
  const w = Math.max(...lines.map((l) => textWidth(l, f.small))) + 8;
  const h = lines.length * f.lhSmall + 4;
  const x = cx - w / 2;
  const y = cy - h / 2;
  return { x, y, w, h, kind: "label", texts: [{ x: cx, y: y + 2 + f.small, lines, size: f.small, lineHeight: f.lhSmall, maxW: maxW - 8, source: text }] };
}

function layoutFlow(d: Extract<Diagram, { kind: "flow" }>, lang: Lang, narrow: boolean): Drawing {
  const f = fonts(narrow);
  const layers = Math.max(...d.nodes.map((n) => n.at[0])) + 1;
  const lanes = Math.max(...d.nodes.map((n) => n.at[1])) + 1;
  const cols = narrow ? lanes : layers;
  const gapX = narrow ? 12 : cols > 1 ? Math.min(180, (WIDE_WIDTH - cols * 132) / (cols - 1)) : 0;
  const w = narrow ? Math.min(150, (NARROW_WIDTH - (cols - 1) * gapX) / cols) : 132;
  const gapY = narrow ? 46 : 26;
  const inner = w - 2 * PAD;

  const wrapped = d.nodes.map((n) => ({
    n,
    title: wrap(n.label[lang], inner, f.size),
    detail: n.detail ? wrap(n.detail[lang], inner, f.small) : [],
  }));
  const h = 2 * PAD + Math.max(...wrapped.map((x) => x.title.length * f.lh + x.detail.length * f.lhSmall));
  const width = cols * w + (cols - 1) * gapX;
  const rows = narrow ? layers : lanes;
  const height = rows * h + (rows - 1) * gapY;

  const place = (layer: number, lane: number) => {
    const [col, row] = narrow ? [lane, layer] : [layer, lane];
    return { x: col * (w + gapX), y: row * (h + gapY) };
  };

  const boxes: Box[] = wrapped.map(({ n, title, detail }) => {
    const { x, y } = place(...n.at);
    const used = title.length * f.lh + detail.length * f.lhSmall;
    const top = y + (h - used) / 2;
    const texts: Text[] = [{ x: x + w / 2, y: top + f.size, lines: title, size: f.size, lineHeight: f.lh, maxW: inner, source: n.label[lang] }];
    if (detail.length)
      texts.push({ x: x + w / 2, y: top + title.length * f.lh + f.small, lines: detail, size: f.small, lineHeight: f.lhSmall, maxW: inner, muted: true, source: n.detail![lang] });
    return { x, y, w, h, kind: n.kind, texts, nodeId: n.id };
  });

  const byId = new Map(boxes.map((b) => [b.nodeId!, b]));
  const lines: Line[] = [];
  const labels: Box[] = [];
  for (const e of d.edges) {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) continue;
    const [ax, ay, bx, by] = [a.x + w / 2, a.y + h / 2, b.x + w / 2, b.y + h / 2];
    const p = exit(ax, ay, w / 2, h / 2, bx - ax, by - ay, e.both ? 3 : 0);
    const q = exit(bx, by, w / 2, h / 2, ax - bx, ay - by);
    lines.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y, dashed: !!e.dashed, arrow: e.both ? "both" : "end", from: e.from, to: e.to });
    const room = narrow ? w + gapX - 4 : Math.max(gapX, Math.abs(q.x - p.x)) - 4;
    if (e.label) labels.push(labelBox(e.label[lang], (p.x + q.x) / 2, (p.y + q.y) / 2, room, narrow));
  }
  return { width, height, boxes, labels, lines };
}

function layoutSequence(d: Extract<Diagram, { kind: "sequence" }>, lang: Lang, narrow: boolean): Drawing {
  const f = fonts(narrow);
  const n = d.actors.length;
  const width = narrow ? NARROW_WIDTH : Math.min(WIDE_WIDTH, n * 190);
  const laneW = width / n;
  const cx = (i: number) => laneW * (i + 0.5);

  const headerLines = d.actors.map((a) => wrap(a[lang], laneW - 8 - 2 * PAD, f.size));
  const headerH = 2 * PAD + Math.max(...headerLines.map((l) => l.length)) * f.lh;
  const boxes: Box[] = headerLines.map((lines, i) => ({
    x: cx(i) - (laneW - 8) / 2,
    y: 0,
    w: laneW - 8,
    h: headerH,
    kind: "actor",
    texts: [{ x: cx(i), y: (headerH - lines.length * f.lh) / 2 + f.size, lines, size: f.size, lineHeight: f.lh, maxW: laneW - 8 - 2 * PAD, source: d.actors[i]![lang] }],
  }));
  const lines: Line[] = d.actors.map(() => ({ x1: 0, y1: 0, x2: 0, y2: 0, dashed: true, arrow: "none" }));
  const labels: Box[] = [];

  let y = headerH + 12;
  for (const s of d.steps) {
    if (s.kind === "note") {
      const nw = laneW - 8;
      const t = wrap(s.label[lang], nw - 2 * PAD, f.small);
      const nh = 2 * PAD - 4 + t.length * f.lhSmall;
      const kind: BoxKind = s.tone === "bad" ? "note-bad" : s.tone === "good" ? "note-good" : "note";
      boxes.push({
        x: cx(s.on) - nw / 2,
        y,
        w: nw,
        h: nh,
        kind,
        texts: [{ x: cx(s.on), y: y + PAD - 2 + f.small, lines: t, size: f.small, lineHeight: f.lhSmall, maxW: nw - 2 * PAD, source: s.label[lang] }],
      });
      y += nh + 10;
      continue;
    }
    const [x1, x2] = [cx(s.from), cx(s.to)];
    const maxW = Math.min(width - 4, Math.abs(x2 - x1) + laneW - 10);
    const lb = labelBox(s.label[lang], (x1 + x2) / 2, 0, maxW, narrow);
    const shift = Math.max(2 - lb.x, 0) - Math.max(lb.x + lb.w - (width - 2), 0);
    const placed: Box = {
      ...lb,
      x: lb.x + shift,
      y,
      texts: lb.texts.map((t) => ({ ...t, x: t.x + shift, y: y + 2 + f.small })),
    };
    labels.push(placed);
    const arrowY = y + lb.h + 5;
    const end = s.lost ? x1 + (x2 - x1) * 0.6 : x2 - Math.sign(x2 - x1) * 2;
    lines.push({ x1, y1: arrowY, x2: end, y2: arrowY, dashed: !!s.dashed, arrow: s.lost ? "none" : "end", lost: s.lost });
    y = arrowY + 12;
  }
  const height = y + 4;
  d.actors.forEach((_, i) => (lines[i] = { x1: cx(i), y1: headerH, x2: cx(i), y2: height - 2, dashed: true, arrow: "none" }));
  return { width, height, boxes, labels, lines };
}

export function layout(d: Diagram, lang: Lang, narrow: boolean): Drawing {
  return d.kind === "flow" ? layoutFlow(d, lang, narrow) : layoutSequence(d, lang, narrow);
}
