import { describe, expect, it } from "vitest";
import { FILES, markLines } from "./files";
import { LIMITS, replay, type RunId } from "./replay";

const last = async (id: RunId) => (await replay(id)).at(-1)!;

describe("file explorer", () => {
  it("points every note at exactly one line of the file, in reading order", () => {
    for (const f of FILES) {
      const lines = markLines(f);
      for (const m of f.marks) expect(f.source.split("\n").filter((l) => l.includes(m.find)), `${f.path} ${m.find}`).toHaveLength(1);
      expect(lines, f.path).toEqual([...lines].sort((a, b) => a - b));
    }
  });
});

describe("factory replay", () => {
  it("merges a correct version at the first attempt", async () => {
    expect((await replay("first-time")).map((f) => f.event.kind)).toEqual(["built", "gate", "gate", "merged"]);
  });

  it("tells the agent only that the holdout failed, and then merges the fix", async () => {
    const frames = await replay("fixes-itself");
    expect(frames.find((f) => f.event.kind === "gate" && f.event.failures.length > 0)).toMatchObject({
      event: { gate: "holdout", failures: ["back-to-back"] },
      told: ["holdout failed"],
    });
    expect(frames.find((f) => f.attempt === 2)?.told).toEqual(["holdout failed"]);
    expect(frames.at(-1)?.event).toEqual({ kind: "merged" });
  });

  it("names the failed cases after the visible tests, but not after the holdout", async () => {
    const frames = await replay("stuck");
    const told = [1, 2, 3].map((n) => frames.find((f) => f.attempt === n)?.told);
    expect(told).toEqual([[], ["same-time", "partial-overlap"], ["holdout failed"]]);
  });

  it("hands a stuck job to a person after the last allowed attempt", async () => {
    const end = await last("stuck");
    expect(end.event).toEqual({ kind: "handoff", reason: "out-of-attempts" });
    expect(end.attempt).toBe(LIMITS.attempts);
    expect(end.failures).toEqual(["back-to-back"]);
  });

  it("hands a high-risk change to a person even when every gate passes", async () => {
    const frames = await replay("high-risk");
    expect(frames.flatMap((f) => (f.event.kind === "gate" ? f.event.failures : []))).toEqual([]);
    expect(frames.at(-1)?.event).toEqual({ kind: "handoff", reason: "high-risk" });
  });

  it("adds up the tokens of every attempt", async () => {
    const [once, thrice] = [await last("first-time"), await last("stuck")];
    expect(thrice.tokens).toBe(3 * once.tokens);
  });
});
