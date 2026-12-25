import { describe, expect, it } from "vitest";
import { PHOTOS } from "../photos";
import { photos as portraits } from "../photos/manifest/people";
import { PEOPLE, lifespan, type Person } from "./people";

const people = Object.entries(PEOPLE) as [string, Person][];

describe("people", () => {
  it("every portrait a person points at is in the people manifest and fetched", () => {
    const manifest = new Set<string>(portraits.map((p) => p.id));
    for (const [id, person] of people) {
      if (!person.photo) continue;
      expect(manifest.has(person.photo), `${id}: ${person.photo} is not in manifest/people.ts`).toBe(true);
      expect(PHOTOS.get(person.photo), `${id}: ${person.photo} was not fetched`).toBeDefined();
    }
  });

  it("no two people share a portrait, and no portrait is left without a person", () => {
    const used = people.flatMap(([, p]) => (p.photo ? [p.photo] : []));
    expect(new Set(used).size).toBe(used.length);
    expect(new Set(used)).toEqual(new Set(portraits.map((p) => p.id)));
  });

  it("ids are kebab-case", () => {
    for (const [id] of people) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("everyone was born before they died, lived at most 100 years, and was alive during 1700–1815", () => {
    for (const [id, p] of people) {
      expect(p.died, id).toBeGreaterThanOrEqual(1700);
      if (p.born === null) continue;
      expect(p.born, id).toBeLessThan(p.died);
      expect(p.died - p.born, id).toBeLessThanOrEqual(100);
      expect(p.born, id).toBeLessThanOrEqual(1815);
    }
  });

  it("a face crop stays inside the portrait and only zooms in", () => {
    for (const [id, p] of people) {
      if (!p.face) continue;
      expect(p.face.x, id).toBeGreaterThanOrEqual(0);
      expect(p.face.x, id).toBeLessThanOrEqual(100);
      expect(p.face.y, id).toBeGreaterThanOrEqual(0);
      expect(p.face.y, id).toBeLessThanOrEqual(100);
      expect(p.face.zoom, id).toBeGreaterThanOrEqual(1);
    }
  });

  it("life years read the way a card shows them", () => {
    expect(lifespan(PEOPLE.robespierre)).toEqual({ en: "1758–1794", ja: "1758〜1794年" });
    expect(lifespan(PEOPLE["toussaint-louverture"])).toEqual({ en: "c. 1743–1803", ja: "1743年頃〜1803年" });
    const unknownBirth = { ...PEOPLE.robespierre, born: null, died: 1805, diedCirca: true } as const;
    expect(lifespan(unknownBirth)).toEqual({ en: "d. c. 1805", ja: "1805年頃没" });
  });
});
