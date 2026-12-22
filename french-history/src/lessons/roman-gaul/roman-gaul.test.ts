import { describe, expect, it } from "vitest";
import { MAINLAND, PLACES, type LonLat } from "../../components/geo";
import { inside } from "../gaul/polygon";
import { CHANGES, REGIONS, REGION_IDS, countAt, holderAt, mapAt, powersAt } from "./realms";
import { LATE_STEPS } from "./late";
import { CITIES, HUB, ROADS, km, marchDays, route, type CityId } from "./roads";
import { ORIGINS, WORDS, nextWord, tally, type Guesses } from "./words";

describe("areas of late Roman Gaul", () => {
  it("tile today's mainland with no gaps and no overlaps", () => {
    for (let lon = -5.4; lon < 10; lon += 0.1)
      for (let lat = 41.3; lat < 51.5; lat += 0.1) {
        const p: LonLat = [lon, lat];
        if (!inside(p, MAINLAND)) continue;
        expect(REGION_IDS.filter((r) => inside(p, REGIONS[r])), `point ${p}`).toHaveLength(1);
      }
  });

  it("put the cities where the story needs them", () => {
    const at = (p: LonLat) => REGION_IDS.filter((r) => inside(p, REGIONS[r]));
    expect(at(PLACES.paris)).toEqual(["seine"]);
    expect(at([3.32, 49.38])).toEqual(["seine"]); // Soissons
    expect(at([3.39, 50.6])).toEqual(["north"]); // Tournai
    expect(at(PLACES.tours)).toEqual(["aquitaine"]);
    expect(at([1.44, 43.6])).toEqual(["aquitaine"]); // Toulouse
    expect(at([3.0, 43.18])).toEqual(["septimania"]); // Narbonne
    expect(at(PLACES.lyon)).toEqual(["burgundy"]);
    expect(at([4.63, 43.68])).toEqual(["provence"]); // Arles
    expect(at([6.96, 50.94])).toEqual(["rhine"]); // Cologne
  });

  it("lists changes in date order", () => {
    CHANGES.slice(1).forEach((c, i) => expect(c.year).toBeGreaterThanOrEqual(CHANGES[i]!.year));
  });

  it("is all Roman in 400 and has no Roman area left by 476", () => {
    expect(new Set(Object.values(mapAt(400)))).toEqual(new Set(["rome"]));
    expect(countAt("rome", 476)).toBe(0);
    expect(holderAt("seine", 476)).toBe("syagrius");
  });

  it("settles the Visigoths in Aquitaine in 418 and the Burgundians in 443", () => {
    expect(holderAt("aquitaine", 417)).toBe("rome");
    expect(holderAt("aquitaine", 418)).toBe("visigoths");
    expect(holderAt("burgundy", 442)).toBe("rome");
    expect(holderAt("burgundy", 443)).toBe("burgundians");
  });
});

describe("the end of Roman Gaul, step by step", () => {
  it("moves forward in time and never gives land back to Rome", () => {
    LATE_STEPS.slice(1).forEach((s, i) => {
      expect(s.year).toBeGreaterThan(LATE_STEPS[i]!.year);
      expect(countAt("rome", s.year)).toBeLessThanOrEqual(countAt("rome", LATE_STEPS[i]!.year));
    });
  });

  it("ends in 476 with Visigoths, Burgundians, Franks, Bretons, Alamanni, and Syagrius on the map", () => {
    const end = LATE_STEPS.at(-1)!;
    expect(end.year).toBe(476);
    expect(new Set(powersAt(476))).toEqual(
      new Set(["syagrius", "franks", "rhineFranks", "visigoths", "burgundians", "alamanni", "bretons"]),
    );
  });
});

describe("Roman roads", () => {
  it("measures Lyon to Paris as about 390 km in a straight line", () => {
    expect(km(PLACES.lyon, PLACES.paris)).toBeGreaterThan(385);
    expect(km(PLACES.lyon, PLACES.paris)).toBeLessThan(400);
  });

  it("joins every town to Lugdunum, and no trip is shorter than the straight line", () => {
    for (const id of Object.keys(CITIES) as CityId[]) {
      const r = route(HUB, id);
      expect(r, id).not.toBeNull();
      expect(r!.cities[0]).toBe(HUB);
      expect(r!.cities.at(-1)).toBe(id);
      expect(r!.km).toBeGreaterThanOrEqual(km(CITIES[HUB].at, CITIES[id].at) - 1e-6);
      expect(r!.line[0]).toEqual(CITIES[HUB].at);
      expect(r!.line.at(-1)).toEqual(CITIES[id].at);
    }
  });

  it("makes Lugdunum the hub, with Agrippa's roads leaving it", () => {
    const agrippa = ROADS.filter((r) => r.kind === "agrippa" && (r.from === HUB || r.to === HUB));
    expect(agrippa.length).toBeGreaterThanOrEqual(3);
  });

  it("reaches Nemausus from Lugdunum down the Rhône through Arelate", () => {
    expect(route(HUB, "nemausus")!.cities).toEqual(["lugdunum", "vienna", "arausio", "arelate", "nemausus"]);
  });

  it("turns about 300 km into about 10 days of marching", () => {
    expect(marchDays(296)).toBe(10);
    expect(marchDays(0)).toBe(0);
  });
});

describe("word sorter", () => {
  it("has three words from each source language, starting with chêne from Gaulish", () => {
    for (const o of ORIGINS) expect(WORDS.filter((w) => w.origin === o)).toHaveLength(3);
    expect(WORDS[0]).toMatchObject({ french: "chêne", origin: "gaulish" });
  });

  it("scores right, wrong, and unsorted words", () => {
    const g: Guesses = { chene: "gaulish", cheval: "gaulish", guerre: "frankish" };
    expect(tally(g)).toEqual({ right: 2, wrong: 1, left: 6 });
    expect(nextWord(g)!.id).toBe("fromage");
  });

  it("has no next word once every word is sorted", () => {
    const all = Object.fromEntries(WORDS.map((w) => [w.id, w.origin])) as Guesses;
    expect(tally(all)).toEqual({ right: 9, wrong: 0, left: 0 });
    expect(nextWord(all)).toBeNull();
  });
});
