import { describe, expect, it } from "vitest";
import { TRIP } from "../shared/trip";
import { remaining, resolve, STEPS, TTL } from "./resolve";

const DAY = 86400;

describe("resolving www.example.com", () => {
  const cold = resolve({}, 0);

  it("with nothing saved, the resolver asks root, then .com, then example.com's server", () => {
    expect(cold.steps).toEqual([
      "phone-asks",
      "ask-root",
      "root-refers",
      "ask-tld",
      "tld-refers",
      "ask-auth",
      "auth-answers",
      "resolver-answers",
    ]);
  });

  it("the phone talks only to the resolver, and gets the trip's server address back", () => {
    const phoneSteps = cold.steps.map((id) => STEPS[id]).filter((s) => s.from === "phone" || s.to === "phone");
    expect(phoneSteps.map((s) => [s.from, s.to])).toEqual([
      ["phone", "resolver"],
      ["resolver", "phone"],
    ]);
    expect(STEPS[cold.steps.at(-1)!].record).toContain(TRIP.serverIp);
  });

  it("every question gets a reply from the server it went to", () => {
    for (const [i, id] of cold.steps.entries()) {
      const s = STEPS[id];
      if (s.kind === "question" && s.from === "resolver") expect(STEPS[cold.steps[i + 1]!]).toMatchObject({ from: s.to, to: "resolver" });
    }
  });

  it("asked again within the answer's TTL, the resolver answers from its cache in 2 messages", () => {
    const warm = resolve(cold.cache, TTL.answer - 1);
    expect(warm.steps).toEqual(["phone-asks", "resolver-answers-from-cache"]);
  });

  it("once the answer expires, the resolver skips root and .com and asks example.com's server directly", () => {
    const later = resolve(cold.cache, TTL.answer);
    expect(later.steps).toEqual(["phone-asks", "ask-auth", "auth-answers", "resolver-answers"]);
    expect(remaining(later.cache, "answer", TTL.answer)).toBe(TTL.answer);
  });

  it("after 2 days every saved fact has expired, so the full walk happens again", () => {
    expect(resolve(cold.cache, 2 * DAY).steps).toHaveLength(8);
  });

  it("the TTL counts down with the clock and stops at 0", () => {
    expect(remaining(cold.cache, "answer", 0)).toBe(300);
    expect(remaining(cold.cache, "answer", 120)).toBe(180);
    expect(remaining(cold.cache, "answer", 999)).toBe(0);
    expect(remaining({}, "com", 0)).toBe(0);
  });
});
