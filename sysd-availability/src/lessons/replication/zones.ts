import { parallel, type Availability } from "../shared/availability";

export const REGIONS = ["1", "2"] as const;
export type RegionId = (typeof REGIONS)[number];
export const ZONE_LETTERS = ["a", "b", "c"] as const;
export type ZoneId = `${RegionId}${(typeof ZONE_LETTERS)[number]}`;

export const regionOf = (z: ZoneId) => z[0] as RegionId;

export const DEPLOYMENTS = ["one-zone", "multi-zone", "multi-region"] as const;
export type DeploymentId = (typeof DEPLOYMENTS)[number];

/** Where each deployment puts its three copies. */
export const PLACEMENT: Readonly<Record<DeploymentId, readonly ZoneId[]>> = {
  "one-zone": ["1a", "1a", "1a"],
  "multi-zone": ["1a", "1b", "1c"],
  "multi-region": ["1a", "1b", "2a"],
};

export const INCIDENTS = ["none", "server", "zone", "region", "update"] as const;
export type Incident = (typeof INCIDENTS)[number];

/** Zone 1a and region 1 are where every incident strikes, so each deployment faces the same event. */
export const STRUCK_ZONE: ZoneId = "1a";
export const STRUCK_REGION: RegionId = "1";

/** Does the incident take down copy number `index`, which sits in `zone`? */
export function hits(incident: Incident, zone: ZoneId, index: number): boolean {
  switch (incident) {
    case "none":
      return false;
    case "server":
      return index === 0;
    case "zone":
      return zone === STRUCK_ZONE;
    case "region":
      return regionOf(zone) === STRUCK_REGION;
    case "update":
      return true;
  }
}

export function survivors(d: DeploymentId, incident: Incident): number {
  return PLACEMENT[d].filter((z, i) => !hits(incident, z, i)).length;
}

export const isUp = (d: DeploymentId, incident: Incident) => survivors(d, incident) > 0;

/** Each copy on its own. */
export const SERVER_AVAILABILITY: Availability = 0.99;

/** What lesson 6's formula promises. It only counts copies, so it is the same for every deployment. */
export const promised = (d: DeploymentId): Availability => parallel(PLACEMENT[d].map(() => SERVER_AVAILABILITY));
