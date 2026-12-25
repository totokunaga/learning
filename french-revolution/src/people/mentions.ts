import { dirname, join } from "node:path";
import ts from "typescript";
import { LANGS, type Lang } from "../i18n";
import { ALIASES } from "./aliases";
import type { PersonId } from "./people";

/** A range of a file's source text, as offsets. */
export type Span = { readonly start: number; readonly end: number };

/** One of a person's names in the prose of a file. Prose is JSX text or a string attribute inside `<T en=… ja=…>`. */
export type Mention = Span & {
  readonly person: PersonId;
  readonly lang: Lang;
  /** It already sits inside `<Who id={person}>`. */
  readonly wrapped: boolean;
  /** What holds the name: a run of JSX text, or a string attribute such as `en="…"`, quotes included. */
  readonly host: Span & { readonly kind: "text" | "attr" };
};

/** A `<Who>` element: its `id`, the branch it sits in (null outside a `<T>`), and its text with JSX whitespace collapsed. */
export type WhoTag = { readonly id: string; readonly lang: Lang | null; readonly text: string; readonly start: number };

/**
 * The text one branch of a `<T>` shows, such as its `en`, with whitespace collapsed. An expression that is not a string,
 * and an element a `<Who>` cannot go inside, read as "¦", so that no name runs across them.
 */
export type Branch = { readonly lang: Lang; readonly text: string; readonly start: number };

/** What one file holds. `renders` lists each element whose component the file imports from a relative path. */
export type FileScan = {
  readonly branches: readonly Branch[];
  readonly mentions: readonly Mention[];
  readonly whos: readonly WhoTag[];
  readonly renders: readonly { readonly at: number; readonly module: string }[];
};

/** A mention, or a branch, and the file it is in. */
export type Located<T = Mention> = T & { readonly file: string };

/** A name must not continue a longer word: no letter next to it in English, and no katakana, ・ or ＝ in Japanese. */
const EDGE: Record<Lang, string> = { en: "\\p{L}\\p{M}\\p{N}", ja: "\\u30A0-\\u30FF\\u31F0-\\u31FF\\uFF66-\\uFF9F＝" };

/** Elements a focusable `<Who>` cannot go inside: controls, links, and SVG. */
const NO_WHO = new Set(["a", "button", "g", "label", "option", "select", "svg", "text", "textarea", "tspan"]);

const collapse = (s: string) => s.replace(/\s+/g, " ");
const isLang = (s: string): s is Lang => (LANGS as readonly string[]).includes(s);

/**
 * Finds any of `forms` as a whole name. At any one position the longest form wins, so "Lucien Bonaparte" beats
 * "Bonaparte". A space in a form matches a line break too.
 */
export function formsPattern(forms: Iterable<string>, lang: Lang): RegExp {
  const sorted = [...forms].sort((a, b) => b.length - a.length).map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"));
  const edge = EDGE[lang];
  return new RegExp(`(?<![${edge}])(?:${sorted.join("|")})(?![${edge}])`, "gu");
}

function matcher(lang: Lang) {
  const owner = new Map<string, PersonId>();
  for (const [id, forms] of Object.entries(ALIASES) as [PersonId, (typeof ALIASES)[PersonId]][])
    for (const form of forms[lang]) {
      const other = owner.get(form);
      if (other) throw new Error(`"${form}" is a name of both ${other} and ${id}`);
      owner.set(form, id);
    }
  return { re: formsPattern(owner.keys(), lang), owner };
}
const MATCHERS = Object.fromEntries(LANGS.map((l) => [l, matcher(l)])) as Record<Lang, ReturnType<typeof matcher>>;

function names(text: string, lang: Lang) {
  const { re, owner } = MATCHERS[lang];
  return [...text.matchAll(re)].map((m) => ({ person: owner.get(collapse(m[0]))!, start: m.index, end: m.index + m[0].length }));
}

const tagOf = (el: ts.JsxOpeningLikeElement) => el.tagName.getText();

/** The language of the `<T>` attribute a node sits in, or null when the first attribute above it is not one. */
function branchOf(node: ts.Node): Lang | null {
  for (let p = node.parent; p; p = p.parent)
    if (ts.isJsxAttribute(p)) {
      const name = p.name.getText();
      return isLang(name) && tagOf(p.parent.parent) === "T" ? name : null;
    }
  return null;
}

function blocked(node: ts.Node): boolean {
  for (let p = node.parent; p; p = p.parent) if (ts.isJsxElement(p) && NO_WHO.has(tagOf(p.openingElement))) return true;
  return false;
}

function idOf(el: ts.JsxOpeningLikeElement): string {
  const a = el.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "id");
  return a && ts.isJsxAttribute(a) && a.initializer && ts.isStringLiteral(a.initializer) ? a.initializer.text : "";
}

function enclosingWho(node: ts.Node): string | null {
  for (let p = node.parent; p; p = p.parent) if (ts.isJsxElement(p) && tagOf(p.openingElement) === "Who") return idOf(p.openingElement);
  return null;
}

function textOf(node: ts.Node): string {
  if (ts.isJsxText(node)) return node.getFullText();
  let s = "";
  node.forEachChild((c) => void (s += textOf(c)));
  return s;
}

const BREAK = " ¦ ";

/** What a `<T>` branch shows, for `Branch`. */
function shown(node: ts.Node): string {
  if (ts.isJsxText(node)) return node.getFullText();
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isJsxExpression(node)) return node.expression ? shown(node.expression) : "";
  if (ts.isParenthesizedExpression(node)) return shown(node.expression);
  if (ts.isJsxElement(node)) return NO_WHO.has(tagOf(node.openingElement)) ? BREAK : node.children.map(shown).join("");
  if (ts.isJsxFragment(node)) return node.children.map(shown).join("");
  return BREAK;
}

/** The names in one file's prose, its `<Who>` elements, and the components it renders from relative imports, in source order. */
export function scanFile(source: string): FileScan {
  const file = ts.createSourceFile("file.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imported = new Map<string, string>();
  for (const s of file.statements) {
    if (!ts.isImportDeclaration(s) || !ts.isStringLiteral(s.moduleSpecifier)) continue;
    const module = s.moduleSpecifier.text;
    if (!module.startsWith(".") || module.endsWith(".css")) continue;
    const clause = s.importClause;
    if (clause?.name) imported.set(clause.name.text, module);
    if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings))
      for (const e of clause.namedBindings.elements) imported.set(e.name.text, module);
  }

  const mentions: Mention[] = [];
  const branches: Branch[] = [];
  const whos: WhoTag[] = [];
  const renders: { at: number; module: string }[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) {
      const lang = branchOf(node);
      if (lang && !blocked(node)) {
        const who = enclosingWho(node);
        const host = { kind: "text", start: node.pos, end: node.end } as const;
        for (const n of names(node.getFullText(), lang))
          mentions.push({ person: n.person, lang, start: node.pos + n.start, end: node.pos + n.end, wrapped: who === n.person, host });
      }
    }
    if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText();
      if (isLang(name) && tagOf(node.parent.parent) === "T" && !blocked(node)) {
        branches.push({ lang: name, text: collapse(shown(node.initializer)).trim(), start: node.initializer.getStart() });
        if (ts.isStringLiteral(node.initializer)) {
          const lit = node.initializer;
          const host = { kind: "attr", start: lit.getStart(), end: lit.end } as const;
          for (const n of names(source.slice(host.start + 1, host.end - 1), name))
            mentions.push({ person: n.person, lang: name, start: host.start + 1 + n.start, end: host.start + 1 + n.end, wrapped: false, host });
        }
      }
    }
    if (ts.isJsxElement(node) && tagOf(node.openingElement) === "Who")
      whos.push({ id: idOf(node.openingElement), lang: branchOf(node), text: collapse(textOf(node)).trim(), start: node.getStart() });
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const module = imported.get(tagOf(node));
      if (module) renders.push({ at: node.getStart(), module });
    }
    node.forEachChild(visit);
  };
  visit(file);
  return { branches, mentions, whos, renders };
}

/**
 * What `pick` takes from each file a lesson renders, in the order the lesson shows it. The lesson's file reads top to
 * bottom, and each component it renders from a relative import, such as `<HarvestStage />`, adds its own items at that
 * point, read the same way. `read` returns a file's source, or undefined when there is no such file.
 */
function inLesson<T extends { readonly start: number }>(entry: string, read: (file: string) => string | undefined, pick: (scan: FileScan) => readonly T[]): Located<T>[] {
  const out: Located<T>[] = [];
  const seen = new Set<string>();
  const scans = new Map<string, FileScan | null>();
  const scan = (file: string) => {
    if (!scans.has(file)) {
      const source = read(file);
      scans.set(file, source === undefined ? null : scanFile(source));
    }
    return scans.get(file)!;
  };
  const walk = (file: string, stack: readonly string[]) => {
    const found = stack.includes(file) ? null : scan(file);
    if (!found) return;
    const steps = [...pick(found).map((m) => ({ at: m.start, m })), ...found.renders.map((r) => ({ at: r.at, r }))].sort((a, b) => a.at - b.at);
    for (const step of steps) {
      if ("r" in step) walk(join(dirname(file), `${step.r.module}.tsx`), [...stack, file]);
      else if (!seen.has(`${file}:${step.at}`)) {
        seen.add(`${file}:${step.at}`);
        out.push({ ...step.m, file });
      }
    }
  };
  walk(entry, []);
  return out;
}

/** The names a lesson shows, in the order it renders them. */
export const lessonMentions = (entry: string, read: (file: string) => string | undefined) => inLesson(entry, read, (s) => s.mentions);

/** The `<T>` branches a lesson shows, in the order it renders them. */
export const lessonBranches = (entry: string, read: (file: string) => string | undefined) => inLesson(entry, read, (s) => s.branches);

/** The first mention of each person in each language, keeping the order of `mentions`. */
export function firstMentions<M extends Mention>(mentions: readonly M[]): M[] {
  const firsts = new Map<string, M>();
  for (const m of mentions) if (!firsts.has(`${m.person} ${m.lang}`)) firsts.set(`${m.person} ${m.lang}`, m);
  return [...firsts.values()];
}

/** Text that reads the same as JSX children: no line breaks, and `{ } < >` as expressions. */
const asJsxText = (s: string) => s.replace(/\s*\n\s*/g, " ").replace(/[{}<>]/g, (c) => `{"${c}"}`);

/**
 * Wraps each mention in `<Who id=…>`. A string attribute becomes JSX first, so `en="Necker wrote"` turns into
 * `en={<><Who id="necker">Necker</Who> wrote</>}`. A name at the start or end of a line keeps the space that the line
 * break gave it. Adds `import { Who } from whoModule` when the file has no such import.
 */
export function wrapMentions(source: string, targets: readonly Mention[], whoModule: string): string {
  const edits: { start: number; end: number; text: string }[] = [];
  const tag = (m: Mention, inner: string) => `<Who id="${m.person}">${inner}</Who>`;

  for (const m of targets.filter((t) => t.host.kind === "text")) {
    const before = source.slice(m.host.start, m.start).match(/\S(\s*\n\s*)$/)?.[1];
    const after = /^\s*\n\s*\S/.test(source.slice(m.end, m.host.end));
    const start = before === undefined ? m.start : m.start - before.length;
    const text = `${before === undefined ? "" : `{" "}${before}`}${tag(m, source.slice(m.start, m.end))}${after ? `{" "}` : ""}`;
    edits.push({ start, end: m.end, text });
  }

  const byAttr = new Map<number, Mention[]>();
  for (const t of targets) if (t.host.kind === "attr") byAttr.set(t.host.start, [...(byAttr.get(t.host.start) ?? []), t]);
  for (const group of byAttr.values()) {
    const { host } = group[0]!;
    let at = host.start + 1;
    let jsx = "";
    for (const m of [...group].sort((a, b) => a.start - b.start)) {
      jsx += asJsxText(source.slice(at, m.start)) + tag(m, source.slice(m.start, m.end));
      at = m.end;
    }
    edits.push({ start: host.start, end: host.end, text: `{<>${jsx}${asJsxText(source.slice(at, host.end - 1))}</>}` });
  }

  if (edits.length && !/import\s*\{[^}]*\bWho\b[^}]*\}\s*from/.test(source)) {
    const file = ts.createSourceFile("file.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const imports = file.statements.filter(ts.isImportDeclaration).reverse();
    const spec = (i: ts.ImportDeclaration) => (i.moduleSpecifier as ts.StringLiteral).text;
    const after = imports.find((i) => spec(i).includes("components/")) ?? imports.find((i) => !spec(i).endsWith(".css"));
    const at = after?.end ?? 0;
    edits.push({ start: at, end: at, text: `${after ? "\n" : ""}import { Who } from "${whoModule}";${after ? "" : "\n"}` });
  }

  return edits.sort((a, b) => b.start - a.start).reduce((s, e) => s.slice(0, e.start) + e.text + s.slice(e.end), source);
}
