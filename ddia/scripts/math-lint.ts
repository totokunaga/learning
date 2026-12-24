import { readFileSync } from "node:fs";
import { Glob } from "bun";
import ts from "typescript";
import { splitMath } from "../src/components/math/split";

/**
 * Finds arithmetic written as plain text in interview answers, which belongs in KaTeX math: `\( … \)` inline or `\[ … \]` on its own line.
 * Usage: `bun scripts/math-lint.ts [lesson ...]`. With no lessons it checks every one.
 */
const ROOT = new URL("../", import.meta.url).pathname;
const BARE: readonly [RegExp, string][] = [
  [/\d\s*\^\s*[\d({]/, "a power such as 0.99^100"],
  [/[÷×≈√∑]/, "a math symbol"],
  [/\d\s*[*/]\s*\d/, "a product or quotient such as 1e9/400"],
  [/\d\s*=\s*\d/, "an equation"],
  [/\d[\d,.]*\s*(?:[a-zA-Z]+\s+){0,2}(?:divided by|times|multiplied by|minus)\s+\d/i, "arithmetic in words"],
];

const lessons = process.argv.slice(2);
const files = [...new Glob("src/courses/*/*/interview.ts").scanSync({ cwd: ROOT, absolute: true })]
  .filter((f) => lessons.length === 0 || lessons.some((l) => f.includes(`/${l}/interview.ts`)))
  .sort();

const problems: string[] = [];
for (const file of files) {
  const src = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node) => {
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && ts.isPropertyAssignment(node.parent) && ["en", "ja"].includes(node.parent.name.getText())) {
      for (const seg of splitMath(node.text)) {
        if (seg.kind !== "text") continue;
        for (const [re, what] of BARE) {
          const m = seg.text.match(re);
          if (!m) continue;
          const line = src.getLineAndCharacterOfPosition(node.getStart()).line + 1;
          const at = m.index ?? 0;
          problems.push(`${file.replace(ROOT, "")}:${line}  ${what} outside math: …${seg.text.slice(Math.max(0, at - 25), at + 35)}…`);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(src);
}
for (const p of problems) console.log(p);
console.log(problems.length ? `\n${problems.length} formulas written as plain text` : "math: every formula is typeset");
process.exit(problems.length ? 1 : 0);
