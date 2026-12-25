import type { Bi } from "../i18n";
import type { LonLat } from "./project";

export type Place = { name: Bi; at: LonLat };

/**
 * Revolutionary Paris, placed on today's map. `bun run geo places` prints how far each entry sits
 * from its reference on French Wikipedia or OpenStreetMap. Places that no longer stand sit on
 * their former site.
 */
export const PARIS_PLACES = {
  /** The fortress stood at the west end of today's Place de la Bastille, where its outline is marked in the paving. */
  bastille: { name: { en: "Bastille", ja: "バスティーユ" }, at: [2.3688, 48.8529] },
  /** The workshop district along the road east of the Bastille. */
  faubourgSaintAntoine: { name: { en: "Faubourg Saint-Antoine", ja: "フォーブール・サン＝タントワーヌ" }, at: [2.3792, 48.8505] },
  /** Rebuilt after a fire in 1871 on the same site, facing the old Place de Grève. */
  hotelDeVille: { name: { en: "Hôtel de Ville", ja: "パリ市庁舎" }, at: [2.352, 48.8565] },
  /** Burned in 1871. It closed the west end of the Louvre, between today's Pavillon de Flore and Pavillon de Marsan. */
  tuileries: { name: { en: "Tuileries Palace", ja: "テュイルリー宮殿" }, at: [2.3312, 48.8622] },
  /** The riding hall where the assemblies sat from 1789 to 1793. Today's rue de Rivoli runs over its site at rue de Castiglione. */
  manege: { name: { en: "Salle du Manège", ja: "調馬場（マネージュ）" }, at: [2.3273, 48.8653] },
  palaisRoyal: { name: { en: "Palais-Royal", ja: "パレ・ロワイヤル" }, at: [2.3369, 48.8637] },
  /** The Dominican convent on rue Saint-Honoré, demolished in the 1800s. The Marché Saint-Honoré stands on its site. */
  jacobins: { name: { en: "Jacobin Club", ja: "ジャコバン・クラブ" }, at: [2.3318, 48.867] },
  /** The Franciscan convent whose refectory still stands on rue de l'École-de-Médecine. */
  cordeliers: { name: { en: "Cordeliers Club", ja: "コルドリエ・クラブ" }, at: [2.3413, 48.8506] },
  champDeMars: { name: { en: "Champ de Mars", ja: "シャン・ド・マルス" }, at: [2.2978, 48.8562] },
  invalides: { name: { en: "Invalides", ja: "廃兵院（アンヴァリッド）" }, at: [2.3125, 48.856] },
  /** Place Louis XV until 1792, Place de la Révolution until 1795, Place de la Concorde since. */
  placeDeLaRevolution: { name: { en: "Place de la Révolution", ja: "革命広場" }, at: [2.3211, 48.8655] },
  conciergerie: { name: { en: "Conciergerie", ja: "コンシェルジュリー" }, at: [2.346, 48.856] },
  notreDame: { name: { en: "Notre-Dame", ja: "ノートルダム大聖堂" }, at: [2.3497, 48.8531] },
  /** Outside Paris: shown on the PARIS_VERSAILLES view. */
  versailles: { name: { en: "Palace of Versailles", ja: "ヴェルサイユ宮殿" }, at: [2.1204, 48.8048] },
} as const satisfies Record<string, Place>;

export type PlaceId = keyof typeof PARIS_PLACES;
