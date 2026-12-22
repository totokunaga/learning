import { describe, expect, it } from "vitest";
import { APPS, BLAST, FACES, USES, facesOf, type BlastId } from "./blast";
import { cascade, downAt, singlePointsOfFailure, type Graph } from "./cascade";
import { INCIDENTS } from "./incidents";

describe("a failure spreading through what depends on it", () => {
  const site: Graph<"db" | "a" | "b" | "lb" | "site"> = {
    db: [],
    a: [["db"]],
    b: [["db"]],
    lb: [],
    site: [["lb"], ["a", "b"]],
  };

  it("nothing broken means nothing down", () => {
    expect(cascade(site, [])).toEqual([]);
  });

  it("goes down in waves, each one caused by the waves before it", () => {
    expect(cascade(site, ["db"])).toEqual([["db"], ["a", "b"], ["site"]]);
  });

  it("a part with a working alternative keeps going", () => {
    expect(downAt(site, ["a"]).has("site")).toBe(false);
    expect(downAt(site, ["a", "b"]).get("site")).toBe(1);
  });

  it("finds the parts that take the target down on their own", () => {
    expect(singlePointsOfFailure(site, "site")).toEqual(["db", "lb"]);
  });
});

describe("the blast radius stage", () => {
  const unhappy = (broken: BlastId[]) => FACES.filter((f) => downAt(BLAST, broken).has(f)).length;

  it("breaking one app makes only its own users unhappy", () => {
    const down = downAt(BLAST, ["chat"]);
    expect([...down.keys()].sort()).toEqual(["chat", ...facesOf("chat")].sort());
  });

  it("breaking shared storage takes down every app that keeps files there, and the status page with them", () => {
    const down = downAt(BLAST, ["storage"]);
    const apps = APPS.filter((a) => down.has(a));
    expect(apps).toEqual(APPS.filter((a) => USES[a].includes("storage")));
    expect(apps).toContain("status");
    expect(unhappy(["storage"])).toBe(apps.length * 3);
  });

  it("every app needs DNS, so breaking it makes every face unhappy", () => {
    expect(unhappy(["dns"])).toBe(FACES.length);
  });

  it("a shared service always reaches more people than any one app", () => {
    const most = Math.max(...APPS.map((a) => unhappy([a])));
    for (const p of ["storage", "dns", "payments"] as const) expect(unhappy([p])).toBeGreaterThan(most);
  });
});

describe("the three outages", () => {
  it("each starts with a cause, ends with a repair, and lists a report", () => {
    for (const i of INCIDENTS) {
      expect(i.steps[0]!.kind).toBe("cause");
      expect(i.steps.at(-1)!.kind).toBe("fix");
      expect(i.sources.length).toBeGreaterThan(0);
      for (const s of i.sources) expect(s.url).toMatch(/^https:\/\//);
    }
  });

  it("timed steps run forward", () => {
    for (const i of INCIDENTS) {
      const times = i.steps.flatMap((s) => (s.at === null ? [] : [s.at]));
      expect(times[0]).toBe(0);
      expect([...times].sort((a, b) => a - b)).toEqual(times);
    }
  });

  it("match the clock times in the reports", () => {
    const end = (id: string) => INCIDENTS.find((i) => i.id === id)!.steps.flatMap((s) => (s.at === null ? [] : [s.at]));
    // S3: 9:37 AM to 1:54 PM PST.
    expect(end("s3").at(-1)).toBe(4 * 60 + 17);
    // Facebook: about 15:40 to about 21:20 UTC.
    expect(end("facebook").at(-1)).toBe(5 * 60 + 40);
    // CrowdStrike: the bad file was live from 04:09 to 05:27 UTC.
    expect(end("crowdstrike")).toContain(78);
  });
});
