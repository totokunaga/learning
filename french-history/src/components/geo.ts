/** Longitude and latitude in degrees, east and north positive. */
export type LonLat = readonly [lon: number, lat: number];

/** Pixels per degree of latitude in the map's SVG coordinates. */
const SCALE = 40;
const WEST = -5.5;
const NORTH = 51.6;
const COS_LAT = Math.cos((46.5 * Math.PI) / 180);

export const MAP_WIDTH = Math.round((10 - WEST) * COS_LAT * SCALE);
export const MAP_HEIGHT = Math.round((NORTH - 41.2) * SCALE);

/** Equirectangular projection centered on France. Fine at this scale, and every lesson shares it. */
export const project = ([lon, lat]: LonLat): readonly [x: number, y: number] => [
  (lon - WEST) * COS_LAT * SCALE,
  (NORTH - lat) * SCALE,
];

export const pathOf = (points: readonly LonLat[], closed = true) =>
  points.map((p, i) => `${i ? "L" : "M"}${project(p).map((v) => v.toFixed(1)).join(" ")}`).join(" ") +
  (closed ? " Z" : "");

/**
 * Mainland France today, simplified to about 70 points. Clockwise from Dunkirk.
 * Lesson region tables slice this by index, so an edit must keep each point's index.
 */
export const MAINLAND: readonly LonLat[] = [
  [2.37, 51.05], [1.85, 50.95], [1.6, 50.7], [1.6, 50.2], [1.35, 50.05], [0.6, 49.85], [0.1, 49.5],
  [-0.2, 49.3], [-1.1, 49.38], [-1.3, 49.6], [-1.6, 49.66], [-1.95, 49.72], [-1.8, 49.4], [-1.6, 48.85],
  [-1.5, 48.64], [-2.0, 48.65], [-2.7, 48.55], [-3.2, 48.85], [-4.0, 48.7], [-4.75, 48.5], [-4.5, 48.3],
  [-4.7, 48.04], [-4.2, 47.8], [-3.4, 47.72], [-2.8, 47.5], [-2.2, 47.27], [-2.1, 46.9], [-1.8, 46.5],
  [-1.15, 46.15], [-1.2, 45.8], [-1.05, 45.6], [-1.25, 45.1], [-1.2, 44.65], [-1.35, 44.0], [-1.56, 43.48],
  [-1.78, 43.36], [-1.4, 43.05], [-0.7, 42.85], [0.0, 42.7], [0.7, 42.85], [1.45, 42.45], [2.0, 42.4],
  [2.5, 42.35], [3.17, 42.44], [3.05, 42.8], [3.2, 43.1], [3.7, 43.4], [4.0, 43.55], [4.6, 43.4],
  [5.0, 43.35], [5.35, 43.3], [5.93, 43.1], [6.65, 43.25], [7.0, 43.55], [7.27, 43.7], [7.5, 43.78],
  [7.65, 44.15], [7.0, 44.25], [6.9, 44.85], [6.6, 45.1], [7.1, 45.25], [6.85, 45.83], [6.8, 46.4],
  [6.2, 46.2], [6.1, 46.4], [6.45, 46.95], [7.0, 47.45], [7.58, 47.58], [7.55, 48.1], [7.8, 48.6],
  [8.2, 48.97], [7.6, 49.15], [6.75, 49.2], [6.36, 49.47], [5.8, 49.55], [4.85, 50.15], [4.15, 49.95],
  [3.1, 50.78], [2.55, 51.09],
];

export const CORSICA: readonly LonLat[] = [
  [9.4, 43.0], [9.55, 42.6], [9.55, 42.1], [9.2, 41.37], [8.8, 41.6], [8.6, 41.9], [8.65, 42.4], [9.1, 42.7],
];

/** Places more than one lesson marks on the map. A lesson adds its own places in its own table. */
export const PLACES = {
  paris: [2.35, 48.86],
  lyon: [4.83, 45.76],
  marseille: [5.37, 43.3],
  bordeaux: [-0.58, 44.84],
  reims: [4.03, 49.26],
  orleans: [1.9, 47.9],
  rouen: [1.1, 49.44],
  tours: [0.69, 47.39],
  poitiers: [0.34, 46.58],
  nimes: [4.36, 43.84],
  avignon: [4.81, 43.95],
  versailles: [2.13, 48.8],
  calais: [1.85, 50.95],
  aachen: [6.08, 50.78],
  alesia: [4.5, 47.54],
} as const satisfies Record<string, LonLat>;

export type PlaceId = keyof typeof PLACES;
