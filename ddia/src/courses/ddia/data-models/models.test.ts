import { describe, expect, it } from "vitest";
import { MODELS, copiesOfName, run } from "./models";
import { queryLines } from "./queries";

describe("three data models", () => {
  it("give the same answers to the same questions", () => {
    for (const m of MODELS) {
      expect(run(m, "resume").people).toEqual(["lucy"]);
      expect(run(m, "acme").people).toEqual(["lucy", "mei"]);
      expect(run(m, "emigrants").people).toEqual(["lucy"]);
    }
  });

  it("read a whole résumé from one document, but from four tables", () => {
    expect(run("document", "resume").reads).toBe(1);
    expect(run("relational", "resume").reads).toBe(7);
    expect(new Set(run("relational", "resume").steps.map((s) => s.split(":")[1])).size).toBe(4);
  });

  it("scan every document when the question crosses documents", () => {
    expect(run("document", "acme").scansAll).toBe(true);
    expect(run("relational", "acme").scansAll).toBe(false);
    expect(run("graph", "acme").scansAll).toBe(false);
  });

  it("write the place question most briefly in Cypher", () => {
    expect(queryLines("graph", "emigrants")).toBe(3);
    expect(queryLines("relational", "emigrants")).toBeGreaterThan(3 * queryLines("graph", "emigrants"));
    expect(queryLines("document", "resume")).toBe(1);
  });

  it("keep a name once with ids and once per résumé in documents", () => {
    expect(copiesOfName("relational", "acme")).toBe(1);
    expect(copiesOfName("document", "acme")).toBe(2);
    expect(copiesOfName("document", "hill")).toBe(2);
  });

  it("count each graph vertex once and never count edges", () => {
    const g = run("graph", "emigrants");
    expect(g.steps.filter((s) => s.startsWith("v:")).length).toBeGreaterThan(g.reads);
    expect(g.reads).toBe(new Set(g.steps.filter((s) => s.startsWith("v:"))).size);
  });
});
