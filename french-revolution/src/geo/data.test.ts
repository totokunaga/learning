import { describe, expect, it } from "vitest";
import { loadView, loadedView, type ViewData } from "./data";
import { RIVERS } from "./names";
import { PARIS_PLACES } from "./paris";
import { projection, type LonLat } from "./project";
import { insideEvenOdd, parsePath } from "./shape";
import { VIEWS, type View } from "./views";

await Promise.all(Object.values(VIEWS).map((v) => loadView(v.id)));
const viewData = (id: View["id"]): ViewData => loadedView(id)!;

/** Whether a place falls inside a path of the view's data, read back the way the browser fills it. */
const inside = (view: View, d: string, at: LonLat) => insideEvenOdd(parsePath(d), projection(view).project(at));

const FRANCE = VIEWS.france;
const onLand = (view: View, at: LonLat) => inside(view, viewData(view.id).land, at) && !inside(view, viewData(view.id).lakes, at);

/** How far a place is from the nearest coastline, in SVG units, which are about a pixel on a wide screen. */
function toCoast(view: View, at: LonLat): number {
  const [px, py] = projection(view).project(at);
  let best = Infinity;
  for (const r of parsePath(viewData(view.id).land))
    for (let i = 0; i + 1 < r.length; i++) {
      const [[ax, ay], [bx, by]] = [r[i]!, r[i + 1]!];
      const len2 = (bx - ax) ** 2 + (by - ay) ** 2;
      const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / len2)) : 0;
      best = Math.min(best, Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay)));
    }
  return best;
}

describe("coastlines", () => {
  // Each port is on land or within 2 units of the coast, with land inland and open sea offshore.
  const ports: [string, View, town: LonLat, inland: LonLat, sea: LonLat][] = [
    ["Brest", FRANCE, [-4.49, 48.39], [-4.3, 48.45], [-4.75, 48.3]],
    ["Marseille", FRANCE, [5.37, 43.3], [5.45, 43.35], [5.3, 43.22]],
    ["Toulon", FRANCE, [5.93, 43.12], [5.93, 43.2], [5.93, 43.03]],
    ["Bordeaux", FRANCE, [-0.58, 44.84], [-0.5, 44.84], [-1.4, 44.84]],
    ["Ajaccio", FRANCE, [8.74, 41.93], [8.8, 41.98], [8.65, 41.85]],
    ["Cap-Français", VIEWS.caribbean, [-72.2, 19.76], [-72.25, 19.65], [-72.2, 19.9]],
    ["Pointe-à-Pitre", VIEWS.caribbean, [-61.53, 16.24], [-61.45, 16.3], [-61.5, 16.1]],
    ["Alexandria", VIEWS.mediterranean, [29.92, 31.2], [29.95, 31.1], [29.85, 31.35]],
  ];
  it.each(ports)("%s is on the coast", (_, view, town, inland, sea) => {
    expect(onLand(view, town) || toCoast(view, town) < 2).toBe(true);
    expect(onLand(view, inland)).toBe(true);
    expect(onLand(view, sea)).toBe(false);
  });

  it("puts inland towns on land in every view that shows them", () => {
    expect(onLand(FRANCE, [7.75, 48.58])).toBe(true); // Strasbourg
    expect(onLand(VIEWS.northeast, [5.04, 49.23])).toBe(true); // Varennes-en-Argonne
    expect(onLand(VIEWS.northeast, [4.77, 49.08])).toBe(true); // Valmy
    expect(onLand(VIEWS.europe, [16.37, 48.21])).toBe(true); // Vienna
    expect(onLand(VIEWS.mediterranean, [31.24, 30.04])).toBe(true); // Cairo
  });

});

describe("France in 1789", () => {
  const k = viewData("france").kingdom1789!;
  const excluded = (id: string) => k.excluded.find((x) => x.id === id)!.d;
  const french = (at: LonLat) => inside(FRANCE, k.d, at);

  it("includes the old provinces and Corsica", () => {
    for (const at of [[2.35, 48.86], [4.84, 45.76], [-1.55, 47.22], [7.75, 48.58], [8.74, 41.93], [5.04, 49.23]] as LonLat[]) expect(french(at)).toBe(true);
  });

  it("leaves out Savoy, Nice, the papal Comtat, Mulhouse, and Montbéliard", () => {
    expect(french([5.92, 45.57])).toBe(false); // Chambéry
    expect(inside(FRANCE, excluded("savoy"), [5.92, 45.57])).toBe(true);
    expect(french([7.27, 43.71])).toBe(false); // Nice
    expect(inside(FRANCE, excluded("nice"), [7.27, 43.71])).toBe(true);
    expect(french([4.81, 43.95])).toBe(false); // Avignon
    expect(french([5.05, 44.06])).toBe(false); // Carpentras
    expect(inside(FRANCE, excluded("comtat"), [5.05, 44.06])).toBe(true);
    expect(french([7.34, 47.75])).toBe(false); // Mulhouse
    expect(french([6.8, 47.51])).toBe(false); // Montbéliard
  });

  it("keeps Provence west of the Var and the Luberon French", () => {
    expect(french([6.92, 43.66])).toBe(true); // Grasse
    expect(french([7.02, 43.55])).toBe(true); // Cannes
    expect(french([5.4, 43.88])).toBe(true); // Apt
  });
});

describe("departments", () => {
  const depts = viewData("france").departments;
  const at = (code: string, place: LonLat) => inside(FRANCE, depts.find((d) => d.code === code)!.d, place);

  it("has all 96 metropolitan departments with names in both languages", () => {
    expect(depts).toHaveLength(96);
    expect(depts.find((d) => d.code === "85")!.name).toEqual({ en: "Vendée", ja: "ヴァンデ県" });
    expect(depts.every((d) => d.name.en && d.name.ja)).toBe(true);
  });

  it("puts towns in their departments", () => {
    expect(at("55", [5.04, 49.23])).toBe(true); // Varennes, Meuse
    expect(at("51", [4.77, 49.08])).toBe(true); // Valmy, Marne
    expect(at("13", [5.4, 43.3])).toBe(true); // Marseille, Bouches-du-Rhône
    expect(at("75", [2.35, 48.86])).toBe(true); // Paris
  });
});

describe("rivers", () => {
  it("keeps every named river somewhere, and the Seine and Loire in France", () => {
    const seen = new Set(Object.values(VIEWS).flatMap((v) => viewData(v.id).rivers.map((r) => r.id)));
    expect([...seen].sort()).toEqual(Object.keys(RIVERS).sort());
    const ids = viewData("france").rivers.map((r) => r.id);
    expect(ids).toContain("seine");
    expect(ids).toContain("loire");
  });
});

describe("Paris", () => {
  const paris = viewData("paris");
  const inWall = (at: LonLat) => inside(VIEWS.paris, paris.wall, at);
  const inSeine = (at: LonLat) => inside(VIEWS.paris, paris.water, at);
  const { versailles, ...city } = PARIS_PLACES;

  it("puts every landmark inside the Farmers-General wall and on dry land", () => {
    for (const [id, p] of Object.entries(city)) {
      expect(inWall(p.at), id).toBe(true);
      expect(inSeine(p.at), id).toBe(false);
    }
  });

  /** How far north and south of a place the Seine begins, in degrees of latitude, or null within 400 m. */
  const seineAround = ([lon, lat]: LonLat) => {
    const reach = (sign: number) => {
      for (let d = 0.0001; d < 0.0036; d += 0.0001) if (inSeine([lon, lat + sign * d])) return d;
      return null;
    };
    return [reach(1), reach(-1)];
  };

  it("puts Notre-Dame and the Conciergerie on the Île de la Cité, with the Seine on both sides", () => {
    for (const p of [PARIS_PLACES.notreDame, PARIS_PLACES.conciergerie]) expect(seineAround(p.at).every((d) => d !== null)).toBe(true);
    expect(seineAround(PARIS_PLACES.bastille.at)[0]).toBeNull();
  });

  it("runs the Seine between the Place de la Révolution and the Invalides", () => {
    expect(inSeine([2.3197, 48.8633])).toBe(true); // under the Pont de la Concorde
    expect(PARIS_PLACES.placeDeLaRevolution.at[1]).toBeGreaterThan(48.8639);
    expect(PARIS_PLACES.invalides.at[1]).toBeLessThan(48.8627);
  });

  it("puts Versailles outside Paris", () => {
    expect(inside(VIEWS["paris-versailles"], viewData("paris-versailles").wall, versailles.at)).toBe(false);
    expect(inside(VIEWS["paris-versailles"], viewData("paris-versailles").wall, PARIS_PLACES.bastille.at)).toBe(true);
  });
});
