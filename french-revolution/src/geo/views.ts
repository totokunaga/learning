import type { Bounds } from "./project";

/**
 * A rectangle of the earth that a map shows. A "region" view draws Natural Earth land, rivers,
 * borders, departments, and France in 1789. A "city" view draws the Seine and the Farmers-General
 * wall from OpenStreetMap instead. `bun run geo` writes one data file per view.
 */
export type View = Bounds & { id: ViewId; kind: "region" | "city" };

export type ViewId = "france" | "northeast" | "europe" | "mediterranean" | "caribbean" | "paris" | "paris-versailles";

/** Metropolitan France with Corsica, and the edges of its neighbors. */
export const FRANCE: View = { id: "france", kind: "region", west: -5.4, east: 10, south: 41.25, north: 51.35 };

/** Paris to Brussels, Koblenz, and Mainz: the flight to Varennes and the frontier war of 1792. */
export const NORTHEAST: View = { id: "northeast", kind: "region", west: 1.7, east: 8.5, south: 48.35, north: 51.15 };

/** Lisbon to Warsaw and Naples: the wars of the coalitions and the Italian campaign. */
export const EUROPE: View = { id: "europe", kind: "region", west: -10, east: 25, south: 36, north: 56 };

/** Toulon to Cairo and Acre: the Egyptian campaign of 1798 and 1799. */
export const MEDITERRANEAN: View = { id: "mediterranean", kind: "region", west: 2, east: 36.5, south: 28.8, north: 46 };

/** Eastern Cuba to Martinique: Saint-Domingue, Guadeloupe, and their neighbors. */
export const CARIBBEAN: View = { id: "caribbean", kind: "region", west: -75.5, east: -60.5, south: 14.2, north: 20.6 };

/** Paris inside the Farmers-General wall, which marked the city's limit from the 1780s. */
export const PARIS: View = { id: "paris", kind: "city", west: 2.262, east: 2.418, south: 48.818, north: 48.894 };

/** Paris and Versailles, for the march of 5 and 6 October 1789. */
export const PARIS_VERSAILLES: View = { id: "paris-versailles", kind: "city", west: 2.075, east: 2.43, south: 48.775, north: 48.9 };

export const VIEWS: Readonly<Record<ViewId, View>> = {
  france: FRANCE,
  northeast: NORTHEAST,
  europe: EUROPE,
  mediterranean: MEDITERRANEAN,
  caribbean: CARIBBEAN,
  paris: PARIS,
  "paris-versailles": PARIS_VERSAILLES,
};
