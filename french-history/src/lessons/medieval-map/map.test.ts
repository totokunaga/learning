import { describe, expect, it } from "vitest";
import type { LonLat } from "../../components/geo";
import { onLand } from "./coast";
import { area, distanceKm, inside } from "./geometry";
import { REGION_IDS, REGIONS, type RegionId } from "./regions";

const regionsAt = (p: LonLat) => REGION_IDS.filter((id) => inside(p, REGIONS[id].ring));

const CITIES: readonly [name: string, at: LonLat, region: RegionId][] = [
  ["Bruges", [3.22, 51.21], "flanders"], ["Ghent", [3.72, 51.05], "flanders"], ["Lille", [3.06, 50.63], "flanders"],
  ["Calais", [1.86, 50.95], "calais"], ["Arras", [2.78, 50.29], "artois"], ["Saint-Omer", [2.25, 50.75], "artois"],
  ["Boulogne", [1.61, 50.73], "artois"], ["Abbeville", [1.83, 50.1], "ponthieu"], ["Crécy", [1.88, 50.25], "ponthieu"],
  ["Amiens", [2.3, 49.89], "picardy"], ["Saint-Quentin", [3.29, 49.85], "picardy"], ["Laon", [3.62, 49.56], "picardy"],
  ["Rouen", [1.1, 49.44], "normandy"], ["Caen", [-0.37, 49.18], "normandy"], ["Cherbourg", [-1.62, 49.64], "normandy"],
  ["Château Gaillard", [1.4, 49.24], "normandy"], ["Rennes", [-1.68, 48.11], "brittany"], ["Nantes", [-1.55, 47.22], "brittany"],
  ["Le Mans", [0.2, 48.0], "maine"], ["Laval", [-0.77, 48.07], "maine"], ["Paris", [2.35, 48.86], "paris"],
  ["Senlis", [2.59, 49.21], "paris"], ["Compiègne", [2.83, 49.42], "paris"], ["Saint-Denis", [2.36, 48.94], "paris"],
  ["Chartres", [1.49, 48.45], "blois"], ["Blois", [1.33, 47.59], "blois"], ["Orléans", [1.9, 47.9], "orleans"],
  ["Montargis", [2.73, 48.0], "orleans"], ["Patay", [1.7, 48.05], "orleans"], ["Reims", [4.03, 49.26], "champagne"],
  ["Troyes", [4.07, 48.3], "champagne"], ["Domrémy", [5.67, 48.44], "champagne"], ["Vaucouleurs", [5.67, 48.6], "champagne"],
  ["Angers", [-0.55, 47.47], "anjou"], ["Tours", [0.69, 47.39], "anjou"], ["Chinon", [0.24, 47.17], "anjou"],
  ["Bourges", [2.4, 47.08], "berry"], ["Dijon", [5.04, 47.32], "burgundy"], ["Auxerre", [3.57, 47.8], "burgundy"],
  ["Nevers", [3.16, 46.99], "burgundy"], ["Poitiers", [0.34, 46.58], "poitou"], ["La Rochelle", [-1.15, 46.16], "poitou"],
  ["Angoulême", [0.16, 45.65], "poitou"], ["Limoges", [1.26, 45.83], "limousin"], ["Périgueux", [0.72, 45.18], "limousin"],
  ["Cahors", [1.44, 44.45], "limousin"], ["Agen", [0.62, 44.2], "limousin"], ["Clermont", [3.08, 45.78], "auvergne"],
  ["Moulins", [3.33, 46.57], "auvergne"], ["Lyon", [4.83, 45.76], "lyonnais"], ["Bordeaux", [-0.58, 44.84], "gascony"],
  ["Castillon", [-0.04, 44.85], "gascony"], ["Bayonne", [-1.47, 43.49], "gascony"], ["Pau", [-0.37, 43.3], "pyrenees"],
  ["Auch", [0.59, 43.65], "pyrenees"], ["Toulouse", [1.44, 43.6], "toulouse"], ["Albi", [2.15, 43.93], "toulouse"],
  ["Carcassonne", [2.35, 43.21], "languedoc"], ["Nîmes", [4.36, 43.84], "languedoc"], ["Le Puy", [3.88, 45.04], "languedoc"],
];

describe("regions of the medieval kingdom", () => {
  it.each(CITIES)("puts %s in exactly one region, the right one", (_, at, region) => {
    expect(regionsAt(at)).toEqual([region]);
  });

  it("leaves places outside the kingdom in no region", () => {
    for (const p of [[4.4, 51.22], [5.38, 49.16], [7.75, 48.58], [5.93, 45.57], [5.37, 43.3], [2.9, 42.7], [-0.13, 51.5]] as LonLat[])
      expect(regionsAt(p)).toEqual([]);
  });

  it("never stacks two regions over the same land", () => {
    for (let lon = -5; lon <= 6; lon += 0.1)
      for (let lat = 42.4; lat <= 51.5; lat += 0.1) {
        const p: LonLat = [lon, lat];
        if (onLand(p)) expect(regionsAt(p).length, `${lon.toFixed(1)}, ${lat.toFixed(1)}`).toBeLessThanOrEqual(1);
      }
  });

  it("puts each region's label inside it", () => {
    for (const id of REGION_IDS) expect(regionsAt(REGIONS[id].label)).toEqual([id]);
  });
});

describe("coastline", () => {
  it("knows land from sea", () => {
    for (const p of [[2.35, 48.86], [6.08, 50.78], [12.5, 41.9], [-4.78, 37.88], [-0.13, 51.5], [10.0, 56.2]] as LonLat[])
      expect(onLand(p), String(p)).toBe(true);
    for (const p of [[-4, 45.5], [11.5, 40.5], [3, 55], [5, 41], [15, 43], [-1, 50.3]] as LonLat[])
      expect(onLand(p), String(p)).toBe(false);
  });
});

describe("geometry", () => {
  it("measures a unit square and the distance from Paris to Orléans", () => {
    expect(area([[0, 0], [1, 0], [1, 1], [0, 1]])).toBe(1);
    expect(distanceKm([2.35, 48.86], [1.9, 47.9])).toBeCloseTo(111, -1);
  });
});
