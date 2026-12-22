import type { LonLat } from "../../components/geo";
import type { Bi } from "../../i18n";
import type { Ring } from "./geometry";

/**
 * Corners shared by neighboring regions, so borders line up by construction.
 * Points named S_ lie at sea. Each region is clipped to the coastline when drawn, so a ring may cut across water.
 * E_ points run down the kingdom's eastern border, which followed the Scheldt, Meuse, Saône, and Rhône rivers.
 * P_ points run along the Pyrenees.
 */
const V = {
  S_SCHELDT: [3.5, 51.75], S_FLANDERS: [2.5, 51.45], S_DUNKIRK: [2.2, 51.25], S_CALAIS: [1.85, 51.15],
  S_BOULOGNE_N: [1.35, 50.88], S_BOULOGNE_S: [1.3, 50.4], S_BRESLE: [1.15, 50.15], S_CAUX: [0.5, 50.0],
  S_SEINE: [-0.6, 49.55], S_COTENTIN_N: [-1.6, 49.85], S_COTENTIN_W: [-2.1, 49.4], S_COUESNON: [-1.65, 48.72],
  S_BR1: [-2.5, 48.85], S_BR2: [-3.5, 49.05], S_BR3: [-4.9, 48.8], S_BR4: [-5.2, 48.2], S_BR5: [-4.6, 47.6],
  S_BR6: [-3.3, 47.45], S_BR7: [-2.6, 47.15], S_BOURGNEUF: [-2.45, 46.95], S_PO1: [-2.0, 46.4], S_PO2: [-1.6, 45.9],
  S_GIRONDE: [-1.45, 45.5], S_LANDES: [-1.6, 44.5], S_BAYONNE: [-1.9, 43.55],
  S_LEUCATE: [3.3, 42.85], S_AGDE: [3.65, 43.2], S_CAMARGUE: [4.4, 43.3], S_RHONE: [4.65, 43.25],

  E1: [4.25, 51.3], E2: [4.1, 51.0], E3: [3.6, 50.8], E4: [3.45, 50.5], E5: [3.3, 50.3], E6: [3.15, 50.1],
  E7: [3.6, 49.95], E8: [4.2, 49.95], E9: [4.8, 49.85], E10: [5.1, 49.5], E11: [5.35, 49.1], E12: [5.7, 48.75],
  E13: [5.72, 48.4], E14: [5.6, 47.85], E15: [5.5, 47.45], E16: [5.3, 47.15], E17: [4.9, 46.8], E18: [4.88, 46.2],
  E19: [4.86, 45.8], E20: [4.82, 45.3], E21: [4.72, 44.7], E22: [4.68, 44.0],
  P1: [3.0, 42.85], P2: [2.3, 42.83], P3: [1.85, 42.6], P4: [1.0, 42.75], P5: [0.0, 42.7], P6: [-0.7, 42.85],
  P7: [-1.4, 43.05], P8: [-1.78, 43.36],

  F1: [2.15, 50.97], F2: [2.6, 50.68], F3: [3.05, 50.42], C1: [1.95, 50.82], C2: [1.65, 50.82],
  PO1: [2.05, 50.3], PO2: [2.0, 49.98], A2: [2.5, 50.18], A3: [2.95, 50.12],
  PI1: [3.9, 49.5], PI2: [3.45, 49.2], PI3: [2.9, 49.5], PI4: [2.05, 49.35],
  N0: [1.45, 50.02], N1: [1.75, 49.72], N2: [1.72, 49.25], N3: [1.55, 49.0], N4: [1.25, 48.72], N5: [0.95, 48.62],
  N6: [0.05, 48.35], N7: [-0.6, 48.5], N8: [-1.1, 48.55], N9: [-1.52, 48.6],
  B1: [-1.05, 48.3], B2: [-1.2, 47.8], B3: [-1.05, 47.4], B4: [-1.35, 47.05], B5: [-2.0, 46.95],
  PA1: [3.25, 48.9], PA2: [3.15, 48.45], PA3: [2.45, 48.3], PA4: [1.95, 48.35],
  BL1: [1.65, 48.55], BL2: [1.7, 48.1], BL3: [1.6, 47.65], BL4: [1.45, 47.3], BL5: [0.95, 47.52],
  OR1: [3.45, 48.1], OR2: [2.95, 47.55], OR3: [2.5, 47.5], OR4: [1.85, 47.45], OR5: [3.2, 47.75],
  M2: [0.95, 48.15], M3: [0.7, 47.65], M4: [0.0, 47.75], M5: [-0.7, 47.9],
  AN1: [0.45, 46.95], AN2: [-0.4, 47.05], AN3: [1.2, 46.9],
  CH1: [5.0, 47.65], CH2: [4.3, 48.05],
  BE1: [3.0, 47.0], BE2: [2.75, 46.55], BE3: [2.0, 46.45], BE4: [1.3, 46.55],
  BU1: [4.4, 46.15], BU2: [3.95, 46.5], BU3: [3.3, 46.85],
  PO_E1: [1.15, 46.2], PO_E2: [0.85, 45.85], PO_E3: [0.45, 45.45], PO_S1: [-0.5, 45.2],
  AU1: [2.35, 45.95], AU2: [2.3, 45.3], AU3: [2.2, 44.8], AU4: [3.4, 44.95],
  RO1: [2.95, 44.7], RO2: [3.3, 44.1], RO3: [2.85, 43.75],
  TO1: [2.1, 44.05], TO2: [1.25, 44.0], TO3: [0.65, 43.95], TO4: [1.05, 43.4], TO5: [1.2, 42.8],
  LA1: [2.25, 43.45], LA2: [2.05, 43.0],
  LY1: [4.6, 45.3], LY2: [3.95, 45.3], LY3: [3.75, 45.9],
  GA1: [0.1, 44.35], GA2: [0.15, 44.85], GA3: [-0.2, 43.9], GA4: [-0.9, 43.45], GA5: [-1.3, 43.2],
} as const satisfies Record<string, LonLat>;

type Corner = keyof typeof V;

export const REGION_IDS = [
  "flanders", "calais", "artois", "ponthieu", "picardy", "normandy", "brittany", "maine", "paris", "blois",
  "orleans", "champagne", "anjou", "berry", "burgundy", "poitou", "limousin", "auvergne", "lyonnais", "gascony",
  "pyrenees", "toulouse", "languedoc",
] as const;

export type RegionId = (typeof REGION_IDS)[number];

export type Region = {
  readonly name: Bi;
  readonly ring: Ring;
  /** Where the region's name goes on the map. */
  readonly label: LonLat;
};

const RINGS: Record<RegionId, readonly Corner[]> = {
  flanders: ["S_SCHELDT", "E1", "E2", "E3", "E4", "E5", "F3", "F2", "F1", "S_DUNKIRK", "S_FLANDERS"],
  calais: ["S_BOULOGNE_N", "S_CALAIS", "S_DUNKIRK", "F1", "C1", "C2"],
  artois: ["S_BOULOGNE_S", "S_BOULOGNE_N", "C2", "C1", "F1", "F2", "F3", "E5", "E6", "A3", "A2", "PO1"],
  ponthieu: ["S_BOULOGNE_S", "PO1", "PO2", "N0", "S_BRESLE"],
  picardy: ["PO1", "A2", "A3", "E6", "E7", "E8", "PI1", "PI2", "PI3", "PI4", "N2", "N1", "N0", "PO2"],
  normandy: [
    "S_BRESLE", "N0", "N1", "N2", "N3", "N4", "N5", "N6", "N7", "N8", "N9",
    "S_COUESNON", "S_COTENTIN_W", "S_COTENTIN_N", "S_SEINE", "S_CAUX",
  ],
  brittany: [
    "S_COUESNON", "N9", "N8", "B1", "B2", "B3", "B4", "B5",
    "S_BOURGNEUF", "S_BR7", "S_BR6", "S_BR5", "S_BR4", "S_BR3", "S_BR2", "S_BR1",
  ],
  maine: ["N8", "N7", "N6", "N5", "M2", "M3", "M4", "M5", "B2", "B1"],
  paris: ["N2", "PI4", "PI3", "PI2", "PA1", "PA2", "PA3", "PA4", "BL1", "N4", "N3"],
  blois: ["N4", "BL1", "PA4", "BL2", "BL3", "OR4", "BL4", "BL5", "M3", "M2", "N5"],
  orleans: ["PA4", "PA3", "PA2", "OR1", "OR5", "OR2", "OR3", "OR4", "BL3", "BL2"],
  champagne: ["E8", "E9", "E10", "E11", "E12", "E13", "E14", "CH1", "CH2", "OR1", "PA2", "PA1", "PI2", "PI1"],
  anjou: ["B2", "M5", "M4", "M3", "BL5", "BL4", "AN3", "AN1", "AN2", "B4", "B3"],
  berry: ["OR4", "OR3", "OR2", "BE1", "BE2", "BE3", "BE4", "AN3", "BL4"],
  burgundy: ["E14", "E15", "E16", "E17", "E18", "BU1", "BU2", "BU3", "BE1", "OR2", "OR5", "OR1", "CH2", "CH1"],
  poitou: [
    "B5", "B4", "AN2", "AN1", "AN3", "BE4", "PO_E1", "PO_E2", "PO_E3", "PO_S1",
    "S_GIRONDE", "S_PO2", "S_PO1", "S_BOURGNEUF",
  ],
  limousin: [
    "BE4", "BE3", "AU1", "AU2", "AU3", "RO1", "RO2", "RO3", "TO1", "TO2", "TO3", "GA1", "GA2",
    "PO_S1", "PO_E3", "PO_E2", "PO_E1",
  ],
  auvergne: ["BE1", "BU3", "BU2", "LY3", "LY2", "AU4", "RO1", "AU3", "AU2", "AU1", "BE3", "BE2"],
  lyonnais: ["BU2", "BU1", "E18", "E19", "E20", "LY1", "LY2", "LY3"],
  gascony: ["S_GIRONDE", "PO_S1", "GA2", "GA1", "GA3", "GA4", "GA5", "P7", "P8", "S_BAYONNE", "S_LANDES"],
  pyrenees: ["GA1", "TO3", "TO2", "TO4", "TO5", "P4", "P5", "P6", "P7", "GA5", "GA4", "GA3"],
  toulouse: ["RO3", "TO1", "TO2", "TO4", "TO5", "P3", "LA2", "LA1"],
  languedoc: [
    "RO1", "AU4", "LY2", "LY1", "E20", "E21", "E22", "S_RHONE", "S_CAMARGUE", "S_AGDE", "S_LEUCATE",
    "P1", "P2", "P3", "LA2", "LA1", "RO3", "RO2",
  ],
};

const NAMES: Record<RegionId, Bi> = {
  flanders: { en: "Flanders", ja: "フランドル" },
  calais: { en: "Calais", ja: "カレー" },
  artois: { en: "Artois", ja: "アルトワ" },
  ponthieu: { en: "Ponthieu", ja: "ポンティユー" },
  picardy: { en: "Picardy", ja: "ピカルディ" },
  normandy: { en: "Normandy", ja: "ノルマンディー" },
  brittany: { en: "Brittany", ja: "ブルターニュ" },
  maine: { en: "Maine", ja: "メーヌ" },
  paris: { en: "Île-de-France", ja: "イル・ド・フランス" },
  blois: { en: "Blois and Chartres", ja: "ブロワとシャルトル" },
  orleans: { en: "Orléanais", ja: "オルレアネ" },
  champagne: { en: "Champagne", ja: "シャンパーニュ" },
  anjou: { en: "Anjou and Touraine", ja: "アンジューとトゥーレーヌ" },
  berry: { en: "Berry", ja: "ベリー" },
  burgundy: { en: "Burgundy", ja: "ブルゴーニュ" },
  poitou: { en: "Poitou and Saintonge", ja: "ポワトゥーとサントンジュ" },
  limousin: { en: "Limousin, Périgord, Quercy", ja: "リムーザン、ペリゴール、ケルシー" },
  auvergne: { en: "Auvergne and Bourbonnais", ja: "オーヴェルニュとブルボネ" },
  lyonnais: { en: "Lyonnais", ja: "リヨネ" },
  gascony: { en: "Gascony", ja: "ガスコーニュ" },
  pyrenees: { en: "Béarn and Armagnac", ja: "ベアルンとアルマニャック" },
  toulouse: { en: "Toulouse", ja: "トゥールーズ" },
  languedoc: { en: "Languedoc", ja: "ラングドック" },
};

const LABELS: Record<RegionId, LonLat> = {
  flanders: [3.1, 50.95], calais: [1.85, 50.9], artois: [2.4, 50.45], ponthieu: [1.7, 50.15],
  picardy: [2.8, 49.75], normandy: [0.4, 49.15], brittany: [-2.9, 48.1], maine: [0.0, 48.1],
  paris: [2.5, 48.8], blois: [1.3, 48.05], orleans: [2.4, 47.9], champagne: [4.4, 48.7], anjou: [0.1, 47.35],
  berry: [2.15, 46.95], burgundy: [4.4, 47.1], poitou: [-0.4, 46.3], limousin: [1.4, 45.2],
  auvergne: [3.0, 45.6], lyonnais: [4.35, 45.65], gascony: [-0.9, 44.3], pyrenees: [0.2, 43.4],
  toulouse: [1.7, 43.5], languedoc: [3.4, 43.85],
};

export const REGIONS = Object.fromEntries(
  REGION_IDS.map((id): [RegionId, Region] => [id, { name: NAMES[id], ring: RINGS[id].map((c) => V[c]), label: LABELS[id] }]),
) as Record<RegionId, Region>;
