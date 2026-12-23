import type { Bi } from "../../../i18n";

/**
 * One small world, stored three ways. Three people, the places they come from, and where they worked or studied.
 * Lucy and Alain follow the book's graph example (DDIA p. 49): Lucy was born in Idaho, Alain in Beaune, and both live in London.
 */
export type PersonId = "lucy" | "alain" | "mei";
export type OrgId = "acme" | "globex" | "bistro" | "hill" | "kyodai";
export type PlaceId = "idaho" | "usa" | "namerica" | "beaune" | "france" | "europe" | "london" | "uk" | "osaka" | "japan" | "asia";

export type Person = { readonly id: PersonId; readonly name: Bi; readonly bornIn: PlaceId; readonly livesIn: PlaceId };
export type Org = { readonly id: OrgId; readonly name: Bi; readonly kind: "company" | "school" };
export type Place = { readonly id: PlaceId; readonly name: Bi; readonly within: PlaceId | null };
/** A job or a period of study on someone's résumé. */
export type Entry = { readonly person: PersonId; readonly org: OrgId; readonly role: "job" | "study" };

export const PEOPLE: readonly Person[] = [
  { id: "lucy", name: { en: "Lucy", ja: "ルーシー" }, bornIn: "idaho", livesIn: "london" },
  { id: "alain", name: { en: "Alain", ja: "アラン" }, bornIn: "beaune", livesIn: "london" },
  { id: "mei", name: { en: "Mei", ja: "メイ" }, bornIn: "osaka", livesIn: "osaka" },
];

export const ORGS: readonly Org[] = [
  { id: "acme", name: { en: "Acme", ja: "アクメ社" }, kind: "company" },
  { id: "globex", name: { en: "Globex", ja: "グロベックス社" }, kind: "company" },
  { id: "bistro", name: { en: "Bistro", ja: "ビストロ" }, kind: "company" },
  { id: "hill", name: { en: "Hill College", ja: "ヒル大学" }, kind: "school" },
  { id: "kyodai", name: { en: "Kyoto Univ.", ja: "京都大学" }, kind: "school" },
];

export const PLACES: readonly Place[] = [
  { id: "namerica", name: { en: "North America", ja: "北アメリカ" }, within: null },
  { id: "usa", name: { en: "United States", ja: "アメリカ合衆国" }, within: "namerica" },
  { id: "idaho", name: { en: "Idaho", ja: "アイダホ州" }, within: "usa" },
  { id: "europe", name: { en: "Europe", ja: "ヨーロッパ" }, within: null },
  { id: "france", name: { en: "France", ja: "フランス" }, within: "europe" },
  { id: "beaune", name: { en: "Beaune", ja: "ボーヌ" }, within: "france" },
  { id: "uk", name: { en: "United Kingdom", ja: "イギリス" }, within: "europe" },
  { id: "london", name: { en: "London", ja: "ロンドン" }, within: "uk" },
  { id: "asia", name: { en: "Asia", ja: "アジア" }, within: null },
  { id: "japan", name: { en: "Japan", ja: "日本" }, within: "asia" },
  { id: "osaka", name: { en: "Osaka", ja: "大阪" }, within: "japan" },
];

export const ENTRIES: readonly Entry[] = [
  { person: "lucy", org: "acme", role: "job" },
  { person: "lucy", org: "globex", role: "job" },
  { person: "lucy", org: "hill", role: "study" },
  { person: "alain", org: "bistro", role: "job" },
  { person: "alain", org: "hill", role: "study" },
  { person: "mei", org: "acme", role: "job" },
  { person: "mei", org: "kyodai", role: "study" },
];

const byId = <T extends { id: string }>(xs: readonly T[]) => new Map(xs.map((x) => [x.id, x] as const));
export const PERSON = byId(PEOPLE) as ReadonlyMap<PersonId, Person>;
export const ORG = byId(ORGS) as ReadonlyMap<OrgId, Org>;
export const PLACE = byId(PLACES) as ReadonlyMap<PlaceId, Place>;
