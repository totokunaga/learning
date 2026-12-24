import { readFileSync } from "node:fs";
import { Glob } from "bun";
import ts from "typescript";

/** Checks the student-facing prose rules that a machine can see. Judgment calls stay with the reviewer. */
const ROOT = new URL("../", import.meta.url).pathname;
const JP = "\\u3040-\\u30ff\\u4e00-\\u9fff";

type Rule = { id: string; lang: "en" | "ja"; test: RegExp; fix: string };

const RULES: readonly Rule[] = [
  { id: "dash", lang: "en", test: /—|\s–|–\s/, fix: "use a period or a comma" },
  {
    id: "ai-vocab",
    lang: "en",
    test: /\b(additionally|crucial|delve|enhance[sd]?|foster|landscape|pivotal|showcase[sd]?|testament|underscore[sd]?|vibrant|utilize[sd]?|leverage[sd]?|seamless(ly)?|robust|in order to|it is important to note)\b/i,
    fix: "use the plain word",
  },
  { id: "curly-quote", lang: "en", test: /[“”‘’]/, fix: "use straight quotes" },
  { id: "dash", lang: "ja", test: /—|\s–|–\s/, fix: "句点か読点で区切る" },
  { id: "half-width-punct", lang: "ja", test: new RegExp(`[${JP}][,?!]|[,?!][${JP}]`), fix: "use 、？！" },
  { id: "half-width-paren", lang: "ja", test: new RegExp(`[${JP}]\\((?!\\))`), fix: "use （）" },
  { id: "da-dearu", lang: "ja", test: /(である|のだ)。/, fix: "write in です・ます" },
];

function nameOf(n: ts.Node): string | undefined {
  if (ts.isJsxAttribute(n)) return n.name.getText();
  if (ts.isPropertyAssignment(n)) return n.name.getText().replace(/["']/g, "");
  return undefined;
}

function branch(node: ts.Node): "en" | "ja" | null {
  for (let p = node.parent; p; p = p.parent) {
    const name = nameOf(p);
    if (name === "en" || name === "ja") return name;
  }
  return null;
}

type Problem = { at: string; rule: string; fix: string; text: string };

function lint(file: string): Problem[] {
  const src = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out: Problem[] = [];
  const visit = (node: ts.Node) => {
    const text =
      ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateLiteralToken(node) || ts.isJsxText(node)
        ? node.text
        : undefined;
    const lang = text === undefined ? null : branch(node);
    if (text !== undefined && lang)
      for (const r of RULES)
        if (r.lang === lang && r.test.test(text)) {
          const line = src.getLineAndCharacterOfPosition(node.getStart()).line + 1;
          const m = text.match(r.test)!;
          const from = Math.max(0, (m.index ?? 0) - 30);
          out.push({ at: `${file.replace(ROOT, "")}:${line}`, rule: `${lang}/${r.id}`, fix: r.fix, text: text.slice(from, from + 70).replace(/\s+/g, " ") });
        }
    if ((ts.isJsxElement(node) || ts.isJsxFragment(node)) && branch(node) === "en") {
      const kids = node.children;
      const isTag = (k: ts.Node | undefined) => !!k && (ts.isJsxElement(k) || ts.isJsxSelfClosingElement(k));
      kids.forEach((k, i) => {
        if (!ts.isJsxText(k) || k.containsOnlyTriviaWhiteSpaces) return;
        const glued = (isTag(kids[i + 1]) && /[\w,.;:)!?]\s*\n\s*$/.test(k.text)) || (isTag(kids[i - 1]) && /^\s*\n\s*[\w(]/.test(k.text));
        if (glued) {
          const line = src.getLineAndCharacterOfPosition(k.getStart()).line + 1;
          out.push({ at: `${file.replace(ROOT, "")}:${line}`, rule: "en/jsx-lost-space", fix: 'JSX drops this line break; add {" "}', text: k.text.trim().slice(-50) });
        }
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(src);
  return out;
}

const files = [...new Glob("src/**/*.{ts,tsx}").scanSync({ cwd: ROOT, absolute: true })].filter((f) => !f.endsWith(".test.ts"));
const problems = files.sort().flatMap(lint);
for (const p of problems) console.log(`${p.at}  ${p.rule.padEnd(22)} ${p.fix.padEnd(26)} ${p.text}`);
console.log(problems.length ? `\n${problems.length} prose problems` : "prose: all rules pass");
process.exit(problems.length ? 1 : 0);
