import { describe, expect, it } from "vitest";
import { session, STEPS, WINDOW, type Mode, type TaskId } from "./window";

const modes: readonly Mode[] = ["manual", "map"];
const tasks: readonly TaskId[] = ["rule", "mail", "search"];

describe("context window", () => {
  it("always adds up to the size of the window", () => {
    for (const mode of modes)
      for (const task of tasks)
        for (let done = 0; done <= STEPS.length; done++) {
          const s = session(mode, task, done);
          expect(s.map + s.needed + s.unneeded + s.work + s.free, `${mode} ${task} ${done}`).toBe(WINDOW);
          expect(s.free).toBeGreaterThanOrEqual(0);
        }
  });

  it("pushes the spec and other early steps out when the manual is loaded", () => {
    expect(session("manual", "rule", 5).lost).toEqual([]);
    expect(session("manual", "rule", 6).lost).toEqual(["spec", "code"]);
    expect(session("manual", "rule", STEPS.length).lost).toEqual(["spec", "code", "write"]);
  });

  it("finishes every task with nothing lost and room to spare when the map is loaded", () => {
    for (const task of tasks) {
      const s = session("map", task, STEPS.length);
      expect(s.lost).toEqual([]);
      expect(s.unneeded).toBe(0);
      expect(s.free).toBeGreaterThan(40);
    }
  });
});
