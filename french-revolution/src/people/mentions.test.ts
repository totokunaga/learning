import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { LANGS, type Lang } from "../i18n";
import { ALIASES } from "./aliases";
import { firstMentions, lessonMentions, scanFile, wrapMentions, type Mention } from "./mentions";
import type { PersonId } from "./people";

const SRC = join(__dirname, "..");
const read = (file: string) => (existsSync(file) ? readFileSync(file, "utf8") : undefined);
const where = (file: string, at: number) => `${relative(SRC, file)}:${read(file)!.slice(0, at).split("\n").length}`;

const found = (source: string, ms: readonly Mention[]) => ms.map((m) => [m.person, m.lang, source.slice(m.start, m.end), m.wrapped]);
const t = (en: string, ja = "日本語") => `<T en={<>${en}</>} ja={<>${ja}</>} />`;

/** The text a student reads in one language: the source compiled as JSX, with `<T>` picking `lang` and `<Who>` showing its name. */
function rendered(source: string, lang: Lang): string {
  const flat = (x: unknown): string => (Array.isArray(x) ? x.map(flat).join("") : x == null || x === false ? "" : String(x));
  const React = {
    Fragment: "fragment",
    createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) =>
      typeof type === "function" ? type({ ...props, children }) : flat(children),
  };
  const T = (p: Record<Lang, unknown>) => flat(p[lang]);
  const Who = (p: { children: unknown }) => flat(p.children);
  const js = ts.transpileModule(`exports.out = <>${source.replace(/^import .*$/gm, "")}</>;`, {
    compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports: { out?: string } = {};
  new Function("exports", "React", "T", "Who", js)(exports, React, T, Who);
  return exports.out!;
}

describe("scanFile", () => {
  it("finds a name in each branch of a <T>, with its offsets", () => {
    const source = t("Then Robespierre spoke.", "そしてロベスピエールが話した。");
    expect(found(source, scanFile(source).mentions)).toEqual([
      ["robespierre", "en", "Robespierre", false],
      ["robespierre", "ja", "ロベスピエール", false],
    ]);
  });

  it("reads a longer name before a shorter one inside it", () => {
    const source = `<T en="Lucien Bonaparte saw Napoleon Bonaparte, then Bonaparte. Louis XVII was the son of Louis XVI." ja="リュシアン・ボナパルトとボナパルト、ルイ17世とルイ16世" />`;
    expect(found(source, scanFile(source).mentions)).toEqual([
      ["lucien-bonaparte", "en", "Lucien Bonaparte", false],
      ["napoleon", "en", "Napoleon Bonaparte", false],
      ["napoleon", "en", "Bonaparte", false],
      ["louis-xvii", "en", "Louis XVII", false],
      ["louis-xvi", "en", "Louis XVI", false],
      ["lucien-bonaparte", "ja", "リュシアン・ボナパルト", false],
      ["napoleon", "ja", "ボナパルト", false],
      ["louis-xvii", "ja", "ルイ17世", false],
      ["louis-xvi", "ja", "ルイ16世", false],
    ]);
  });

  it("reads a name across a line break", () => {
    const source = t("were not peacemakers. Jean-Lambert\n      Tallien, Paul Barras");
    expect(found(source, scanFile(source).mentions)).toEqual([
      ["tallien", "en", "Jean-Lambert\n      Tallien", false],
      ["barras", "en", "Paul Barras", false],
    ]);
  });

  it("never reads a name inside a longer word", () => {
    const source = t("Hébertists, the Napoleonic Code, Dantonesque", "マラリアとマラーとマラ、ド・ソントナ");
    expect(found(source, scanFile(source).mentions)).toEqual([
      ["marat", "ja", "マラー", false],
      ["marat", "ja", "マラ", false],
    ]);
  });

  it("leaves out data tables, text outside <T>, and controls, links and SVG text", () => {
    const source = `
      const DATA = { en: "Robespierre", ja: "ロベスピエール" };
      <Stage title={{ en: "Danton", ja: "ダントン" }}>
        <p>Marat</p>
        <T en={<button>Necker</button>} ja={<a href="#x">ネッケル</a>} />
        <label><T en="Barras" ja="バラス" /></label>
        <svg><text><T en="Carnot" ja="カルノー" /></text></svg>
        <T en={\`Bonaparte \${x}\`} ja="ボナパルト" />
      </Stage>`;
    expect(found(source, scanFile(source).mentions)).toEqual([["napoleon", "ja", "ボナパルト", false]]);
  });

  it("counts a name as wrapped only inside a <Who> with its own id", () => {
    const source = t(`<Who id="marat">Marat</Who> and <strong><Who id="danton">Robespierre</Who></strong>`);
    const scan = scanFile(source);
    expect(found(source, scan.mentions)).toEqual([
      ["marat", "en", "Marat", true],
      ["robespierre", "en", "Robespierre", false],
    ]);
    expect(scan.whos.map((w) => [w.id, w.lang, w.text])).toEqual([
      ["marat", "en", "Marat"],
      ["danton", "en", "Robespierre"],
    ]);
  });
});

describe("lessonMentions", () => {
  it("reads a rendered component's names where the lesson renders it", () => {
    const files: Record<string, string> = {
      "/c/Lesson.tsx": `import { Map } from "./topic/Map";\nimport { Note } from "../../components/Note";\n<>${t("Danton")}<Map /><Note />${t("Marat and Danton")}</>`,
      "/c/topic/Map.tsx": t("Robespierre at the map", "地図のマラ"),
    };
    const order = lessonMentions("/c/Lesson.tsx", (f) => files[f]).map((m) => `${m.person} ${m.lang} ${m.file}`);
    expect(order).toEqual([
      "danton en /c/Lesson.tsx",
      "robespierre en /c/topic/Map.tsx",
      "marat ja /c/topic/Map.tsx",
      "marat en /c/Lesson.tsx",
      "danton en /c/Lesson.tsx",
    ]);
  });

  it("keeps the first mention of each person in each language", () => {
    const source = t("Danton, Marat, Danton", "マラとダントン");
    expect(found(source, firstMentions(scanFile(source).mentions))).toEqual([
      ["danton", "en", "Danton", false],
      ["marat", "en", "Marat", false],
      ["marat", "ja", "マラ", false],
      ["danton", "ja", "ダントン", false],
    ]);
  });
});

describe("wrapMentions", () => {
  const wrapAll = (source: string) => wrapMentions(source, scanFile(source).mentions, "../components/Who");

  it.each([
    ["mid-line", t("Then Robespierre spoke.", "そしてロベスピエールが話した。")],
    ["at the start of a line", t("newly married to\n      Joséphine de Beauharnais, took over")],
    ["at the end of a line", t("In 1796 Bonaparte\n      took over the Army of Italy")],
    ["across a line break", t("were not peacemakers. Jean-Lambert\n      Tallien, Paul Barras")],
    ["inside <strong>", t("His wife, <strong>Marie Antoinette</strong>, was")],
    ["in a string attribute", `<T en="Bailly met Lafayette <then> {x}" ja="バイイとラファイエット" />`],
  ])("wraps a name %s and changes no word a student reads", (_, source) => {
    const out = wrapAll(source);
    for (const lang of LANGS) expect(rendered(out, lang)).toBe(rendered(source, lang));
    expect(scanFile(out).mentions.length).toBe(scanFile(source).mentions.length);
    expect(scanFile(out).mentions.every((m) => m.wrapped)).toBe(true);
  });

  it("imports Who once, after the other component imports", () => {
    const source = `import { T } from "../i18n";\nimport { Callout } from "../components/ui";\nimport "./X.css";\n${t("Marat")}`;
    const out = wrapAll(source);
    expect(out.split("\n").slice(0, 4)).toEqual([
      `import { T } from "../i18n";`,
      `import { Callout } from "../components/ui";`,
      `import { Who } from "../components/Who";`,
      `import "./X.css";`,
    ]);
    expect(wrapAll(out.replace("Marat</Who>", "Marat</Who>, Danton")).match(/import \{ Who \}/g)).toHaveLength(1);
  });
});

describe("aliases", () => {
  it("reads every name of every person as that person, whole", () => {
    for (const [id, forms] of Object.entries(ALIASES) as [PersonId, (typeof ALIASES)[PersonId]][])
      for (const lang of LANGS)
        for (const form of forms[lang]) {
          const source = `<T ${lang}="${form}" />`;
          expect(found(source, scanFile(source).mentions), `${id}: ${form}`).toEqual([[id, lang, form, false]]);
        }
  });
});

describe("lessons", () => {
  const courses = join(SRC, "courses");
  const lessons = readdirSync(courses, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => readdirSync(join(courses, d.name)).filter((f) => f.endsWith(".tsx")).map((f) => join(courses, d.name, f)));

  it("wraps each person's first mention in each lesson, in each language, in <Who>. Fix with: bun scripts/people-links.ts", () => {
    expect(lessons.length).toBeGreaterThan(0);
    const bare = lessons.flatMap((lesson) =>
      firstMentions(lessonMentions(lesson, read))
        .filter((m) => !m.wrapped)
        .map((m) => `${where(m.file, m.start)} ${m.lang} ${m.person}`),
    );
    expect(bare).toEqual([]);
  });

  it("puts in each <Who> one of that person's names", () => {
    const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
    const wrong = files.flatMap((f) =>
      scanFile(read(join(SRC, f))!)
        .whos.filter((w) => {
          const forms = ALIASES[w.id as PersonId];
          return !forms || !(w.lang ? forms[w.lang] : LANGS.flatMap((l) => forms[l])).includes(w.text);
        })
        .map((w) => `${where(join(SRC, f), w.start)} <Who id="${w.id}">${w.text}</Who>`),
    );
    expect(wrong).toEqual([]);
  });
});
