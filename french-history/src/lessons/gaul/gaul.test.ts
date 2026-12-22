import { describe, expect, it } from "vitest";
import { MAINLAND, MAP_HEIGHT, MAP_WIDTH, project, type LonLat } from "../../components/geo";
import { inside } from "./polygon";
import { MASSALIA, PART_AREAS, PARTS, PEOPLES, VIX } from "./peoples";
import { CAMPAIGN, trailTo } from "./campaign";
import { CAESAR_COUNTS, LINE_MILES, SIEGE, lineKm } from "./alesia";

const grid = (step: number): LonLat[] => {
  const out: LonLat[] = [];
  for (let lon = -5.4; lon < 10; lon += step) for (let lat = 41.3; lat < 51.5; lat += step) out.push([lon, lat]);
  return out;
};

describe("Caesar's three parts of Gaul", () => {
  it("cover all of today's mainland with no gaps and no overlaps", () => {
    for (const p of grid(0.1).filter((q) => inside(q, MAINLAND))) {
      const parts = PARTS.filter((part) => inside(p, PART_AREAS[part]));
      expect(parts, `point ${p}`).toHaveLength(1);
    }
  });

  it("put every people's town inside the part it belongs to", () => {
    for (const people of PEOPLES) {
      const parts = PARTS.filter((part) => inside(people.town, PART_AREAS[part]));
      expect(parts, people.id).toEqual([people.part]);
    }
  });

  it("keeps Lutetia with the Celtae and Durocortorum (Reims) with the Belgae, either side of the Marne", () => {
    expect(PEOPLES.find((p) => p.id === "parisii")!.part).toBe("celtae");
    expect(PEOPLES.find((p) => p.id === "remi")!.part).toBe("belgae");
  });

  it("puts Massalia on the coast of the Roman province and Vix in Celtic Gaul", () => {
    expect(inside(MASSALIA, PART_AREAS.province)).toBe(true);
    expect(inside(VIX, PART_AREAS.celtae)).toBe(true);
  });
});

describe("Caesar's campaign", () => {
  it("runs from 58 BC to Alesia in 52 BC without going back in time", () => {
    expect(CAMPAIGN[0]!.year).toBe(-58);
    expect(CAMPAIGN.at(-1)).toMatchObject({ id: "alesia", year: -52, outcome: "rome" });
    CAMPAIGN.slice(1).forEach((s, i) => expect(s.year).toBeGreaterThanOrEqual(CAMPAIGN[i]!.year));
  });

  it("has Vercingetorix beat Caesar at Gergovia before Alesia", () => {
    const g = CAMPAIGN.findIndex((s) => s.id === "gergovia");
    expect(CAMPAIGN[g]).toMatchObject({ year: -52, outcome: "gauls" });
    expect(g).toBeLessThan(CAMPAIGN.findIndex((s) => s.id === "alesia"));
  });

  it("draws a longer trail at each step, and keeps every stop on the map", () => {
    CAMPAIGN.forEach((_, i) => expect(trailTo(i)).toHaveLength(i + 1));
    for (const s of CAMPAIGN) {
      const [x, y] = project(s.at);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(MAP_WIDTH);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(MAP_HEIGHT);
    }
  });
});

describe("Siege of Alesia", () => {
  const index = (id: string) => SIEGE.findIndex((s) => s.id === id);
  const firstShowing = (layer: string) => SIEGE.findIndex((s) => s.shows.includes(layer as never));

  it("builds the inner line before the outer line, and never takes a line down", () => {
    expect(firstShowing("inner")).toBeLessThan(firstShowing("outer"));
    for (const line of ["inner", "outer"] as const)
      SIEGE.slice(firstShowing(line)).forEach((s) => expect(s.shows, s.id).toContain(line));
  });

  it("sends the Gaulish cavalry out before the inner line closes", () => {
    expect(firstShowing("cavalry")).toBeLessThan(firstShowing("inner"));
  });

  it("shows the relief army only once the outer line faces it", () => {
    for (const s of SIEGE.filter((s) => s.shows.includes("relief"))) expect(s.shows).toContain("outer");
  });

  it("ends with the surrender", () => {
    expect(index("surrender")).toBe(SIEGE.length - 1);
    expect(SIEGE.filter((s) => s.shows.includes("surrender"))).toHaveLength(1);
  });

  it("converts Caesar's 11 and 14 Roman miles to about 16 and 21 km", () => {
    expect(LINE_MILES).toEqual({ inner: 11, outer: 14 });
    expect(lineKm("inner")).toBe(16);
    expect(lineKm("outer")).toBe(21);
  });

  it("has the relief army outnumber the besieged in Caesar's count", () => {
    expect(CAESAR_COUNTS.reliefFoot + CAESAR_COUNTS.reliefHorse).toBeGreaterThan(CAESAR_COUNTS.besieged * 3);
  });
});
