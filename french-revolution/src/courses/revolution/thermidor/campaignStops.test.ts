import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { EUROPE, MEDITERRANEAN, type View } from "../../../geo/views";
import { EGYPT, ITALY } from "./campaignStops";
import type { AtlasEvent } from "../../../components/EventAtlas";

const inside = (v: View, [lon, lat]: readonly [number, number]) => lon > v.west && lon < v.east && lat > v.south && lat < v.north;

describe.each([
  ["Italy", ITALY, EUROPE, "1796-03-02", "1797-10-17"],
  ["Egypt", EGYPT, MEDITERRANEAN, "1798-05-19", "1799-10-09"],
] as const)("the %s campaign", (_, events: readonly AtlasEvent[], view, start, end) => {
  it("puts every place on its map", () => {
    expect(events.filter((e) => !inside(view, e.at)).map((e) => e.id)).toEqual([]);
  });

  it("runs in date order from its first day to its last", () => {
    const days = events.map((e) => dayNumber(e.date));
    expect(days).toEqual([...days].sort((a, b) => a - b));
    expect([events[0]!.date, events.at(-1)!.date]).toEqual([start, end]);
  });

  it("gives each stop its own id", () => {
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
  });
});
