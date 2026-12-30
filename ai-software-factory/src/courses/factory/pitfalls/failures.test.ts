import { describe, expect, it } from "vitest";
import { failing, HOLDOUT, VERSIONS, VISIBLE } from "../example/booking";
import { FAILURES, REPORTS } from "./failures";

describe("seven failures", () => {
  it("tells one report for each of the seven failures", () => {
    expect(FAILURES).toHaveLength(7);
    expect(new Set(REPORTS.map((r) => r.answer))).toEqual(new Set(FAILURES.map((f) => f.id)));
    expect(REPORTS).toHaveLength(7);
  });

  it("does not list the options in the order of the answers", () => {
    expect(REPORTS.map((r) => r.answer)).not.toEqual(FAILURES.map((f) => f.id));
  });

  it("describes the gamed version that the course really runs", () => {
    expect(VISIBLE).toHaveLength(3);
    expect(failing(VERSIONS.gamed.canBook, VISIBLE)).toEqual([]);
    expect(failing(VERSIONS.gamed.canBook, HOLDOUT)).toContain("other-room");
  });
});
