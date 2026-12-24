import { describe, expect, it } from "vitest";
import { rename } from "./renaming";

describe("renaming an organization", () => {
  it("rewrites every résumé when each holds a copy of the name", () => {
    expect(rename("copies", 1_000).writes).toBe(1_000);
    expect(rename("copies", 1_000).stale).toBe(0);
  });

  it("rewrites one row when résumés hold an id", () => {
    expect(rename("ids", 1_000_000).writes).toBe(1);
    expect(rename("ids", 1_000_000).stale).toBe(0);
  });

  it("leaves copies disagreeing when it stops halfway", () => {
    expect(rename("copies", 100, 50)).toEqual({ writes: 100, stale: 50 });
  });

  it("is all or nothing with an id", () => {
    expect(rename("ids", 100, 0).stale).toBe(100);
    expect(rename("ids", 100, 1).stale).toBe(0);
  });
});
