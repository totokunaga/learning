import { describe, expect, it } from "vitest";
import { decide, EXAMPLES, ROUTES, type Change } from "./route";
import { attack, leaks, POWERS, type Powers } from "./attack";
import { leakPoses, listLeft } from "./leak";

const flags = [false, true];
const allChanges: readonly Change[] = flags.flatMap((sensitive) =>
  flags.flatMap((database) => flags.flatMap((large) => flags.flatMap((reversible) => flags.map((covered) => ({ sensitive, database, large, reversible, covered }))))),
);

describe("review router", () => {
  it("sends each example change where the lesson says", () => {
    expect(EXAMPLES.map((e) => [e.id, decide(e.change).route])).toEqual([
      ["back-to-back", "auto"],
      ["room-size", "reviewer"],
      ["week-view", "reviewer"],
      ["guest-phones", "specialist"],
      ["merge-tables", "specialist"],
    ]);
  });

  it("merges a change by itself only when nothing about it is risky", () => {
    const auto = allChanges.filter((c) => decide(c).route === "auto");
    expect(auto).toEqual([{ sensitive: false, database: false, large: false, reversible: true, covered: true }]);
  });

  it("sends a safe change to a specialist after one switch only when that switch is payments or personal data", () => {
    const safe: Change = { sensitive: false, database: false, large: false, reversible: true, covered: true };
    const switches = Object.keys(safe) as (keyof Change)[];
    expect(switches.filter((k) => decide({ ...safe, [k]: !safe[k] }).route === "specialist")).toEqual(["sensitive"]);
  });

  it("never needs less review when a change becomes riskier", () => {
    const level = (c: Change) => ROUTES.indexOf(decide(c).route);
    for (const c of allChanges) {
      const riskier: readonly Change[] = [{ ...c, sensitive: true }, { ...c, database: true }, { ...c, large: true }, { ...c, reversible: false }, { ...c, covered: false }];
      for (const r of riskier) expect(level(r)).toBeGreaterThanOrEqual(level(c));
    }
  });

  it("gives every reason, not only the one that decided", () => {
    expect(decide({ sensitive: true, database: false, large: true, reversible: true, covered: false }).matched).toEqual(["sensitive", "uncovered", "large"]);
  });
});

describe("lethal trifecta", () => {
  it("leaks only when the agent has all three powers", () => {
    const combos: readonly Powers[] = flags.flatMap((untrusted) => flags.flatMap((priv) => flags.map((send) => ({ untrusted, private: priv, send }))));
    expect(combos.filter(leaks)).toEqual([{ untrusted: true, private: true, send: true }]);
  });

  it("stops at the first missing power and never reaches the later steps", () => {
    expect(attack({ untrusted: true, private: false, send: true }).map((s) => s.result)).toEqual(["done", "blocked", "not-reached"]);
    expect(attack({ untrusted: false, private: true, send: true }).map((s) => s.result)).toEqual(["blocked", "not-reached", "not-reached"]);
  });
});

it("draws the guest list with the stranger only when the list leaks", () => {
  for (const untrusted of flags)
    for (const priv of flags)
      for (const send of flags) {
        const has: Powers = { untrusted, private: priv, send };
        const end = leakPoses(has, POWERS.length);
        expect(listLeft(end)).toBe(leaks(has));
        expect(end.wall!.shown).toBe(!leaks(has));
      }
});
