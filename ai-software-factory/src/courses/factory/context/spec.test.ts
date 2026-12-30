import { describe, expect, it } from "vitest";
import specFile from "../../../../example/spec.md?raw";
import { HOLDOUT, VISIBLE } from "../example/booking";
import { BASE, SENTENCES, settle, type SentenceId } from "./spec";

const guesses = (...added: SentenceId[]) => settle(new Set(added)).behaviors.filter((b) => b.outcome === "guess").map((b) => b.id);

describe("spec sharpener", () => {
  it("starts with 16 programs that fit and four behaviors left to a guess", () => {
    expect(settle(new Set()).programs).toBe(16);
    expect(guesses()).toEqual(["back-to-back", "other-room", "ends-before-start", "extra-features"]);
  });

  it("settles exactly the behavior that each sentence is about", () => {
    expect(guesses("touching")).toEqual(["other-room", "ends-before-start", "extra-features"]);
    expect(guesses("rooms")).toEqual(["back-to-back", "ends-before-start", "extra-features"]);
    expect(guesses("order")).toEqual(["back-to-back", "other-room", "extra-features"]);
    expect(guesses("scope")).toEqual(["back-to-back", "other-room", "ends-before-start"]);
  });

  it("ends with one program, which does what the visible tests and the holdout expect", () => {
    const full = settle(new Set(SENTENCES.map((s) => s.id)));
    expect(full.programs).toBe(1);
    for (const c of [...VISIBLE, ...HOLDOUT]) expect(full.behaviors.find((b) => b.id === c.id)?.outcome, c.id).toBe(c.expected ? "yes" : "no");
    expect(full.behaviors.at(-1)).toEqual({ id: "extra-features", outcome: "no" });
  });

  it("uses the same sentences as the spec that the runnable factory reads", () => {
    for (const text of [BASE, ...SENTENCES.map((s) => s.text)]) expect(specFile).toContain(text.en);
  });
});
