import { describe, expect, it } from "vitest";
import { dayNumber } from "../../../geo/dates";
import { changeDates, segments, stepAt, type Step } from "./status";

const lane: readonly Step[] = [
  { from: "1789-01-01", status: "limited" },
  { from: "1791-05-15", status: "limited" },
  { from: "1791-09-24", status: "none" },
  { from: "1792-04-04", status: "equal" },
];

describe("a lane of steps", () => {
  it("gives the step in force on a date, and nothing before the first", () => {
    expect(stepAt(lane, "1788-12-31")).toBeNull();
    expect(stepAt(lane, "1791-05-15")).toBe(lane[1]);
    expect(stepAt(lane, "1791-12-01")?.status).toBe("none");
    expect(stepAt(lane, "1800-01-01")?.status).toBe("equal");
  });

  it("cuts the lane into spans that meet end to end and stop at the end date", () => {
    const segs = segments(lane, "1795-01-01");
    expect(segs.map((s) => s.step.status)).toEqual(["limited", "limited", "none", "equal"]);
    segs.slice(1).forEach((s, i) => expect(s.from).toBe(segs[i]!.to));
    expect(segs.at(-1)!.to).toBe(dayNumber("1795-01-01"));
    expect(segments(lane, "1791-06-01")).toHaveLength(2);
  });

  it("lists each change date once, in order, leaving out the starting states", () => {
    const other: readonly Step[] = [
      { from: "1785-01-01", status: "none" },
      { from: "1791-09-24", status: "equal" },
      { from: "1790-01-28", status: "limited" },
    ];
    expect(changeDates([{ steps: lane }, { steps: other }])).toEqual(["1790-01-28", "1791-05-15", "1791-09-24", "1792-04-04"]);
  });
});
