import { describe, expect, it } from "vitest";
import { diffWords, keptShare, newerText, olderText, type Piece } from "./diff";
import { ARTICLES } from "./articles";

const of = (pieces: Piece[], kind: Piece["kind"]) => pieces.filter((p) => p.kind === kind).map((p) => p.text).join("");

describe("diffWords", () => {
  it("finds nothing to mark in two equal texts", () => {
    const text = "Nul ne doit être inquiété pour ses opinions";
    expect(diffWords(text, text)).toEqual([{ kind: "same", text, older: text }]);
    expect(keptShare(diffWords(text, text))).toBe(1);
  });

  it("marks the words de Gouges added to article 2", () => {
    const older = "la conservation des droits naturels et imprescriptibles de l'homme.";
    const newer = "la conservation des droits naturels et imprescriptibles de la Femme et de l'Homme :";
    const pieces = diffWords(older, newer);
    expect(of(pieces, "added")).toBe("la Femme et de ");
    expect(of(pieces, "removed")).toBe("");
  });

  it("marks a swapped subject as removed and added, and keeps the rest", () => {
    const pieces = diffWords("Les hommes naissent et demeurent libres et égaux en droits.", "La Femme naît libre et demeure égale à l'homme en droits.");
    expect(of(pieces, "removed")).toContain("hommes");
    expect(of(pieces, "added")).toContain("Femme");
    expect(of(pieces, "same")).toContain("en droits.");
  });

  it("keeps each text's own capitals and commas in the words they share", () => {
    const pieces = diffWords("La loi est l'expression", "La Loi est l'expression,");
    expect(pieces.map((p) => p.kind)).toEqual(["same"]);
    expect(olderText(pieces)).toBe("La loi est l'expression");
    expect(newerText(pieces)).toBe("La Loi est l'expression,");
  });

  it("counts the share of the newer text taken unchanged", () => {
    expect(keptShare(diffWords("a b c d", "a b x y"))).toBe(0.5);
    expect(keptShare(diffWords("", ""))).toBe(0);
  });
});

describe("the two declarations", () => {
  it("rebuilds both French texts of every article exactly from the comparison", () => {
    for (const a of ARTICLES) {
      const pieces = diffWords(a.y1789.original, a.y1791.original);
      expect(olderText(pieces)).toBe(a.y1789.original);
      expect(newerText(pieces)).toBe(a.y1791.original);
    }
  });

  it("shows that de Gouges kept most of the 1789 wording in articles 1 and 2, and less where she wrote her own demands", () => {
    const share = (n: number) => {
      const a = ARTICLES.find((x) => x.n === n)!;
      return keptShare(diffWords(a.y1789.original, a.y1791.original));
    };
    expect(share(2)).toBeGreaterThan(0.75);
    expect(share(1)).toBeGreaterThan(0.5);
    expect(share(11)).toBeLessThan(share(2));
  });

  it("puts woman, or woman and man, into every article she rewrote", () => {
    for (const a of ARTICLES) expect(a.y1791.original.toLowerCase()).toMatch(/femme|citoyenne/);
  });
});
