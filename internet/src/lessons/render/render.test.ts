import { describe, expect, it } from "vitest";
import { PAGE_HTML } from "../shared/trip";
import { codePointLabel, decodeUtf8Steps, utf8Bits } from "./decode";
import { breakLines, layout, textWidth } from "./layout";
import { depths, parseSteps, textInside, tokenize, tokenText } from "./parse";

const BYTES = new TextEncoder().encode(PAGE_HTML);

describe("decoding UTF-8", () => {
  const steps = decodeUtf8Steps(BYTES);

  it("reads the same text as the browser's own decoder", () => {
    expect(steps.map((s) => s.char).join("")).toBe(new TextDecoder().decode(BYTES));
    for (const s of ["é", "€", "😀", "Hi"]) {
      const b = new TextEncoder().encode(s);
      expect(decodeUtf8Steps(b).map((x) => x.char).join("")).toBe(new TextDecoder().decode(b));
    }
  });

  it("takes one byte for each ASCII character and three for each of こんにちは", () => {
    expect(steps).toHaveLength(109);
    expect(steps.filter((s) => s.bytes.length === 3).map((s) => s.char).join("")).toBe("こんにちは");
    expect(steps.every((s) => s.bytes.length === 1 || s.bytes.length === 3)).toBe(true);
    expect(steps[0]).toMatchObject({ start: 0, bytes: [0x3c], char: "<" });
  });

  it("splits こ into marker bits and the bits of its number, U+3053", () => {
    const ko = steps.find((s) => s.char === "こ")!;
    expect(ko.bytes).toEqual([0xe3, 0x81, 0x93]);
    expect(codePointLabel(ko.codePoint)).toBe("U+3053");
    const bits = utf8Bits(ko.bytes);
    expect(bits.map((b) => b.marker)).toEqual(["1110", "10", "10"]);
    expect(parseInt(bits.map((b) => b.payload).join(""), 2)).toBe(0x3053);
    expect(utf8Bits([0x48])).toEqual([{ marker: "0", payload: "1001000" }]);
  });

  it("turns a byte that cannot start a character into U+FFFD", () => {
    expect(decodeUtf8Steps(new Uint8Array([0x80, 0x41])).map((s) => s.char)).toEqual(["\uFFFD", "A"]);
  });
});

describe("parsing", () => {
  const tokens = tokenize(PAGE_HTML);
  const steps = parseSteps(tokens);
  const last = steps.at(-1)!;

  it("reads the page as 16 tokens, skipping whitespace between tags", () => {
    expect(tokens.map(tokenText)).toEqual([
      "<!DOCTYPE html>", "<html>", "<head>", "<title>", '"Hello"', "</title>", "</head>", "<body>",
      "<h1>", '"Hello!"', "</h1>", "<p>", '"こんにちは"', "</p>", "</body>", "</html>",
    ]);
  });

  it("builds the tree with every element under the one that was open", () => {
    const d = depths(last.nodes);
    const outline = last.nodes.map((n) => `${"  ".repeat(d.get(n.id)!)}${n.label}`);
    expect(outline).toEqual([
      "document",
      "  <!DOCTYPE html>",
      "  html",
      "    head",
      "      title",
      "        Hello",
      "    body",
      "      h1",
      "        Hello!",
      "      p",
      "        こんにちは",
    ]);
    expect(last.open).toEqual([0]);
  });

  it("finds the text inside the title, h1, and p", () => {
    expect(["title", "h1", "p", "body"].map((tag) => textInside(tokens, tag))).toEqual(["Hello", "Hello!", "こんにちは", ""]);
  });

  it("adds a node for every start tag, text, and doctype, and none for end tags", () => {
    steps.slice(1).forEach((s, i) => expect(s.added !== null).toBe(tokens[i]!.kind !== "end"));
    expect(steps[0]!.nodes).toHaveLength(1);
  });
});

describe("layout", () => {
  const page = [
    { tag: "h1", text: "Hello!" },
    { tag: "p", text: "こんにちは" },
  ] as const;

  it("uses the default margins, with touching margins collapsed to the larger one", () => {
    const { boxes } = layout(page, { width: 360, fontSize: 16 });
    const [h1, p] = boxes;
    expect(h1!.y).toBeCloseTo(0.67 * 32);
    expect(h1!.fontSize).toBe(32);
    expect(h1!.width).toBe(344);
    expect(p!.y - (h1!.y + h1!.height)).toBeCloseTo(0.67 * 32);
    expect(p!.lines.map((l) => l.text)).toEqual(["こんにちは"]);
  });

  it("wraps Japanese between characters when the screen is narrow", () => {
    const { boxes } = layout(page, { width: 100, fontSize: 24 });
    const p = boxes[1]!;
    expect(p.lines.map((l) => l.text)).toEqual(["こんにちは".slice(0, 3), "こんにちは".slice(3)]);
    expect(p.lines.every((l) => l.width <= p.width)).toBe(true);
    expect(p.height).toBeCloseTo(2 * 1.2 * 24);
  });

  it("wraps English at spaces, keeps every word, and marks a word too long to fit", () => {
    const text = "The quick brown fox jumps over the lazy dog";
    const lines = breakLines(text, 100, 16);
    expect(lines.join(" ")).toBe(text);
    expect(lines.every((l) => textWidth(l, 16) <= 100)).toBe(true);
    expect(layout([{ tag: "h1", text: "Hello!" }], { width: 120, fontSize: 32 }).boxes[0]!.overflow).toBe(true);
  });

  it("stacks boxes so they never overlap", () => {
    for (const width of [160, 240, 360, 412])
      for (const fontSize of [12, 16, 24, 32]) {
        const { boxes, height } = layout([...page, { tag: "p", text: "Hello world, this is a page" }], { width, fontSize });
        boxes.slice(1).forEach((b, i) => expect(b.y).toBeGreaterThanOrEqual(boxes[i]!.y + boxes[i]!.height));
        expect(height).toBeGreaterThan(boxes.at(-1)!.y + boxes.at(-1)!.height);
      }
  });
});
