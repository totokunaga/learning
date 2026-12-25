import { describe, expect, it } from "vitest";
import { splitMath } from "./split";

describe("splitMath", () => {
  it("finds inline and display math and leaves dollar signs alone", () => {
    expect(splitMath(String.raw`Cost is \(0.99^{100} \approx 0.37\) for $set. \[p = 1 - 0.99^{100}\]`)).toEqual([
      { kind: "text", text: "Cost is " },
      { kind: "math", tex: "0.99^{100} \\approx 0.37", display: false },
      { kind: "text", text: " for $set. " },
      { kind: "math", tex: "p = 1 - 0.99^{100}", display: true },
    ]);
  });
});
