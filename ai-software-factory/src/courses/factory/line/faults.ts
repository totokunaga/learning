import { STATIONS, indexOf, type StationId } from "./stations";

export const FLAWS = ["vague-spec", "failing-test", "off-by-one", "leaked-secret", "slow-query"] as const;
export type FlawId = (typeof FLAWS)[number];

/** Stations that can be switched off. Without the other two there is nothing to build. */
export const SWITCHES = ["spec", "checks", "holdout", "decide", "watch"] as const satisfies readonly StationId[];
export type SwitchId = (typeof SWITCHES)[number];

/** What a station can do about a flaw. A person who reads code "might" see it. */
type Power = "catches" | "might" | "misses";

type Flaw = { from: StationId; power: Readonly<Record<SwitchId, Power>> };

export const FLAW: Readonly<Record<FlawId, Flaw>> = {
  // The hidden scenarios come from the spec, so a question that the spec skipped is missing there too.
  "vague-spec": { from: "intake", power: { spec: "catches", checks: "misses", holdout: "misses", decide: "might", watch: "catches" } },
  "failing-test": { from: "build", power: { spec: "misses", checks: "catches", holdout: "catches", decide: "might", watch: "catches" } },
  "off-by-one": { from: "build", power: { spec: "misses", checks: "misses", holdout: "catches", decide: "might", watch: "catches" } },
  // The app works as usual with a key in its code, so nothing that looks at behavior can see it.
  "leaked-secret": { from: "build", power: { spec: "misses", checks: "catches", holdout: "misses", decide: "might", watch: "misses" } },
  // The tests use a handful of bookings. The query is slow only with real amounts of data.
  "slow-query": { from: "build", power: { spec: "misses", checks: "misses", holdout: "misses", decide: "might", watch: "catches" } },
};

export type Stop = { station: StationId; result: "appears" | "off" | Power };

/** When the flaw is found, from best to worst. */
export type Found = "before-code" | "before-merge" | "after-release" | "never";

export type Trip = { stops: readonly Stop[]; caughtAt: StationId | null; found: Found };

const isSwitch = (id: StationId): id is SwitchId => (SWITCHES as readonly StationId[]).includes(id);

/** Follows a flaw down the line until a station surely catches it. A "might" is recorded, and the trip goes on as if the person missed it. */
export function follow(id: FlawId, off: ReadonlySet<SwitchId>): Trip {
  const flaw = FLAW[id];
  const start = indexOf(flaw.from);
  const stops: Stop[] = [];
  for (const { id: station } of STATIONS.slice(start)) {
    const result: Stop["result"] = station === flaw.from ? "appears" : !isSwitch(station) ? "misses" : off.has(station) ? "off" : flaw.power[station];
    stops.push({ station, result });
    if (result === "catches") return { stops, caughtAt: station, found: foundAt(station) };
  }
  return { stops, caughtAt: null, found: "never" };
}

function foundAt(station: StationId): Found {
  const i = indexOf(station);
  return i < indexOf("build") ? "before-code" : i < indexOf("watch") ? "before-merge" : "after-release";
}
