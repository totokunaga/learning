import { describe, expect, it } from "vitest";
import { clock, formatClock, positionAt } from "./route";

const stops = [
  { at: [0, 0] as const, time: clock("01:00") },
  { at: [10, 0] as const, time: clock("03:00") },
  { at: [10, 10] as const, time: clock("01:00", true) },
];

describe("a journey by the clock", () => {
  it("reads times on the first and the next day", () => {
    expect(clock("23:30")).toBe(1410);
    expect(clock("00:15", true)).toBe(1455);
  });

  it("writes times as a reader says them", () => {
    expect(formatClock(clock("00:15"), "en")).toBe("12:15 a.m.");
    expect(formatClock(clock("23:00"), "en")).toBe("11:00 p.m.");
    expect(formatClock(clock("20:30"), "ja")).toBe("午後8時30分");
    expect(formatClock(clock("07:00", true), "ja")).toBe("午前7時");
  });

  it("waits at the start, moves evenly between stops, and stays at the end", () => {
    expect(positionAt(stops, 0).at).toEqual([0, 0]);
    expect(positionAt(stops, clock("02:00"))).toEqual({ at: [5, 0], leg: 0, arrived: 0 });
    expect(positionAt(stops, clock("03:00")).arrived).toBe(1);
    expect(positionAt(stops, clock("09:00", true))).toEqual({ at: [10, 10], leg: 2, arrived: 2 });
  });
});
