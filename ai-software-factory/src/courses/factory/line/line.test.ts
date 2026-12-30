import { describe, expect, it } from "vitest";
import { failing, HOLDOUT, VERSIONS, VISIBLE } from "../example/booking";
import { FLAW, FLAWS, follow, SWITCHES, type SwitchId } from "./faults";
import { STATIONS } from "./stations";
import { FLAW_WORDS } from "./words";

const off = (...ids: SwitchId[]) => new Set<SwitchId>(ids);

describe("stations", () => {
  it("hands each station what the one before it puts on the belt", () => {
    const pairs = STATIONS.slice(1, -1).map((s, i) => [STATIONS[i]!.goesOut.en, s.comesIn.en]);
    for (const [out, into] of pairs) expect(into).toBe(out);
  });
});

describe("fault injector", () => {
  it("catches each flaw at its own station when the whole line is on", () => {
    expect(FLAWS.map((f) => [f, follow(f, off()).caughtAt, follow(f, off()).found])).toEqual([
      ["vague-spec", "spec", "before-code"],
      ["failing-test", "checks", "before-merge"],
      ["off-by-one", "holdout", "before-merge"],
      ["leaked-secret", "checks", "before-merge"],
      ["slow-query", "watch", "after-release"],
    ]);
  });

  it("lets the flaw travel further when its station is off", () => {
    expect(follow("failing-test", off("checks")).caughtAt).toBe("holdout");
    expect(follow("off-by-one", off("holdout")).found).toBe("after-release");
    expect(follow("vague-spec", off("spec")).found).toBe("after-release");
  });

  it("has no second catch for a leaked secret or a slow query", () => {
    expect(follow("leaked-secret", off("checks")).found).toBe("never");
    expect(follow("slow-query", off("watch")).found).toBe("never");
  });

  it("says that a reader might see a flaw, and does not count on it", () => {
    const trip = follow("off-by-one", off("holdout"));
    expect(trip.stops.map((s) => s.result)).toEqual(["appears", "misses", "off", "might", "catches"]);
  });

  it("explains every catch that a student can reach, whatever is switched off", () => {
    for (const f of FLAWS)
      for (let mask = 0; mask < 1 << SWITCHES.length; mask++) {
        const { caughtAt } = follow(f, off(...SWITCHES.filter((_, i) => mask & (1 << i))));
        if (caughtAt) expect(FLAW_WORDS[f].caught[caughtAt as SwitchId], `${f} at ${caughtAt}`).toBeDefined();
      }
  });

  it("agrees with the real booking checks about the two flaws in the rule", () => {
    const alwaysYes = () => true;
    const catches = (n: readonly unknown[]) => (n.length > 0 ? "catches" : "misses");
    expect(FLAW["off-by-one"].power.checks).toBe(catches(failing(VERSIONS["off-by-one"].canBook, VISIBLE)));
    expect(FLAW["off-by-one"].power.holdout).toBe(catches(failing(VERSIONS["off-by-one"].canBook, HOLDOUT)));
    expect(FLAW["failing-test"].power.checks).toBe(catches(failing(alwaysYes, VISIBLE)));
    expect(FLAW["failing-test"].power.holdout).toBe(catches(failing(alwaysYes, HOLDOUT)));
  });
});
