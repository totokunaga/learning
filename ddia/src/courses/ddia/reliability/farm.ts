import { mulberry32, poisson } from "./random";

/** A storage cluster, one day at a time. Each disk holds one item, and copies of it sit on the next disks in line. */
export const CLUSTER_SIZES = [100, 1_000, 10_000] as const;
export type ClusterSize = (typeof CLUSTER_SIZES)[number];
export type Copies = 1 | 3;

export const DAYS_PER_YEAR = 365.25;

export type FarmInput = {
  readonly disks: number;
  /** Mean time to failure of one disk. The book gives 10 to 50 years. */
  readonly mttfYears: number;
  readonly copies: Copies;
  readonly days: number;
  /** The day a bug stops every disk at once, or null for independent faults only. */
  readonly bugDay: number | null;
  readonly seed: number;
};

/** What a day looked like: no fault, faults that copies covered, or faults that lost data. */
export type Outcome = "quiet" | "covered" | "lost";

export type FarmDay = {
  readonly day: number;
  /** Disks that broke this day. Each is replaced and refilled from a copy by the next day. */
  readonly died: readonly number[];
  readonly outcome: Outcome;
  /** Disk faults so far. */
  readonly faults: number;
  /** Items so far whose every copy was broken at the same time. */
  readonly lost: number;
};

export const faultsPerDay = (disks: number, mttfYears: number) => disks / (mttfYears * DAYS_PER_YEAR);

/** Item i lives on disks i, i+1, ... i+copies-1 (wrapping around). It is lost when all of them are down together. */
function lostItems(down: ReadonlySet<number>, disks: number, copies: Copies): number {
  const items = new Set<number>();
  for (const d of down)
    for (let k = 0; k < copies; k++) {
      const item = (d - k + disks) % disks;
      let all = true;
      for (let c = 0; c < copies && all; c++) all = down.has((item + c) % disks);
      if (all) items.add(item);
    }
  return items.size;
}

export function simulateFarm(input: FarmInput): FarmDay[] {
  const rng = mulberry32(input.seed);
  const lambda = faultsPerDay(input.disks, input.mttfYears);
  const out: FarmDay[] = [];
  let faults = 0;
  let lost = 0;
  for (let day = 1; day <= input.days; day++) {
    const down = new Set<number>();
    if (day === input.bugDay) for (let d = 0; d < input.disks; d++) down.add(d);
    else for (let n = poisson(rng, lambda); n > 0; n--) down.add(Math.floor(rng() * input.disks));
    const lostToday = lostItems(down, input.disks, input.copies);
    faults += down.size;
    lost += lostToday;
    out.push({
      day,
      died: [...down],
      outcome: down.size === 0 ? "quiet" : lostToday > 0 ? "lost" : "covered",
      faults,
      lost,
    });
  }
  return out;
}
