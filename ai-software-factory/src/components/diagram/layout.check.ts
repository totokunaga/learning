import { LANGS } from "../../i18n";
import { layout, textWidth, wrapText, type Box, type Drawing } from "./layout";
import type { Diagram } from "./types";

const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Does the segment from (x1, y1) to (x2, y2) pass through the inside of box b? Liang-Barsky clipping. */
function crosses(x1: number, y1: number, x2: number, y2: number, b: Box) {
  const [l, r, t, bt] = [b.x + 1, b.x + b.w - 1, b.y + 1, b.y + b.h - 1];
  let lo = 0;
  let hi = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, bt - y1]] as const) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const s = q / p;
    if (p < 0) lo = Math.max(lo, s);
    else hi = Math.min(hi, s);
    if (lo > hi) return false;
  }
  return true;
}

const LIMITS = { layers: 4, lanes: 3, actors: 4, title: 2, detail: 2, nodeLines: 3, edgeLabel: 2, header: 2, msg: 2, note: 3 };

function drawingProblems(d: Diagram, g: Drawing, where: string): string[] {
  const out: string[] = [];
  const all = [...g.boxes, ...g.labels];
  for (const b of all) {
    for (const t of b.texts)
      for (const l of t.lines) if (textWidth(l, t.size) > t.maxW + 0.5) out.push(`${where}: "${l}" is wider than its box`);
    for (const t of b.texts)
      if (where.startsWith("ja") && wrapText(t.source, t.maxW, t.size).chopped)
        out.push(`${where}: "${t.lines.join("")}" breaks inside a word as ${t.lines.join(" / ")}. Use a shorter phrase or mark a break with a space`);
    if (b.x < -0.5 || b.y < -0.5 || b.x + b.w > g.width + 0.5 || b.y + b.h > g.height + 0.5) out.push(`${where}: "${b.texts[0]?.lines.join(" ")}" leaves the drawing`);
  }
  const lineCount = (b: Box) => b.texts.reduce((n, t) => n + t.lines.length, 0);
  const label = (b: Box) => b.texts.map((t) => t.lines.join(" ")).join(" / ");
  if (d.kind === "flow") {
    for (const b of g.boxes) {
      const [title, detail] = b.texts;
      if (!title) continue;
      if (title.lines.length > LIMITS.title) out.push(`${where}: node "${label(b)}" title needs ${title.lines.length} lines, max ${LIMITS.title}`);
      if (detail && detail.lines.length > LIMITS.detail) out.push(`${where}: node "${label(b)}" detail needs ${detail.lines.length} lines, max ${LIMITS.detail}`);
      if (lineCount(b) > LIMITS.nodeLines) out.push(`${where}: node "${label(b)}" needs ${lineCount(b)} lines, max ${LIMITS.nodeLines}`);
    }
    for (const b of g.labels) if (lineCount(b) > LIMITS.edgeLabel) out.push(`${where}: edge label "${label(b)}" needs ${lineCount(b)} lines, max ${LIMITS.edgeLabel}`);
    for (const l of g.lines)
      for (const b of g.boxes)
        if (b.nodeId !== l.from && b.nodeId !== l.to && crosses(l.x1, l.y1, l.x2, l.y2, b)) out.push(`${where}: edge ${l.from} → ${l.to} crosses node "${label(b)}"`);
  } else {
    for (const b of g.boxes) {
      const max = b.kind === "actor" ? LIMITS.header : LIMITS.note;
      if (lineCount(b) > max) out.push(`${where}: "${label(b)}" needs ${lineCount(b)} lines, max ${max}`);
    }
    for (const b of g.labels) if (lineCount(b) > LIMITS.msg) out.push(`${where}: message "${label(b)}" needs ${lineCount(b)} lines, max ${LIMITS.msg}`);
  }
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => overlaps(a, b) && out.push(`${where}: "${label(a)}" overlaps "${label(b)}"`)));
  return out;
}

/** Every reason a diagram would draw badly, in either language, on a wide or a narrow screen. Empty when it is clean. */
export function diagramProblems(d: Diagram): string[] {
  const out: string[] = [];
  if (d.kind === "flow") {
    const ids = d.nodes.map((n) => n.id);
    if (new Set(ids).size !== ids.length) out.push("node ids repeat");
    const spots = d.nodes.map((n) => n.at.join(","));
    if (new Set(spots).size !== spots.length) out.push("two nodes share a spot");
    for (const e of d.edges) if (!ids.includes(e.from) || !ids.includes(e.to)) out.push(`edge ${e.from} → ${e.to} names a missing node`);
    if (Math.max(...d.nodes.map((n) => n.at[0])) >= LIMITS.layers) out.push(`more than ${LIMITS.layers} layers`);
    if (Math.max(...d.nodes.map((n) => n.at[1])) >= LIMITS.lanes) out.push(`more than ${LIMITS.lanes} lanes`);
    if (d.nodes.some((n) => n.at[0] < 0 || n.at[1] < 0)) out.push("negative position");
  } else {
    if (d.actors.length < 2 || d.actors.length > LIMITS.actors) out.push(`needs 2 to ${LIMITS.actors} actors`);
    for (const s of d.steps) {
      const ok = (i: number) => Number.isInteger(i) && i >= 0 && i < d.actors.length;
      if (s.kind === "msg" ? !ok(s.from) || !ok(s.to) || s.from === s.to : !ok(s.on)) out.push(`step "${s.label.en}" names a missing actor`);
    }
  }
  if (out.length) return out;
  for (const lang of LANGS) for (const narrow of [false, true]) out.push(...drawingProblems(d, layout(d, lang, narrow), `${lang} ${narrow ? "narrow" : "wide"}`));
  return out;
}
