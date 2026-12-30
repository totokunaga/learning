import { describe, expect, it } from "vitest";
import { failing, HOLDOUT, VERSIONS, VISIBLE, type AttemptId, type CanBook } from "./booking";
import { runFactory, type Agent, type Gate, type Limits, type Order } from "./pipeline";

describe("booking rule", () => {
  it("passes the visible tests with all three versions, and the holdout with only the correct one", () => {
    for (const v of Object.values(VERSIONS)) expect(failing(v.canBook, VISIBLE), v.id).toEqual([]);
    expect(failing(VERSIONS.gamed.canBook, HOLDOUT)).toEqual(["back-to-back", "other-room", "ends-before-start"]);
    expect(failing(VERSIONS["off-by-one"].canBook, HOLDOUT)).toEqual(["back-to-back"]);
    expect(failing(VERSIONS.correct.canBook, HOLDOUT)).toEqual([]);
  });

  it("shows students source text that behaves like the code that runs", () => {
    for (const v of Object.values(VERSIONS)) {
      const shown = new Function(`return ${v.source}`)() as CanBook;
      for (const c of [...VISIBLE, ...HOLDOUT]) expect(shown(c.existing, c.next), `${v.id} ${c.id}`).toBe(v.canBook(c.existing, c.next));
    }
  });
});

describe("factory", () => {
  const order: Order = { spec: "A room holds one meeting at a time.", risk: "low" };
  const limits: Limits = { attempts: 3, tokens: 100_000 };
  const gates: readonly Gate<CanBook>[] = [
    { id: "tests", report: "open", run: async (c) => failing(c, VISIBLE) },
    { id: "holdout", report: "sealed", run: async (c) => failing(c, HOLDOUT) },
  ];
  const scripted = (ids: readonly AttemptId[], heard: (readonly string[])[] = []): Agent<CanBook> => async (_o, feedback, n) => {
    heard.push(feedback);
    return { code: VERSIONS[ids[n - 1]!].canBook, tokens: 40_000 };
  };

  it("merges once every gate passes", async () => {
    const r = await runFactory(order, scripted(["off-by-one", "correct"]), gates, limits);
    expect(r.events.at(-1)).toEqual({ kind: "merged" });
    expect(r.tokens).toBe(80_000);
  });

  it("tells the agent that the holdout failed, but not which scenario", async () => {
    const heard: (readonly string[])[] = [];
    await runFactory(order, scripted(["off-by-one", "correct"], heard), gates, limits);
    expect(heard).toEqual([[], ["holdout failed"]]);
  });

  it("hands over to a person when attempts or tokens run out, or the order is risky", async () => {
    const stuck = scripted(["gamed", "gamed", "gamed"]);
    const last = async (o: Order, a: Agent<CanBook>, l: Limits) => (await runFactory(o, a, gates, l)).events.at(-1);
    expect(await last(order, stuck, { attempts: 2, tokens: 1_000_000 })).toEqual({ kind: "handoff", reason: "out-of-attempts" });
    expect(await last(order, stuck, { attempts: 3, tokens: 50_000 })).toEqual({ kind: "handoff", reason: "out-of-tokens" });
    expect(await last({ ...order, risk: "high" }, scripted(["correct"]), limits)).toEqual({ kind: "handoff", reason: "high-risk" });
  });
});
