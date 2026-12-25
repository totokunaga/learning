import { describe, expect, it } from "vitest";
import { dayNumber, type IsoDate } from "../../../geo/dates";
import { stepAt } from "./status";
import { barsIn, changedBy, END, fractionIn, LANES, LAWS, REVOLUTION, START, STOPS, WHOLE, yearTicks, type LaneId } from "./lanes";

const lane = (id: LaneId) => LANES.find((l) => l.id === id)!;
const statusOn = (id: LaneId, date: IsoDate) => stepAt(lane(id).steps, date)?.status;

describe("who had which right", () => {
  it("frees the enslaved of Guadeloupe in 1794 and enslaves them again from 1802 to 1848", () => {
    expect(statusOn("enslavedGP", "1794-01-01")).toBe("none");
    expect(statusOn("enslavedGP", "1795-01-01")).toBe("equal");
    expect(statusOn("enslavedGP", "1803-01-01")).toBe("none");
    expect(statusOn("enslavedGP", "1849-01-01")).toBe("equal");
  });

  it("never applies the 1794 decree in Martinique", () => {
    expect(statusOn("enslavedMQ", "1795-01-01")).toBe("none");
    expect(statusOn("enslavedMQ", "1847-12-31")).toBe("none");
    expect(statusOn("enslavedMQ", "1848-05-01")).toBe("equal");
  });

  it("gives free people of color equal rights only in 1792, and Saint-Domingue becomes Haiti on 1 January 1804", () => {
    expect(statusOn("freeColor", "1791-10-01")).toBe("limited");
    expect(statusOn("freeColor", "1793-01-01")).toBe("equal");
    for (const id of ["freeColor", "enslavedSD"] as const) {
      expect(statusOn(id, "1803-12-31")).toBe("equal");
      expect(statusOn(id, "1804-01-01")).toBe("independent");
    }
  });

  it("takes back the Jews of Alsace and Lorraine's equality from 1808 to 1818, but not that of Bordeaux's Jews", () => {
    expect(statusOn("ashkenazim", "1790-06-01")).toBe("limited");
    expect(statusOn("sephardim", "1790-06-01")).toBe("equal");
    expect(statusOn("ashkenazim", "1792-01-01")).toBe("equal");
    expect(statusOn("ashkenazim", "1810-01-01")).toBe("limited");
    expect(statusOn("sephardim", "1810-01-01")).toBe("equal");
    expect(statusOn("ashkenazim", "1820-01-01")).toBe("equal");
  });

  it("never gives women equal rights before 1850, and never the vote", () => {
    for (const id of ["womenCivil", "womenVote"] as const) {
      expect(lane(id).steps.some((s) => s.status === "equal")).toBe(false);
    }
    expect(lane("womenVote").steps.map((s) => s.status)).toEqual(["none"]);
  });

  it("starts every lane at the start of the grid, with steps in date order", () => {
    for (const l of LANES) {
      expect(l.steps[0]!.from).toBe(START);
      const days = l.steps.map((s) => dayNumber(s.from));
      expect(days).toEqual([...days].sort((a, b) => a - b));
      expect(days.at(-1)!).toBeLessThan(dayNumber(END));
    }
  });

  it("uses every law in some lane, and lists them in date order", () => {
    for (const law of STOPS) expect(changedBy(law).length).toBeGreaterThan(0);
    expect(STOPS.length).toBe(Object.keys(LAWS).length);
    expect(STOPS[0]).toBe("edict1787");
    expect(STOPS.at(-1)).toBe("abolition1848");
  });
});

describe("drawing the grid", () => {
  it("fills each lane's width exactly, in either window", () => {
    for (const range of [WHOLE, REVOLUTION]) {
      for (const l of LANES) {
        const bars = barsIn(l, range);
        expect(bars[0]!.left).toBeCloseTo(0);
        expect(bars.reduce((sum, b) => sum + b.width, 0)).toBeCloseTo(1);
      }
    }
  });

  it("drops the 1848 bar from the revolutionary window and clamps dates outside it", () => {
    expect(barsIn(lane("enslavedGP"), REVOLUTION).map((b) => b.step.status)).toEqual(["none", "equal", "none"]);
    expect(fractionIn(REVOLUTION, "1848-04-27")).toBe(1);
    expect(fractionIn(REVOLUTION, "1700-01-01")).toBe(0);
  });

  it("labels round years inside the window", () => {
    expect(yearTicks(WHOLE, 10)).toEqual([1790, 1800, 1810, 1820, 1830, 1840, 1850]);
    expect(yearTicks(REVOLUTION, 5)).toEqual([1790, 1795, 1800, 1805, 1810]);
  });
});
