/** Regions where Gagnol (1911) gives the share of the crop the tithe took: one sheaf in `n`. */
export type TitheRegion = "lorraine" | "southwest" | "normandy" | "berry" | "nivernais" | "flanders";
export const TITHE_ONE_IN: Readonly<Record<TitheRegion, number>> = { lorraine: 7, southwest: 8, normandy: 11, berry: 13, nivernais: 16, flanders: 50 };
export const TITHE_REGIONS = Object.keys(TITHE_ONE_IN) as TitheRegion[];

/** The champart, a share of the crop owed to the lord on some land, averaged one sheaf in eight. */
export const CHAMPART_ONE_IN = 8;

export const SHEAVES = 120;

export type Split = { tithe: number; champart: number; left: number };

/** What the tithe collector and the lord's agent take from a harvest in the field, before the family carries the rest home. */
export function split(region: TitheRegion, owesChampart: boolean, sheaves = SHEAVES): Split {
  const tithe = Math.round(sheaves / TITHE_ONE_IN[region]);
  const champart = owesChampart ? Math.round(sheaves / CHAMPART_ONE_IN) : 0;
  return { tithe, champart, left: sheaves - tithe - champart };
}

/** People who owe the king's taxes differently. */
export type Person = "peasant" | "breton" | "noble" | "priest";
export const PERSONS: readonly Person[] = ["peasant", "breton", "noble", "priest"];

/** The king's taxes, paid in money: the taille, the salt tax, and the capitation and vingtièmes added in 1695 and 1749. */
export type Tax = "taille" | "gabelle" | "newer";
export const TAXES: readonly Tax[] = ["taille", "gabelle", "newer"];

/** "pays" in full, "light" pays little, "exempt" owes nothing, "other" pays a different tax in its place. */
export type Duty = "pays" | "light" | "exempt" | "other";

export const DUTIES: Readonly<Record<Person, Readonly<Record<Tax, Duty>>>> = {
  peasant: { taille: "pays", gabelle: "pays", newer: "pays" },
  breton: { taille: "other", gabelle: "exempt", newer: "pays" },
  noble: { taille: "exempt", gabelle: "pays", newer: "light" },
  priest: { taille: "exempt", gabelle: "pays", newer: "other" },
};
