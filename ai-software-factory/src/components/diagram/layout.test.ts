import { describe, expect, it } from "vitest";
import { diagramProblems } from "./layout.check";
import { layout, NARROW_WIDTH, textWidth, WIDE_WIDTH, wrap, wrapText } from "./layout";
import type { Diagram } from "./types";

const flow: Diagram = {
  kind: "flow",
  caption: { en: "c", ja: "c" },
  nodes: [
    { id: "app", at: [0, 0], label: { en: "App server", ja: "アプリサーバー" }, kind: "service" },
    { id: "db", at: [1, 0], label: { en: "Leader", ja: "リーダー" }, detail: { en: "PostgreSQL", ja: "PostgreSQL" }, kind: "store" },
    { id: "f", at: [2, 1], label: { en: "Follower", ja: "フォロワー" }, kind: "store" },
  ],
  edges: [
    { from: "app", to: "db", label: { en: "writes", ja: "書き込み" } },
    { from: "db", to: "f", label: { en: "log", ja: "ログ" } },
  ],
};

describe("diagram layout", () => {
  it("runs layers left to right on a wide panel and top to bottom on a narrow one", () => {
    const wide = layout(flow, "en", false);
    const narrow = layout(flow, "en", true);
    const at = (g: typeof wide, id: string) => g.boxes.find((b) => b.nodeId === id)!;
    expect(at(wide, "db").x).toBeGreaterThan(at(wide, "app").x);
    expect(at(wide, "db").y).toBe(at(wide, "app").y);
    expect(at(narrow, "db").y).toBeGreaterThan(at(narrow, "app").y);
    expect(at(narrow, "db").x).toBe(at(narrow, "app").x);
    expect(wide.width).toBeLessThanOrEqual(WIDE_WIDTH);
    expect(narrow.width).toBeLessThanOrEqual(NARROW_WIDTH);
  });

  it("finds nothing wrong with a clean diagram", () => {
    expect(diagramProblems(flow)).toEqual([]);
  });

  it("reports a label too long for its box and an edge through another node", () => {
    const bad: Diagram = {
      ...flow,
      nodes: [
        ...flow.nodes.slice(0, 2),
        { id: "f", at: [2, 0], label: { en: "Follower", ja: "フォロワー" }, kind: "store" },
        { id: "x", at: [3, 0], label: { en: "Supercalifragilisticexpialidocious", ja: "x" }, kind: "store" },
      ],
      edges: [{ from: "app", to: "f" }],
    };
    const problems = diagramProblems(bad).join("\n");
    expect(problems).toMatch(/Supercalifragilisticexpialidocious" is wider than its box/);
    expect(problems).toMatch(/edge app → f crosses node "Leader/);
  });

  it("breaks English between words and never starts a Japanese line with closing punctuation", () => {
    const en = wrap("fan out on write", 60, 12);
    expect(en.length).toBeGreaterThan(1);
    expect(en.join(" ")).toBe("fan out on write");
    for (const l of en) expect(textWidth(l, 12)).toBeLessThanOrEqual(60);
    const ja = wrap("読み取りは、軽いです。", 48, 12);
    expect(ja.join("")).toBe("読み取りは、軽いです。");
    for (const l of ja) expect(l).not.toMatch(/^[、。]/);
  });
});

describe("Japanese line breaks", () => {
  it("breaks between phrases, then where kanji meets katakana, and flags a word it must cut", () => {
    expect(wrap("フォロワーがとても多いアカウント", 83, 11)).toEqual(["フォロワーが", "とても多い", "アカウント"]);
    expect(wrap("投稿データベース", 83, 11)).toEqual(["投稿", "データベース"]);
    expect(wrapText("タイムラインキャッシュ", 83, 11).chopped).toBe(true);
    for (const l of wrap("タイムラインキャッシュ", 83, 11)) expect(l).not.toMatch(/^[ッャュョー]/);
    expect(wrapText("タイムライン キャッシュ", 83, 11)).toEqual({ lines: ["タイムライン", "キャッシュ"], chopped: false });
    expect(wrap("タイムライン キャッシュ", 300, 11)).toEqual(["タイムラインキャッシュ"]);
  });
});
