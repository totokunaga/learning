import { describe, expect, it } from "vitest";
import { TRIP } from "../shared/trip";
import { applyKey, centroid, changedCount, KEYS, keyAt, keyCenter, senseGrid, tapsFor, type Key } from "./keyboard";
import { parseInput, type UrlParts } from "./url";

const key = (id: string): Key => KEYS.find((k) => k.id === id)!;
const typed = (text: string) =>
  tapsFor(text)
    .map((p) => keyAt(centroid(senseGrid(p))!))
    .reduce(applyKey, "");

describe("touch to keypress", () => {
  it("a finger lights up several crossings, not one", () => {
    const n = changedCount(senseGrid(keyCenter(key("g"))));
    expect(n).toBeGreaterThanOrEqual(6);
    expect(n).toBeLessThanOrEqual(16);
  });

  it("the controller reports a point within one unit of the finger on every key", () => {
    for (const k of KEYS) {
      const finger = keyCenter(k);
      const p = centroid(senseGrid(finger))!;
      expect(Math.hypot(p.x - finger.x, p.y - finger.y), k.id).toBeLessThan(1);
      expect(keyAt(p)?.id).toBe(k.id);
    }
  });

  it("a thumb that lands off center still types the text it aims for", () => {
    expect(typed("www.example.com")).toBe("www.example.com");
    expect(typed("how cats purr")).toBe("how cats purr");
  });

  it("a tap in the gap between two keys picks one of them, and a tap off the keyboard picks none", () => {
    const e = key("e");
    expect(["e", "r"]).toContain(keyAt({ x: e.x + e.w + 2, y: e.y + 10 })?.id);
    expect(keyAt({ x: 5, y: 85 })).toBeNull();
  });

  it("backspace removes the last letter and Enter leaves the text alone", () => {
    expect(applyKey("abc", key("backspace"))).toBe("ab");
    expect(applyKey("abc", key("enter"))).toBe("abc");
    expect(applyKey("", key("backspace"))).toBe("");
  });

  it("no finger means no touch", () => {
    expect(centroid(senseGrid({ x: -500, y: -500 }))).toBeNull();
  });
});

describe("reading the address bar", () => {
  const url = (text: string): UrlParts => {
    const r = parseInput(text);
    if (r.kind !== "url") throw new Error(`${text} read as ${r.kind}`);
    return r.parts;
  };

  it("splits the trip's URL into scheme, host, port, and path", () => {
    const p = url(TRIP.url);
    expect(p).toMatchObject({ scheme: "https", host: TRIP.host, port: TRIP.serverPort, path: TRIP.path, query: "", fragment: "" });
    expect(p.filled).toEqual(["port"]);
  });

  it("fills in https, port 443, and / for a bare host name", () => {
    const p = url("www.example.com");
    expect(p).toMatchObject({ scheme: "https", host: "www.example.com", port: 443, path: "/" });
    expect(p.filled).toEqual(["scheme", "port", "path"]);
  });

  it("uses port 80 for http and keeps a port, query, and fragment that were typed", () => {
    expect(url("http://www.example.com/").port).toBe(80);
    const p = url("https://www.example.com:8443/hello.html?lang=ja#top");
    expect(p).toMatchObject({ port: 8443, path: "/hello.html", query: "lang=ja", fragment: "top", filled: [] });
    expect(url("https://www.example.com:443/").filled).toEqual([]);
  });

  it("treats words as a search and builds the search engine's URL", () => {
    expect(parseInput("how do phones work")).toEqual({
      kind: "search",
      query: "how do phones work",
      url: "https://search.example/search?q=how+do+phones+work",
    });
    expect(parseInput("cats").kind).toBe("search");
    expect(parseInput("   ").kind).toBe("empty");
  });
});
