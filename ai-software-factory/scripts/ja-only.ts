import { Glob } from "bun";
import ts from "typescript";

/**
 * Checks an edit that should touch only Japanese text: `bun scripts/ja-only.ts [git-ref]`.
 * Fails when anything outside a `ja` value differs from the ref. Lists each `ja` value whose numbers, tags, or code changed.
 */
const ref = process.argv[2] ?? "HEAD";
const root = new URL("../", import.meta.url).pathname;

type Parts = { rest: string; ja: string[] };

function split(file: string, text: string): Parts {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const ja: string[] = [];
  let rest = "";
  let at = 0;
  const visit = (n: ts.Node): void => {
    const isJa = (ts.isPropertyAssignment(n) || ts.isJsxAttribute(n)) && n.name.getText(src) === "ja";
    if (!isJa || !n.initializer) return ts.forEachChild(n, visit);
    rest += text.slice(at, n.initializer.getStart(src));
    at = n.initializer.end;
    ja.push(n.initializer.getText(src));
  };
  visit(src);
  return { rest: (rest + text.slice(at)).replace(/\s+/g, " "), ja };
}

const facts = (s: string) => (s.match(/<\/?[A-Za-z][^>]*>|\$\{[^}]*\}|\d[\d,.:]*|`[^`]*`|[A-Za-z][\w./-]{2,}/g) ?? []).sort().join(" ");

let failed = false;
let changed = 0;
for (const file of [...new Glob("src/**/*.{ts,tsx}").scanSync({ cwd: root })].sort()) {
  const shown = Bun.spawnSync(["git", "show", `${ref}:./${file}`], { cwd: root });
  if (shown.exitCode !== 0) continue;
  const before = split(file, shown.stdout.toString());
  const after = split(file, await Bun.file(root + file).text());
  if (before.rest !== after.rest) {
    failed = true;
    console.log(`FAIL ${file}: something outside the Japanese text changed`);
  }
  before.ja.forEach((b, i) => {
    const a = after.ja[i] ?? "";
    if (a !== b) changed++;
    if (facts(a) !== facts(b)) console.log(`look ${file}\n  before ${facts(b)}\n  after  ${facts(a)}`);
  });
}
console.log(`${changed} Japanese texts changed`);
process.exit(failed ? 1 : 0);
