import { expect, it } from "vitest";
import { GOOD_RUNS } from "./satisfaction.scene";

it("draws the 92 good runs of 100 that the lesson talks about", () => expect(GOOD_RUNS).toBe(92));
