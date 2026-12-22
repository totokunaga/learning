import { describe, expect, it } from "vitest";
import { NET, nextHop, route, traceroute, type LinkKey } from "./network";

const none = new Set<LinkKey>();
const path = (r: ReturnType<typeof route>) => r.hops.map((h) => h.at);

describe("route", () => {
  it("takes the fewest hops from the phone to the server", () => {
    const r = route(NET, "phone", "server", none);
    expect(r.fate).toBe("delivered");
    expect(path(r)).toEqual(["phone", "home", "ispA", "ispB", "bbN", "dc", "server"]);
  });

  it("lowers the TTL by 1 at every router, starting from 64", () => {
    const r = route(NET, "phone", "server", none);
    expect(r.hops.map((h) => h.ttl)).toEqual([64, 64, 63, 62, 61, 60, 59]);
  });

  it("goes around a broken link", () => {
    const r = route(NET, "phone", "server", new Set<LinkKey>(["ispB-bbN"]));
    expect(r.fate).toBe("delivered");
    expect(path(r)).toEqual(["phone", "home", "ispA", "ispC", "bbS", "dc", "server"]);
  });

  it("uses the exchange when both short ways are broken", () => {
    const r = route(NET, "phone", "server", new Set<LinkKey>(["ispB-bbN", "ispC-bbS"]));
    expect(path(r)).toEqual(["phone", "home", "ispA", "ispB", "ix", "bbN", "dc", "server"]);
  });

  it("drops the packet when no way is left", () => {
    const r = route(NET, "phone", "server", new Set<LinkKey>(["home-ispA"]));
    expect(r.fate).toBe("noRoute");
    expect(path(r)).toEqual(["phone", "home"]);
  });

  it("drops the packet when its TTL runs out", () => {
    const r = route(NET, "phone", "server", none, 3);
    expect(r.fate).toBe("expired");
    expect(r.hops.at(-1)).toEqual({ at: "ispB", ttl: 1 });
  });

  it("lets each router know only its next step, which can differ by destination", () => {
    expect(nextHop(NET, "ispA", "server", none)).toBe("ispB");
    expect(nextHop(NET, "ispA", "dns", none)).toBe("ispC");
    expect(nextHop(NET, "ix", "server", none)).toBe("bbN");
  });
});

describe("traceroute", () => {
  it("names one more router with each probe and ends at the server", () => {
    const probes = traceroute(NET, "phone", "server", none);
    expect(probes.map((p) => p.from)).toEqual(["home", "ispA", "ispB", "bbN", "dc", "server"]);
    expect(probes.map((p) => p.ttl)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(probes.at(-1)!.reachedServer).toBe(true);
    expect(probes.slice(0, -1).every((p) => !p.reachedServer)).toBe(true);
  });

  it("shows the round trip jump at the undersea cable", () => {
    const probes = traceroute(NET, "phone", "server", none);
    const rtt = probes.map((p) => p.rttMs);
    for (let k = 1; k < rtt.length; k++) expect(rtt[k]!).toBeGreaterThan(rtt[k - 1]!);
    expect(rtt[3]!).toBeLessThan(15);
    expect(rtt[4]!).toBeGreaterThan(90);
  });
});
