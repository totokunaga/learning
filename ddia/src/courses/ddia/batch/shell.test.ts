import { describe, expect, it } from "vitest";
import { COMMANDS, LOG, runPipeline, shown } from "./shell";

const last = (field: 1 | 3) => runPipeline(LOG, field).at(-1)!.map(shown);

describe("the log pipeline", () => {
  it("prints the three most visited pages, busiest first", () => {
    expect(last(3)).toEqual(["5 /home", "3 /news", "2 /shop"]);
  });

  it("prints the three busiest visitors when awk prints field 1", () => {
    expect(last(1)).toEqual(["5 198.51.100.4", "3 203.0.113.7", "2 192.0.2.10"]);
  });

  it("has one output per command, starting with the log itself", () => {
    const outputs = runPipeline(LOG, 3);
    expect(outputs).toHaveLength(COMMANDS.length);
    expect(outputs[0]!.map(shown)).toEqual(LOG);
  });

  it("puts equal pages next to each other after sort, so uniq -c counts every line once", () => {
    const [, , sorted, counted] = runPipeline(LOG, 3);
    expect(sorted!.map(shown)).toEqual([...sorted!.map(shown)].sort());
    expect(counted!.reduce((n, r) => n + r.count!, 0)).toBe(LOG.length);
    expect(new Set(counted!.map((r) => r.text)).size).toBe(counted!.length);
  });

  it("breaks ties in sort -r -n by the whole line, reversed, like GNU sort", () => {
    const ranked = runPipeline(LOG, 3)[4]!.map(shown);
    expect(ranked.slice(-2)).toEqual(["1 /team", "1 /blog"]);
  });

  it("never changes the input log", () => {
    const before = [...LOG];
    runPipeline(LOG, 1);
    runPipeline(LOG, 3);
    expect(LOG).toEqual(before);
  });
});
