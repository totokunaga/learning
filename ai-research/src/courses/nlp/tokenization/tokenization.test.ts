import { describe, expect, it } from "vitest";
import { BOOK, plainBook } from "../shared/corpus";
import { mergeAll, pairCounts, pieceCount, ranksOf, split, train } from "./bpe";
import { blocks, cutNumber, linesUp, matchedPlaces, unpaired } from "./digits";
import { byteLength, decode, encode, END, learn } from "./text";
import { TOY, UNSEEN } from "./toy";

const LANGS = ["en", "ja"] as const;

describe("byte-pair encoding on the toy text", () => {
  it.each(LANGS)("joins the most common pair each time, and never needs more pieces than before (%s)", (l) => {
    let words = TOY[l];
    for (const m of train(TOY[l], 6)) {
      expect(m.count).toBe(pairCounts(words)[0]!.count);
      const next = mergeAll(words, m.a, m.b);
      expect(pieceCount(words) - pieceCount(next)).toBe(m.count);
      words = next;
    }
  });
  it.each(LANGS)("writes a word it never saw with pieces it learned (%s)", (l) => {
    const ranks = ranksOf(train(TOY[l], 8));
    for (const w of UNSEEN[l]) {
      expect(TOY[l].some((t) => t.symbols.join("") === w)).toBe(false);
      const pieces = split([...w], ranks);
      expect(pieces.join("")).toBe(w);
      expect(pieces.length).toBeLessThan([...w].length);
    }
  });
});

describe("a tokenizer trained on a book", () => {
  const english = learn(BOOK.en, 800);
  const both = learn(BOOK.en + plainBook.ja, 800);
  const ja = "猫がいすの上で眠っています。";

  it("gives back the exact text, in any language", () => {
    for (const s of ["The cat sleeps on the chair.", ja, "x = 3.14 🐈", `one${END}two`]) expect(decode(encode(english, s))).toBe(s);
  });
  it("needs fewer tokens after more merges", () => {
    const n = [0, 100, 400, 800].map((m) => encode(english, "The cat sleeps on the chair.", m).length);
    expect(n[0]).toBe(28);
    for (let i = 1; i < n.length; i++) expect(n[i]).toBeLessThan(n[i - 1]!);
  });
  it("charges Japanese one token per byte when it never saw Japanese, and less after it did", () => {
    expect(encode(english, ja).length).toBe(byteLength(ja));
    expect(encode(both, ja).length).toBeLessThan(byteLength(ja) * 0.6);
  });
  it("keeps the end-of-text mark as one token", () => {
    const t = encode(english, `yes${END}no`);
    expect(t.filter((x) => x.special)).toHaveLength(1);
  });
});

describe("cutting numbers", () => {
  it("cuts from the left, from the right, or into single digits", () => {
    expect(cutNumber("1234567", "left")).toEqual(["123", "456", "7"]);
    expect(cutNumber("1234567", "right")).toEqual(["1", "234", "567"]);
    expect(cutNumber("123", "single")).toEqual(["1", "2", "3"]);
  });
  it("lines tokens up for any lengths, except when it cuts from the left", () => {
    for (const cut of ["single", "right"] as const) expect(linesUp(blocks("1234567", cut), blocks("89012", cut))).toBe(true);
    expect(matchedPlaces(blocks("1234567", "left"), blocks("89012", "left"))).toEqual([]);
    expect(linesUp(blocks("1234", "left"), blocks("5678", "left"))).toBe(true);
    expect(linesUp(blocks("1234567", "left"), blocks("89012", "left"))).toBe(false);
  });
  it("marks a token as lonely exactly when the tokens do not line up, and never one in front of the shorter number", () => {
    for (const cut of ["left", "right", "single"] as const)
      for (let p = 1; p <= 7; p++)
        for (let q = 1; q <= 7; q++) {
          const [a, b] = [blocks("9".repeat(p), cut), blocks("8".repeat(q), cut)];
          expect(unpaired(a, b).length === 0, `${cut} ${p}+${q}`).toBe(linesUp(a, b));
        }
    expect(unpaired(blocks("1234567", "single"), blocks("89012", "single"))).toEqual([]);
    expect(unpaired(blocks("1234567", "left"), blocks("89012", "left"))).toHaveLength(5);
  });
});
