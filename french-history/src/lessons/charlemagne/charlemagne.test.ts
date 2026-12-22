import { describe, expect, it } from "vitest";
import type { LonLat } from "../../components/geo";
import { onLand } from "../medieval-map/coast";
import { inside } from "../medieval-map/geometry";
import { KINGDOMS, RAIDS, STEPS, kingdomOf, type KingdomId } from "./after";
import { BRITTANY, EUROPE, NORMANDY_911, PLACES, projectEurope, viewBoxOf, WEST } from "./europe";
import { PHRASES, wordOf } from "./oaths";
import { AREAS, EVENTS, FIRST, LAST, eventAt, ringOf, statusAt, titleAt, type AreaId, type Status } from "./realm";

const area = (id: AreaId) => AREAS.find((a) => a.id === id)!;
const status = (id: AreaId, year: number): Status => statusAt(area(id), year);
const areasAt = (p: LonLat) => AREAS.filter((a) => inside(p, ringOf(a.id))).map((a) => a.id);

describe("Charlemagne's realm, 768 to 814", () => {
  it("starts with the Frankish kingdom and Bavaria under Tassilo, and no Saxony or Italy", () => {
    expect(status("francia", FIRST)).toBe("held");
    expect(status("bavaria", FIRST)).toBe("dependent");
    expect(status("saxony", FIRST)).toBe("outside");
    expect(status("lombardy", FIRST)).toBe("outside");
  });

  it("adds the Lombard kingdom in 774, Bavaria in 788, and Barcelona in 801", () => {
    expect(status("lombardy", 773)).toBe("fighting");
    expect(status("lombardy", 774)).toBe("held");
    expect(status("bavaria", 787)).toBe("dependent");
    expect(status("bavaria", 788)).toBe("held");
    expect(status("spanishMarch", 800)).toBe("fighting");
    expect(status("spanishMarch", 801)).toBe("held");
  });

  it("fights the Saxons from 772 to 803 and holds Saxony at his death, but never all of Brittany", () => {
    for (let y = 772; y <= 803; y++) expect(status("saxony", y)).toBe("fighting");
    expect(status("saxony", LAST)).toBe("held");
    expect(status("brittany", LAST)).not.toBe("held");
  });

  it("calls him emperor only from 800", () => {
    expect(titleAt(799).en).not.toBe("Emperor");
    expect(titleAt(800).en).toBe("Emperor");
    expect(eventAt(800).place).toBe("rome");
  });

  it("lists events in date order, from his accession to his death at Aachen", () => {
    const years = EVENTS.map((e) => e.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(years[0]).toBe(FIRST);
    expect(EVENTS.at(-1)).toMatchObject({ year: LAST, place: "aachen" });
  });

  it("puts each city in the right land, and each land's label inside it", () => {
    const cases: [LonLat, AreaId][] = [
      [PLACES.paris, "francia"], [PLACES.aachen, "francia"], [PLACES.pavia, "lombardy"], [PLACES.rome, "rome"],
      [PLACES.regensburg, "bavaria"], [PLACES.verden, "saxony"], [PLACES.barcelona, "spanishMarch"],
      [[16.37, 48.21], "avars"], [[-4.1, 48.0], "brittany"], [[-1.68, 48.11], "francia"], [[12.2, 44.42], "ravenna"], [[14.78, 41.13], "benevento"],
    ];
    for (const [p, id] of cases) expect(areasAt(p), id).toEqual([id]);
    for (const a of AREAS) if (a.label) expect(areasAt(a.label), a.id).toEqual([a.id]);
  });

  it("never stacks two lands over the same ground", () => {
    for (let lon = -9; lon <= 19.5; lon += 0.25)
      for (let lat = 37; lat <= 55; lat += 0.25) {
        const p: LonLat = [lon, lat];
        if (onLand(p)) expect(areasAt(p).length, `${lon}, ${lat}`).toBeLessThanOrEqual(1);
      }
  });
});

describe("the Treaty of Verdun, 843", () => {
  const cases: [string, LonLat, KingdomId][] = [
    ["Paris", PLACES.paris, "west"], ["Reims", [4.03, 49.26], "west"], ["Orléans", PLACES.orleans, "west"],
    ["Barcelona", PLACES.barcelona, "west"], ["Dijon", [5.04, 47.32], "west"], ["Aachen", PLACES.aachen, "middle"],
    ["Verdun", PLACES.verdun, "middle"], ["Strasbourg", PLACES.strasbourg, "middle"], ["Cologne", [6.96, 50.94], "middle"],
    ["Lyon", [4.83, 45.76], "middle"], ["Milan", [9.19, 45.46], "middle"], ["Rome", PLACES.rome, "middle"],
    ["Utrecht", [5.12, 52.09], "middle"], ["Mainz", [8.27, 50.0], "east"], ["Worms", [8.36, 49.63], "east"],
    ["Regensburg", PLACES.regensburg, "east"], ["Hamburg", [10.0, 53.55], "east"],
  ];
  it.each(cases)("gives %s to the right brother", (_, p, kingdom) => expect(kingdomOf(p)).toBe(kingdom));

  it("writes each king's name inside his own kingdom", () => {
    for (const id of Object.keys(KINGDOMS) as KingdomId[]) expect(kingdomOf(KINGDOMS[id].label), id).toBe(id);
  });

  it("leaves Brittany, Córdoba, and Britain outside all three kingdoms", () => {
    for (const p of [[-3.0, 48.3], [-4.78, 37.88], [-0.13, 51.5]] as LonLat[]) expect(kingdomOf(p)).toBeNull();
    expect(inside([-3.0, 48.3], BRITTANY)).toBe(true);
  });

  it("walks from Charlemagne's heir to Hugh Capet in date order, splitting the empire at Verdun", () => {
    const years = STEPS.map((s) => s.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(STEPS[0]).toMatchObject({ year: 814, split: "one" });
    expect(STEPS.find((s) => s.year === 843)).toMatchObject({ split: "three" });
    expect(STEPS.at(-1)).toMatchObject({ year: 987, capetian: true });
  });

  it("sends the Viking fleets from the sea to Nantes, Paris, and Toulouse, and gives Rollo Rouen", () => {
    for (const raid of RAIDS) {
      expect(onLand(raid.route[0]!), `${raid.target} starts at sea`).toBe(false);
      expect(raid.route.at(-1)).toEqual(PLACES[raid.target]);
    }
    expect(inside(PLACES.rouen, NORMANDY_911)).toBe(true);
    expect(inside(PLACES.paris, NORMANDY_911)).toBe(false);
  });

  it("zooms in on West Francia inside the Europe map", () => {
    const [x, y, w, h] = viewBoxOf(WEST).split(" ").map(Number) as [number, number, number, number];
    const [ex, ey, ew, eh] = viewBoxOf(EUROPE).split(" ").map(Number) as [number, number, number, number];
    expect(x).toBeGreaterThan(ex);
    expect(y).toBeGreaterThan(ey);
    expect(x + w).toBeLessThan(ex + ew);
    expect(y + h).toBeLessThan(ey + eh);
    expect(projectEurope(PLACES.paris)[0]).toBeGreaterThan(x);
  });
});

describe("the Strasbourg oaths, 842", () => {
  const NITHARD_ROMANCE =
    "Pro Deo amur et pro christian poblo et nostro commun salvament, d'ist di en avant, in quant Deus savir et podir me dunat, si salvarai eo cist meon fradre Karlo";
  const NITHARD_GERMAN =
    "In Godes minna ind in thes christianes folches ind unser bedhero gealtnissi, fon thesemo dage frammordes, so fram so mir Got geuuizci indi madh furgibit, so haldih tesan minan bruodher";
  const MODERN =
    "Pour l'amour de Dieu et pour le peuple chrétien et notre salut commun, à partir d'aujourd'hui, autant que Dieu me donnera savoir et pouvoir, je secourrai ce mien frère Charles";

  it("spells both oaths word for word as Nithard recorded them", () => {
    expect(PHRASES.flatMap((p) => p.romance).join(" ")).toBe(NITHARD_ROMANCE);
    expect(PHRASES.flatMap((p) => p.german).join(" ")).toBe(NITHARD_GERMAN);
    expect(PHRASES.flatMap((p) => p.modern).join(" ")).toBe(MODERN);
  });

  it("explains every Romance word, with its Latin source and a modern French word", () => {
    for (const token of PHRASES.flatMap((p) => p.romance)) {
      const w = wordOf(token);
      expect(w, token).toBeDefined();
      expect(w!.latin.length).toBeGreaterThan(0);
      expect(w!.modern.length).toBeGreaterThan(0);
    }
    expect(wordOf("fradre")).toMatchObject({ latin: "fratrem", modern: "frère" });
    expect(wordOf("dunat,")).toMatchObject({ latin: "donat" });
  });
});
