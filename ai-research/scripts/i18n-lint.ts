import { readFileSync } from "node:fs";
import { Glob } from "bun";
import ts from "typescript";

const ROOT = new URL("../", import.meta.url).pathname;
const PROSE = /[a-z]{3,}/;
const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;
const CSS_VALUE = /var\(--|color-mix\(|-gradient\(|\b\d*\.?\d+(px|rem|em|ms|s|%|deg|fr)\b/;
const PROPER_NOUNS = new Set(["Wikimedia Commons", "etcd"]);
/** A product or system name such as PostgreSQL or Protocol Buffers reads the same in both languages. */
const isName = (text: string) => PROPER_NOUNS.has(text.trim()) || text.trim().split(/\s+/).every((w) => /[A-Z0-9]/.test(w));
const isProse = (text: string) => PROSE.test(text) && !JAPANESE.test(text) && !PROPER_NOUNS.has(text.trim());
/** Three.js shader chunks are GLSL source, not prose. */
const GLSL = /#include </;
const SENTENCE = /[A-Za-z]{2,}[,.]? +[A-Za-z]{2,}[,.]? +[A-Za-z]{2,}/;
/** Japanese textbooks give a term's English original in full-width parentheses: 信用割り当て問題（credit assignment problem）. */
const GLOSS = /（[\x20-\x7e]+）/g;
/** I18N.md fixes these spellings and terms; each pattern is a form it replaced. */
const PREFERRED: readonly [RegExp, string][] = [
  [/むだ(?!け)/, "無駄"],
  [/しくみ/, "仕組み"],
  [/くり返/, "繰り返"],
  [/くわし/, "詳し"],
  [/まちが/, "間違"],
  [/こわれ/, "壊れ"],
  [/トークナイザ(?!ー)/, "トークナイザー"],
  [/モーメンタム/, "モメンタム"],
  [/コンピューター/, "コンピュータ"],
  [/チャンネル/, "チャネル"],
  [/層正規化/, "レイヤー正規化"],
  [/バッチの大きさ/, "バッチサイズ"],
  [/語彙の大きさ/, "語彙サイズ"],
  [/自己アテンション/, "セルフアテンション"],
  [/負例サンプリング/, "ネガティブサンプリング"],
  [/文脈つき埋め込み/, "文脈化埋め込み"],
  [/準備運転/, "ウォームアップ"],
  [/歩幅|ステップの大きさ/, "ステップ幅"],
  [/作りもの|作り物/, "架空"],
  [/固定された重み|重みを固定/, "凍結"],
  [/オールリデュース|オールギャザー|リデューススキャッタ/, "All-Reduce"],
];
const TEXT_ATTRS = new Set(["aria-label", "alt", "title", "placeholder"]);

type Problem = { file: string; line: number; rule: string; text: string };

function nameOf(n: ts.Node | undefined): string | undefined {
  if (!n) return undefined;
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

function exempt(node: ts.Node): boolean {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p)) return true;
    if (ts.isNewExpression(p) && p.expression.getText() === "Error") return true;
    if (ts.isCallExpression(p) && /^console\./.test(p.expression.getText())) return true;
    if (ts.isJsxAttribute(p) && ["className", "style", "tex", "code"].includes(p.name.getText())) return true;
    if (ts.isPropertyAssignment(p) && ["file", "id", "src", "home", "tex", "code", "work", "url"].includes(nameOf(p)!)) return true;
    if (ts.isTypeNode(p)) return true;
  }
  return false;
}

function literalText(n: ts.Expression | undefined): string | undefined {
  if (!n) return undefined;
  if (ts.isJsxExpression(n as ts.Node)) return literalText((n as unknown as ts.JsxExpression).expression);
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  if (ts.isTemplateExpression(n)) return n.getText();
  return undefined;
}

function lint(file: string): Problem[] {
  const src = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out: Problem[] = [];
  const report = (node: ts.Node, rule: string, text: string) =>
    out.push({ file: file.replace(ROOT, ""), line: src.getLineAndCharacterOfPosition(node.getStart()).line + 1, rule, text: text.trim().slice(0, 80) });

  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) && isProse(node.text) && !branch(node)) report(node, "jsx-text", node.text);

    if (ts.isJsxAttribute(node) && TEXT_ATTRS.has(node.name.getText()) && node.initializer && ts.isStringLiteral(node.initializer) && isProse(node.initializer.text) && !branch(node))
      report(node, "text-attr", node.initializer.text);

    if (ts.isObjectLiteralExpression(node)) {
      const get = (k: string) => node.properties.find((p) => nameOf(p) === k) as ts.PropertyAssignment | undefined;
      const en = literalText(get("en")?.initializer), ja = literalText(get("ja")?.initializer);
      if (en !== undefined && en === ja && isProse(en) && !isName(en)) report(node, "untranslated-pair", en);
    }
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const attr = (k: string) => node.attributes.properties.find((p) => nameOf(p) === k) as ts.JsxAttribute | undefined;
      const en = literalText(attr("en")?.initializer as ts.Expression), ja = literalText(attr("ja")?.initializer as ts.Expression);
      if (en !== undefined && en === ja && isProse(en) && !isName(en)) report(node, "untranslated-pair", en);
    }

    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && SENTENCE.test(branch(node) === "ja" ? node.text.replace(GLOSS, "") : node.text) && !CSS_VALUE.test(node.text) && !GLSL.test(node.text) && branch(node) !== "en" && !exempt(node))
      report(node, branch(node) === "ja" ? "english-in-ja" : "english-sentence", node.text);

    if ((ts.isJsxText(node) || ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && branch(node) === "ja")
      for (const [re, word] of PREFERRED) if (re.test(node.text)) report(node, `use-${word}`, node.text);

    ts.forEachChild(node, visit);
  };
  visit(src);
  return out;
}

const files = [...new Glob("src/**/*.{ts,tsx}").scanSync({ cwd: ROOT, absolute: true })].filter(
  /** `*.check.ts` holds checks that only tests run, and their messages are for authors, not students. */
  (f) => !f.endsWith(".test.ts") && !f.endsWith(".check.ts") && !f.endsWith("/i18n.tsx"),
);
const problems = files.sort().flatMap(lint);
for (const p of problems) console.log(`${p.file}:${p.line}  ${p.rule.padEnd(18)} ${p.text}`);
const byFile = Object.entries(Object.groupBy(problems, (p) => p.file)).map(([f, ps]) => `${ps!.length.toString().padStart(4)}  ${f}`);
console.log(problems.length ? `\n${problems.length} i18n problems\n${byFile.join("\n")}` : "i18n: all text is bilingual");
process.exit(problems.length ? 1 : 0);
