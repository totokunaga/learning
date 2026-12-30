import { describe, expect, it } from "vitest";
import { LANGS } from "../../../i18n";
import { anonymize, clean, identify, SPECS, STEPS, type Settings, type Step } from "./crawl";
import { qualityFor } from "./model";
import { bandsCaught, catchChance, hashSeeds, HASHES, jaccard, matches, shingles, signature } from "./minhash";
import { PAGES, TEST_SET } from "./pages";
import { PRESETS } from "./variants";

const ALL: Settings = { on: { language: true, rules: true, quality: true, dedup: true, test: true }, threshold: 0.4, hideEmails: true };
const only = (on: readonly Step[]): Settings => ({ ...ALL, on: Object.fromEntries(STEPS.map((s) => [s, on.includes(s)])) as Settings["on"] });

describe.each(LANGS)("the cleaning pipeline in %s", (lang) => {
  const run = (s: Settings) => clean(PAGES.map((p) => ({ id: p.id, text: p.text[lang] })), lang, s, qualityFor(lang), TEST_SET[lang]);
  const truth = (id: string) => PAGES.find((p) => p.id === id)!.truth;

  it("keeps only useful pages with every step on, and loses some useful ones on the way", () => {
    const v = run(ALL);
    const kept = v.filter((x) => !x.dropped).map((x) => x.id);
    expect(kept).toEqual(["tides", "bees", "forum", "library"]);
    const lost = v.filter((x) => x.dropped && truth(x.id) === "useful").map((x) => `${x.id}:${x.dropped!.rule}`);
    expect(lost).toEqual(["recipe:bullets", "haiku:length", "code:bracket"]);
  });

  it("gives every step at least one junk page to catch", () => {
    const blamed = new Set(run(ALL).flatMap((x) => (x.dropped ? [x.dropped.step] : [])));
    expect([...blamed].sort()).toEqual([...STEPS].sort());
  });

  it("drops the copy of the tides page as a near duplicate, and the quiz page for its test question", () => {
    const v = run(only(["dedup", "test"]));
    expect(v.filter((x) => x.dropped).map((x) => [x.id, x.dropped!.step, x.dropped!.copyOf])).toEqual([
      ["tides-copy", "dedup", "tides"],
      ["quiz", "test", undefined],
    ]);
  });

  it("lets more junk through as the quality bar drops, and loses useful pages as it rises", () => {
    const at = (threshold: number) => run({ ...only(["quality"]), threshold }).filter((x) => x.dropped);
    expect(at(0.1).length).toBeLessThan(at(0.4).length);
    expect(at(0.4).every((x) => truth(x.id) === "junk" || x.id === "code" || x.id === "recipe")).toBe(true);
    expect(at(0.7).some((x) => x.id === "forum")).toBe(true);
    expect(at(0.7).some((x) => x.id === "tides")).toBe(false);
  });

  it("hides the email address of a kept page", () => {
    const library = run(ALL).find((x) => x.id === "library")!;
    expect(library.pieces.filter((p) => p.kind === "email").map((p) => p.value)).toEqual(["m.tanaka@town-library.example"]);
  });

  it("counts units in the right way for the language", () => {
    expect(SPECS[lang].units(PAGES[0]!.text[lang]).length).toBeGreaterThan(SPECS[lang].minLength);
  });
});

describe("language identification", () => {
  it("tells the languages of the made-up pages apart", () => {
    const abroad = PAGES.find((p) => p.id === "abroad")!;
    expect(identify(abroad.text.en)).toBe("es");
    expect(identify(abroad.text.ja)).toBe("zh");
    expect(identify(PAGES[0]!.text.en)).toBe("en");
    expect(identify(PAGES[0]!.text.ja)).toBe("ja");
  });
  it("cuts an address out and keeps the text around it", () => {
    expect(anonymize("write to a.b@c.example today")).toEqual([
      { kind: "text", value: "write to " },
      { kind: "email", value: "a.b@c.example" },
      { kind: "text", value: " today" },
    ]);
  });
});

describe("MinHash", () => {
  const seeds = hashSeeds(7);
  const units = (s: string) => s.split(" ");
  const a = shingles(units("the quick brown fox jumps over the lazy dog near the river bank today"), 3);

  it("gives the same signature to the same text, and 1 as the share of matches", () => {
    const same = matches(signature(a, seeds), signature(new Set(a), seeds));
    expect(same.every(Boolean)).toBe(true);
    expect(bandsCaught(same).every(Boolean)).toBe(true);
  });

  it("estimates the Jaccard similarity within a few hundredths on average", () => {
    let err = 0;
    for (let s = 0; s < 40; s++) {
      const b = shingles(units("the quick brown fox jumps over the lazy cat near the river bank tonight"), 3);
      const est = matches(signature(a, hashSeeds(s)), signature(b, hashSeeds(s))).filter(Boolean).length / HASHES;
      err += Math.abs(est - jaccard(a, b)) / 40;
    }
    expect(err).toBeLessThan(0.05);
  });

  it("catches most pairs above 75% similar and few below 50%, with FineWeb's 14 bands of 8", () => {
    expect(catchChance(0.9)).toBeGreaterThan(0.99);
    expect(catchChance(0.75)).toBeCloseTo(0.77, 2);
    expect(catchChance(0.5)).toBeLessThan(0.06);
  });

  it.each(LANGS)("gives the copy presets a falling similarity in %s", (lang) => {
    const spec = SPECS[lang];
    const set = (t: string) => shingles(spec.units(t), spec.shingle);
    const base = set(PAGES[0]!.text[lang]);
    const j = PRESETS.map((p) => jaccard(base, set(p.text[lang])));
    expect(j[0]).toBe(1);
    for (let i = 1; i < j.length; i++) expect(j[i]).toBeLessThan(j[i - 1]!);
    expect(j[1]).toBeGreaterThan(0.75);
    expect(j.at(-1)).toBeLessThan(0.2);
  });
});
