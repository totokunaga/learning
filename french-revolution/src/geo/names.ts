import type { Bi } from "../i18n";

/** The rivers `bun run geo` keeps from Natural Earth, with the names a map shows. */
export const RIVERS = {
  seine: { en: "Seine", ja: "セーヌ川" },
  loire: { en: "Loire", ja: "ロワール川" },
  rhone: { en: "Rhône", ja: "ローヌ川" },
  saone: { en: "Saône", ja: "ソーヌ川" },
  garonne: { en: "Garonne", ja: "ガロンヌ川" },
  dordogne: { en: "Dordogne", ja: "ドルドーニュ川" },
  durance: { en: "Durance", ja: "デュランス川" },
  rhine: { en: "Rhine", ja: "ライン川" },
  meuse: { en: "Meuse", ja: "ムーズ川" },
  moselle: { en: "Moselle", ja: "モーゼル川" },
  marne: { en: "Marne", ja: "マルヌ川" },
  scheldt: { en: "Scheldt", ja: "スヘルデ川" },
  po: { en: "Po", ja: "ポー川" },
  adige: { en: "Adige", ja: "アディジェ川" },
  mincio: { en: "Mincio", ja: "ミンチョ川" },
  tiber: { en: "Tiber", ja: "テヴェレ川" },
  danube: { en: "Danube", ja: "ドナウ川" },
  nile: { en: "Nile", ja: "ナイル川" },
} as const satisfies Record<string, Bi>;

export type RiverId = keyof typeof RIVERS;

/**
 * Lands inside today's France that the King of France did not rule in 1789. Each joined France
 * during the Revolution: Avignon and the Comtat in 1791, Savoy in 1792, Nice and Montbéliard in
 * 1793, Mulhouse in 1798. Savoy and Nice went back to the King of Sardinia in 1814 and 1815 and
 * became French again in 1860.
 */
export const EXCLUSIONS = {
  savoy: { en: "Savoy", ja: "サヴォワ" },
  nice: { en: "County of Nice", ja: "ニース伯領" },
  comtat: { en: "Avignon and the Comtat Venaissin", ja: "アヴィニョンとヴネサン伯領" },
  mulhouse: { en: "Mulhouse", ja: "ミュルーズ" },
  montbeliard: { en: "Montbéliard", ja: "モンベリアール" },
} as const satisfies Record<string, Bi>;

export type ExclusionId = keyof typeof EXCLUSIONS;
