import { describe, expect, it } from "vitest";
import { tally } from "./vote";

const none = { clergy: 0, nobility: 0 };

describe("voting by order or by head", () => {
  it("lets the two privileged orders outvote the Third two to one when each order has one vote", () => {
    const t = tally("order", true, none);
    expect([t.yes, t.no, t.passes]).toEqual([1, 2, false]);
  });

  it("gives the doubled Third a majority on its own when every deputy has a vote", () => {
    const t = tally("head", true, none);
    expect([t.yes, t.no, t.passes]).toEqual([578, 561, true]);
  });

  it("leaves an undoubled Third short even by head, unless many privileged deputies join it", () => {
    expect(tally("head", false, none).passes).toBe(false);
    expect(tally("head", false, { clergy: 149, nobility: 0 }).passes).toBe(true);
  });

  it("turns the vote by order once most of the clergy side with the Third, as 149 of them did on 19 June", () => {
    const t = tally("order", true, { clergy: 149, nobility: 0 });
    expect([t.yes, t.passes]).toEqual([2, true]);
    expect(t.byOrder.clergy).toEqual({ yes: 149, no: 142 });
  });

  it("keeps every count inside its order", () => {
    const t = tally("head", true, { clergy: 999, nobility: -5 });
    expect(t.byOrder.clergy).toEqual({ yes: 291, no: 0 });
    expect(t.byOrder.nobility).toEqual({ yes: 0, no: 270 });
  });
});
