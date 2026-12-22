/**
 * Block layout for the page's body, using the default sizes browsers give these tags in the HTML
 * standard's rendering section: body margin 8px, h1 at 2em with 0.67em margins, p with 1em margins.
 * Lengths are CSS pixels.
 *
 * Simplified: every Latin character is 0.6em wide and every Japanese character 1em, as in a
 * monospace font, lines are 1.2em tall, and only the h1 and p elements make boxes.
 */

export type Tag = "h1" | "p";
export type Block = { readonly tag: Tag; readonly text: string };

export const STYLE: Readonly<Record<Tag, { readonly em: number; readonly margin: number }>> = {
  h1: { em: 2, margin: 0.67 },
  p: { em: 1, margin: 1 },
};
export const BODY_MARGIN = 8;
export const LINE_HEIGHT = 1.2;

export type LineBox = { readonly text: string; readonly y: number; readonly width: number };
export type BlockBox = {
  readonly tag: Tag;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly fontSize: number;
  readonly lines: readonly LineBox[];
  /** True when a word is too long for the line and sticks out past the box. */
  readonly overflow: boolean;
};

const WIDE = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/u;

export const charWidth = (c: string, size: number) => (WIDE.test(c) ? 1 : 0.6) * size;
export const textWidth = (s: string, size: number) => [...s].reduce((w, c) => w + charWidth(c, size), 0);

/** Greedy line breaking. Latin words break at spaces. Japanese can break between any two characters. */
export function breakLines(text: string, maxWidth: number, size: number): readonly string[] {
  const units = text.match(/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]|[^\s\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+|\s+/gu) ?? [];
  const lines: string[] = [];
  let line = "";
  let space = false;
  for (const u of units) {
    if (/^\s+$/.test(u)) {
      space = line !== "";
      continue;
    }
    const candidate = line + (space ? " " : "") + u;
    if (line === "" || textWidth(candidate, size) <= maxWidth) line = candidate;
    else {
      lines.push(line);
      line = u;
    }
    space = false;
  }
  if (line !== "" || lines.length === 0) lines.push(line);
  return lines;
}

export function layout(blocks: readonly Block[], viewport: { readonly width: number; readonly fontSize: number }) {
  const x = BODY_MARGIN;
  const width = viewport.width - 2 * BODY_MARGIN;
  const boxes: BlockBox[] = [];
  let y = 0;
  let margin = BODY_MARGIN;
  for (const b of blocks) {
    const size = STYLE[b.tag].em * viewport.fontSize;
    const m = STYLE[b.tag].margin * size;
    y += Math.max(margin, m);
    const lineHeight = LINE_HEIGHT * size;
    const lines = breakLines(b.text, width, size).map((text, i) => ({ text, y: y + i * lineHeight, width: textWidth(text, size) }));
    const height = lines.length * lineHeight;
    boxes.push({ tag: b.tag, x, y, width, height, fontSize: size, lines, overflow: lines.some((l) => l.width > width + 0.01) });
    y += height;
    margin = m;
  }
  return { boxes, height: y + Math.max(margin, BODY_MARGIN) } as const;
}
