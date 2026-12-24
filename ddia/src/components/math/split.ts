/** A piece of an answer string. `\( … \)` is inline math and `\[ … \]` is math on its own line, both in KaTeX syntax. */
export type Segment = { kind: "text"; text: string } | { kind: "math"; tex: string; display: boolean };

const MATH = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;

export function splitMath(s: string): Segment[] {
  const out: Segment[] = [];
  let at = 0;
  for (const m of s.matchAll(MATH)) {
    if (m.index > at) out.push({ kind: "text", text: s.slice(at, m.index) });
    out.push(m[1] !== undefined ? { kind: "math", tex: m[1].trim(), display: true } : { kind: "math", tex: m[2]!.trim(), display: false });
    at = m.index + m[0].length;
  }
  if (at < s.length) out.push({ kind: "text", text: s.slice(at) });
  return out;
}
