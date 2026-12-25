import type { LonLat, Projection } from "../../../geo/project";
import { DEPARTMENTS_1790, PROVINCES, type Department1790Id, type NameSource, type ProvinceId } from "./france1790";

/** The three maps the stage steps through: the old provinces, the committee's grid, and the departments as drawn. */
export type Phase = "provinces" | "grid" | "departments";
export const PHASES: readonly Phase[] = ["provinces", "grid", "departments"];

export const PROVINCE_IDS = Object.keys(PROVINCES) as ProvinceId[];
export const DEPARTMENT_IDS = Object.keys(DEPARTMENTS_1790) as Department1790Id[];

/** A hue per province, stepped by the golden angle so that provinces listed next to each other, which are mostly neighbors, differ. */
export const provinceHue = (p: ProvinceId) => Math.round((PROVINCE_IDS.indexOf(p) * 137.508) % 360);

export const departmentsOf = (p: ProvinceId): Department1790Id[] => DEPARTMENT_IDS.filter((d) => DEPARTMENTS_1790[d].province === p);

/** Where a department sits among its province's departments, from 0 to 1, so that the pieces of one province get different shades. */
export function shadeOf(d: Department1790Id): number {
  const siblings = departmentsOf(DEPARTMENTS_1790[d].province);
  return siblings.length === 1 ? 0.5 : siblings.indexOf(d) / (siblings.length - 1);
}

export const NAME_SOURCES: readonly NameSource[] = ["river", "mountain", "sea", "other"];

export const nameCounts = (): Record<NameSource, number> =>
  Object.fromEntries(NAME_SOURCES.map((n) => [n, DEPARTMENT_IDS.filter((d) => DEPARTMENTS_1790[d].named === n).length])) as Record<NameSource, number>;

/** Kilometers in one degree of latitude. */
const KM_PER_DEGREE = 111.2;

/**
 * The grid of equal squares that the Assembly's committee first proposed, as one SVG path of
 * lines `sideKm` apart on the map's projection, with `center` in the middle of a square.
 */
export function committeeGrid({ width, height, project }: Projection, center: LonLat, sideKm: number): { d: string; side: number } {
  const [cx, cy] = project(center);
  const side = project([center[0], center[1] - sideKm / KM_PER_DEGREE])[1] - cy;
  const lines: string[] = [];
  const f = (v: number) => Math.round(v * 10) / 10;
  for (let x = cx - side / 2 - Math.ceil(cx / side) * side; x <= width; x += side) if (x >= 0) lines.push(`M${f(x)} 0V${f(height)}`);
  for (let y = cy - side / 2 - Math.ceil(cy / side) * side; y <= height; y += side) if (y >= 0) lines.push(`M0 ${f(y)}H${f(width)}`);
  return { d: lines.join(""), side };
}
