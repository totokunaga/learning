import { describe, expect, it } from "vitest";
import { PAGE_HTML } from "../shared/trip";
import { AGES, COPY_ETAG, DIRECTIVES, exchange, headerValue, NEW_ETAG, PAGE_BYTES, visit, type Directive } from "./freshness";
import { apply, EMPTY, load, READ_MS } from "./ladder";

describe("the cache ladder", () => {
  it("the first load goes to the network and leaves a copy in memory and on disk", () => {
    const first = load(EMPTY);
    expect(first.source).toBe("network");
    expect(first.looked).toEqual(["memory", "disk", "network"]);
    expect(first.ms).toBe(100);
    expect(first.after).toEqual({ memory: true, disk: true });
  });

  it("the second load comes from memory without looking any further", () => {
    const second = load(load(EMPTY).after);
    expect(second.source).toBe("memory");
    expect(second.looked).toEqual(["memory"]);
  });

  it("closing the app empties memory, so the next load comes from disk and refills memory", () => {
    const copies = apply(load(EMPTY).after, "close-app");
    expect(copies).toEqual({ memory: false, disk: true });
    const next = load(copies);
    expect(next.source).toBe("disk");
    expect(next.after).toEqual({ memory: true, disk: true });
  });

  it("clearing browsing data sends the next load back to the network", () => {
    expect(load(apply({ memory: true, disk: true }, "clear-data")).source).toBe("network");
  });

  it("each step down the ladder is at least 100 times slower", () => {
    expect(READ_MS.disk / READ_MS.memory).toBeGreaterThanOrEqual(100);
    expect(READ_MS.network / READ_MS.disk).toBeGreaterThanOrEqual(100);
  });
});

describe("freshness", () => {
  const maxAge = (seconds: number): Directive => ({ kind: "max-age", seconds });

  it("a copy 10 minutes old under max-age=3600 is used without the network (the quiz)", () => {
    expect(visit(600, maxAge(3600), true)).toEqual({ kind: "use-copy" });
  });

  it("a copy as old as max-age is stale, and the server answers 304 with no body when nothing changed", () => {
    expect(visit(3600, maxAge(3600), false)).toEqual({ kind: "revalidate", status: 304, bodyBytes: 0 });
  });

  it("a stale copy of a page that changed gets a 200 with the whole page", () => {
    expect(visit(7200, maxAge(3600), true)).toEqual({ kind: "revalidate", status: 200, bodyBytes: PAGE_BYTES });
  });

  it("no-cache checks with the server even when the copy is brand new", () => {
    expect(visit(0, { kind: "no-cache" }, false).kind).toBe("revalidate");
  });

  it("no-store always downloads the whole page", () => {
    for (const age of AGES)
      expect(visit(age, { kind: "no-store" }, false)).toEqual({ kind: "download", status: 200, bodyBytes: PAGE_BYTES });
  });

  it("every max-age in the menu is one of the slider's ages, so the fresh zone ends on a tick", () => {
    for (const d of DIRECTIVES) if (d.kind === "max-age") expect(AGES).toContain(d.seconds);
  });

  it("writes headers the way a server does", () => {
    expect(DIRECTIVES.map(headerValue)).toEqual(["max-age=60", "max-age=3600", "max-age=86400", "no-cache", "no-store"]);
  });

  it("counts the page in UTF-8 bytes, so each Japanese character counts as 3", () => {
    expect(PAGE_BYTES).toBe(PAGE_HTML.length + 2 * [..."こんにちは"].length);
  });
});

describe("the messages on the wire", () => {
  const hour: Directive = { kind: "max-age", seconds: 3600 };

  it("a fresh copy sends nothing at all", () => {
    expect(exchange(visit(600, hour, false), hour)).toEqual([]);
  });

  it("a stale copy asks with its version label, and an unchanged page comes back as 304 with no body", () => {
    const [ask, answer] = exchange(visit(7200, hour, false), hour);
    expect(ask!.lines).toContain(`If-None-Match: ${COPY_ETAG}`);
    expect(answer!.lines[0]).toBe("HTTP/1.1 304 Not Modified");
    expect(answer!.bodyBytes).toBe(0);
  });

  it("a changed page comes back whole, with a new version label", () => {
    const [, answer] = exchange(visit(7200, hour, true), hour);
    expect(answer!.lines[0]).toBe("HTTP/1.1 200 OK");
    expect(answer!.lines).toContain(`ETag: ${NEW_ETAG}`);
    expect(answer!.bodyBytes).toBe(PAGE_BYTES);
  });

  it("no-store asks without a version label, because there is no copy", () => {
    const d: Directive = { kind: "no-store" };
    const [ask] = exchange(visit(0, d, false), d);
    expect(ask!.lines).toEqual(["GET /hello.html HTTP/1.1"]);
  });
});
