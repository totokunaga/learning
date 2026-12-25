import { describe, expect, it } from "vitest";
import { FRANCE } from "../../../geo/views";
import { projection, type LonLat } from "../../../geo/project";
import { insideEvenOdd, parsePath } from "../../../geo/shape";
import france from "../../../geo/generated/france.json";
import map from "./generated/france1790.json";
import { DEPARTMENTS_1790, PROVINCES, type Department1790Id, type France1790, type ProvinceId } from "./france1790";

const data = map as unknown as France1790;
const { project } = projection(FRANCE);
const at = <Id extends string>(shapes: readonly { id: Id; d: string }[], p: LonLat): Id[] =>
  shapes.filter((s) => insideEvenOdd(parsePath(s.d), project(p))).map((s) => s.id);
const department = (p: LonLat) => at(data.departments, p);
const province = (p: LonLat) => at(data.provinces, p);

describe("the departments of 1790", () => {
  it("number 83, as the decree of 26 February 1790 made them", () => {
    expect(Object.keys(DEPARTMENTS_1790)).toHaveLength(83);
    expect(data.departments.map((d) => d.id).sort()).toEqual(Object.keys(DEPARTMENTS_1790).sort());
  });

  it("use every modern department once, except Savoy, which was not French", () => {
    const modern = france.departments.map((d) => d.code);
    const parts: string[] = Object.values(DEPARTMENTS_1790).flatMap((d) => d.parts);
    const whole = parts.filter((p) => !p.includes(":"));
    const split = parts.filter((p) => p.includes(":")).map((p) => p.split(":")[0]);
    expect(new Set(whole).size).toBe(whole.length);
    expect(split.filter((c) => whole.includes(c!))).toEqual([]);
    expect(modern.filter((c) => !whole.includes(c) && !split.includes(c)).sort()).toEqual(["73", "74"]);
  });

  it.each<[string, LonLat, Department1790Id]>([
    ["Paris", [2.35, 48.86], "paris"],
    ["Versailles", [2.13, 48.8], "seineEtOise"],
    ["Rennes", [-1.68, 48.11], "illeEtVilaine"],
    ["Lyon", [4.84, 45.76], "rhoneEtLoire"],
    ["Saint-Étienne", [4.39, 45.44], "rhoneEtLoire"],
    ["Montauban, then in Lot", [1.35, 44.02], "lot"],
    ["Castelsarrasin, then in Haute-Garonne", [1.11, 44.04], "hauteGaronne"],
    ["Grasse, in Var until 1860", [6.92, 43.66], "var"],
    ["Apt, in Bouches-du-Rhône until 1793", [5.4, 43.88], "bouchesDuRhone"],
    ["Belfort, in Haut-Rhin until 1871", [6.86, 47.64], "hautRhin"],
    ["Ajaccio", [8.74, 41.93], "corse"],
    ["Bastia", [9.45, 42.7], "corse"],
  ])("puts %s in the right department", (_, p, id) => {
    expect(department(p)).toEqual([id]);
  });

  it.each<[string, LonLat]>([
    ["Avignon", [4.81, 43.95]],
    ["Nice", [7.26, 43.7]],
    ["Chambéry", [5.92, 45.57]],
    ["Mulhouse", [7.34, 47.75]],
  ])("leaves %s, which was not French in 1790, out of every department", (_, p) => {
    expect(department(p)).toEqual([]);
  });

  it("names most departments after rivers", () => {
    const count = (n: string) => Object.values(DEPARTMENTS_1790).filter((d) => d.named === n).length;
    expect([count("river"), count("mountain"), count("sea"), count("other")]).toEqual([61, 12, 6, 4]);
  });
});

describe("the provinces", () => {
  it("each have a shape and at least one department", () => {
    expect(data.provinces.map((p) => p.id).sort()).toEqual(Object.keys(PROVINCES).sort());
    for (const id of Object.keys(PROVINCES) as ProvinceId[])
      expect(Object.values(DEPARTMENTS_1790).some((d) => d.province === id)).toBe(true);
  });

  it.each<[string, LonLat, ProvinceId]>([
    ["Rennes", [-1.68, 48.11], "brittany"],
    ["Nantes", [-1.55, 47.22], "brittany"],
    ["Rouen", [1.1, 49.44], "normandy"],
    ["Toulouse", [1.44, 43.6], "languedoc"],
    ["Bordeaux", [-0.58, 44.84], "guyenne"],
    ["Grenoble", [5.72, 45.19], "dauphine"],
    ["Dijon", [5.04, 47.32], "burgundy"],
    ["Aix-en-Provence", [5.45, 43.53], "provence"],
    ["Strasbourg", [7.75, 48.58], "alsace"],
  ])("puts %s in the right province", (_, p, id) => {
    expect(province(p)).toEqual([id]);
  });
});
