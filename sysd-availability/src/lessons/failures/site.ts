import type { Graph } from "../outages/cascade";

export type SitePart = "site" | "dns" | "lb" | "web-a" | "web-b" | "db" | "power";

/**
 * A small website. Users need DNS and the load balancer. The load balancer needs one of two web
 * servers, and both web servers need the database. Everything in the data center needs its power.
 */
export const SITE: Graph<SitePart> = {
  site: [["dns"], ["lb"]],
  dns: [],
  lb: [["web-a", "web-b"], ["power"]],
  "web-a": [["db"], ["power"]],
  "web-b": [["db"], ["power"]],
  db: [["power"]],
  power: [],
};

export const PARTS: readonly Exclude<SitePart, "site">[] = ["dns", "lb", "web-a", "web-b", "db", "power"];

/** The other web server, for the parts that have one. */
export const TWIN: Partial<Record<SitePart, SitePart>> = { "web-a": "web-b", "web-b": "web-a" };
