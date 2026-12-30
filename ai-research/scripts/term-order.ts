/**
 * Lists glossary terms that a page's English prose uses as plain text before the page that explains them.
 * A hit is a place to add `<Term id="...">`, explain the word, or reword. Some hits are ordinary English
 * ("model", "step"), so read each one. Run: `bun scripts/term-order.ts [phase]`.
 */
import { readFileSync } from "node:fs";
import ts from "typescript";
import { entries } from "../src/courses";
import { GLOSSARY } from "../src/glossary";

const ROOT = new URL("../", import.meta.url).pathname;
const order = new Map(entries.map((e, i) => [e.hash, i]));
const only = process.argv[2];
/** Glossary entries whose English name is also an everyday word, so plain uses are not a problem. */
const EVERYDAY = new Set(["model", "value", "loss", "parameter", "state", "weight", "batch", "quantizationScale", "divergence", "step", "layer", "query", "key", "head", "agent", "action", "reward", "policy", "environment", "label", "feature", "sample", "inference", "checkpoint", "decoding", "sampling", "languageModel", "llm", "gpu"]);

const names = Object.entries(GLOSSARY).flatMap(([id, g]) => {
  if (EVERYDAY.has(id)) return [];
  const home = order.get(g.home);
  if (home === undefined) return [];
  const full = g.term.en.replace(/\s*\(.*?\)\s*/g, " ").trim();
  const inner = [...g.term.en.matchAll(/\((.*?)\)/g)].map((m) => m[1]!);
  return [full, ...inner].filter((n) => n.length > 2).map((name) => {
    const acronym = /^[A-Z0-9@-]+$/.test(name) || /[A-Z].*[A-Z]/.test(name);
    const re = new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(s|es)?(?![\\w-])`, acronym ? "" : "i");
    return { id, name, home, re };
  });
});

/** English text outside `<Term>` and links in a lesson file. A link to the term's page already points the student there. */
function proseOf(file: string): string[] {
  const src = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out: string[] = [];
  const inEn = (n: ts.Node) => {
    for (let p = n.parent; p; p = p.parent) {
      if (ts.isJsxElement(p) && ["Term", "a"].includes(p.openingElement.tagName.getText())) return false;
      if ((ts.isJsxAttribute(p) || ts.isPropertyAssignment(p)) && p.name.getText().replace(/["']/g, "") === "en") return true;
      if ((ts.isJsxAttribute(p) || ts.isPropertyAssignment(p)) && p.name.getText().replace(/["']/g, "") === "ja") return false;
    }
    return false;
  };
  const visit = (n: ts.Node) => {
    if ((ts.isJsxText(n) || ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && inEn(n)) out.push(n.text);
    ts.forEachChild(n, visit);
  };
  visit(src);
  return out;
}

let hits = 0;
for (const [i, e] of entries.entries()) {
  if (only && e.lesson.id !== only) continue;
  const file = `${ROOT}src/courses/${e.hash}/Lesson.tsx`;
  const text = proseOf(file).join(" ").replace(/\s+/g, " ");
  /** A term the page links somewhere already has its pop-up. */
  const seen = new Set<string>([...readFileSync(file, "utf8").matchAll(/<Term id="(\w+)"/g)].map((m) => m[1]!));
  for (const n of names) {
    if (n.home <= i || seen.has(n.id)) continue;
    const m = text.match(n.re);
    if (!m) continue;
    seen.add(n.id);
    hits++;
    const at = m.index!;
    console.log(`${e.hash.padEnd(28)} ${n.id.padEnd(22)} home ${entries[n.home]!.hash.padEnd(26)} …${text.slice(Math.max(0, at - 40), at + 50)}…`);
  }
}
console.log(`${hits} terms used before their page`);
