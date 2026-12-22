import type { LonLat } from "../../components/geo";
import type { Ring } from "../medieval-map/geometry";

/** The part of Europe the Carolingian maps show, in degrees. */
export type View = { readonly west: number; readonly east: number; readonly north: number; readonly south: number };

export const EUROPE: View = { west: -10.5, east: 20, north: 58.5, south: 35.8 };
/** West Francia and its coasts, for the Viking and Capetian steps. */
export const WEST: View = { west: -5.8, east: 8.6, north: 52.3, south: 41.6 };

const SCALE = 20;
const COS_LAT = Math.cos((47 * Math.PI) / 180);

/** Equirectangular projection with its origin at the EUROPE view's top left corner. */
export const projectEurope = ([lon, lat]: LonLat): readonly [x: number, y: number] => [
  (lon - EUROPE.west) * COS_LAT * SCALE,
  (EUROPE.north - lat) * SCALE,
];

export const viewBoxOf = (v: View) => {
  const [x0, y0] = projectEurope([v.west, v.north]);
  const [x1, y1] = projectEurope([v.east, v.south]);
  return `${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}`;
};

/** Brittany's eastern edge, shared by the Frankish kingdom and the Bretons. */
const BRETON_EDGE: Ring = [[-2.35, 47.45], [-2.05, 47.8], [-1.95, 48.2], [-2.0, 48.62]];

export const BRITTANY: Ring = [
  [-2.6, 47.2], ...BRETON_EDGE, [-2.0, 48.9], [-3.5, 49.1], [-5.2, 48.7], [-5.0, 47.7], [-3.3, 47.4],
];

/** The Atlantic and Channel coasts of Francia from the Pyrenees to the Scheldt, at sea. */
const FRANKISH_WEST_COAST: Ring = [
  [-1.8, 43.36], [-2.0, 43.6], [-1.8, 44.5], [-1.6, 45.6], [-2.4, 46.6], [-2.6, 47.2],
  ...BRETON_EDGE,
  [-2.0, 48.9], [-2.15, 49.4], [-1.95, 49.95], [0.5, 50.15], [1.3, 50.45], [1.35, 50.9], [1.9, 51.15], [2.6, 51.45],
];

const PYRENEES: Ring = [[3.1, 42.42], [2.0, 42.4], [1.4, 42.55], [0.7, 42.75], [0.0, 42.7], [-0.7, 42.85], [-1.4, 43.05]];

/** The Alpine border between the Franks and the Lombard kingdom, from Liguria to Friuli. */
const ALPS: Ring = [
  [7.6, 43.8], [7.0, 44.2], [6.9, 44.9], [7.0, 45.6], [7.8, 45.9], [8.5, 46.3], [9.5, 46.4], [10.3, 46.8],
  [11.5, 47.0], [12.4, 46.6], [13.7, 46.5],
];

/** The southern edge of Lombard Tuscany and Spoleto, against the Duchy of Rome and Benevento, east to west. */
const ROME_EDGE: Ring = [[14.7, 42.1], [14.0, 41.7], [13.5, 41.6], [13.0, 42.1], [12.5, 42.4], [11.9, 42.6], [11.5, 42.3]];

/** The edge between the Lombard kingdom and the pope's lands around Ravenna, north to south. */
const RAVENNA_EDGE: Ring = [[12.0, 44.8], [11.3, 44.4], [11.8, 44.0], [12.4, 43.6], [13.3, 43.3], [13.7, 43.4]];

const SAXON_EDGE: Ring = [[6.1, 52.9], [6.2, 52.3], [6.8, 51.75], [7.6, 51.45], [8.6, 51.35], [9.6, 51.4], [10.6, 51.6], [11.8, 51.5]];

/** Bavaria's western and northern edges, from the Alps to the Bohemian forest. */
const BAVARIAN_WEST: Ring = [[10.3, 46.8], [10.4, 47.2], [10.7, 47.5], [10.9, 48.0], [10.9, 48.7], [11.0, 49.0], [11.6, 49.6], [12.2, 50.3]];

const SPANISH_MARCH_EDGE: Ring = [[0.7, 42.75], [0.6, 42.2], [1.0, 41.7], [1.6, 41.3], [1.8, 41.15]];

const ELBE: Ring = [[12.0, 51.9], [11.8, 52.4], [11.4, 52.9], [10.9, 53.4], [10.8, 53.9]];

const reversed = (r: Ring): Ring => [...r].reverse();

export const RINGS = {
  francia: [
    ...FRANKISH_WEST_COAST, [3.4, 51.75], [4.2, 52.3], [4.5, 53.0], [5.5, 53.45], [5.9, 53.5],
    ...SAXON_EDGE, [12.0, 50.9], ...reversed(BAVARIAN_WEST), ...ALPS.slice(0, 7).reverse(), [7.6, 43.5],
    [6.0, 42.9], [4.0, 43.15], [3.4, 42.45], ...PYRENEES,
  ],
  brittany: BRITTANY,
  lombardy: [
    [7.6, 43.5], ...ALPS, [13.9, 45.7], [13.3, 45.55], [12.8, 45.1], ...RAVENNA_EDGE, [14.1, 43.2], [14.8, 42.3],
    ...ROME_EDGE, [11.0, 42.2], [9.8, 43.2], [8.5, 43.9],
  ],
  ravenna: [[12.8, 45.1], ...RAVENNA_EDGE, [14.1, 43.2], [13.4, 44.4]],
  rome: [[11.0, 42.2], ...reversed(ROME_EDGE).slice(0, 5), [13.25, 41.28], [13.0, 41.0], [11.6, 41.6]],
  benevento: [
    [14.8, 42.3], [14.7, 42.1], [14.0, 41.7], [13.5, 41.6], [13.25, 41.28], [13.0, 41.0], [14.3, 40.3], [15.5, 39.6],
    [16.3, 39.8], [16.9, 40.2], [17.6, 40.3], [17.9, 40.45], [18.4, 40.7], [16.8, 42.3],
  ],
  bavaria: [
    ...BAVARIAN_WEST, [13.0, 49.8], [13.8, 48.8], [14.5, 48.6], [14.5, 48.1], [14.4, 47.6], [15.2, 47.2],
    [15.5, 46.6], [14.5, 46.4], [13.7, 46.5], [12.4, 46.6], [11.5, 47.0],
  ],
  saxony: [
    [5.9, 53.5], ...SAXON_EDGE, ...ELBE, [11.1, 54.15], [10.15, 54.35], [9.0, 54.3], [8.3, 54.35], [7.0, 53.85],
  ],
  avars: [
    [14.5, 48.6], [16.5, 48.8], [17.5, 48.2], [18.9, 47.9], [19.1, 47.0], [18.9, 45.9], [18.9, 45.6], [17.5, 45.9],
    [16.0, 46.3], [15.5, 46.6], [15.2, 47.2], [14.4, 47.6], [14.5, 48.1],
  ],
  spanishMarch: [[3.4, 42.45], ...PYRENEES.slice(0, 4), ...SPANISH_MARCH_EDGE.slice(1), [2.4, 41.1], [3.5, 41.8]],
} as const satisfies Record<string, Ring>;

/** The line Lothair's kingdom shared with Charles the Bald's in 843, north to south. */
const VERDUN_WEST_LINE: Ring = [
  [3.5, 51.75], [4.25, 51.3], [4.1, 51.0], [3.6, 50.8], [3.45, 50.5], [3.3, 50.3], [2.95, 50.05], [3.6, 49.9],
  [4.4, 49.75], [4.8, 49.4], [4.95, 49.0], [5.0, 48.6], [5.2, 48.2], [5.5, 47.8], [5.45, 47.4], [5.3, 47.15],
  [4.9, 46.8], [4.88, 46.2], [4.78, 45.76], [4.6, 45.3], [4.5, 44.7], [4.5, 44.0], [4.45, 43.3],
];

/** The line Lothair's kingdom shared with Louis the German's in 843, north to south. */
const VERDUN_EAST_LINE: Ring = [
  [7.0, 53.85], [7.25, 53.3], [7.1, 52.6], [6.9, 52.1], [6.7, 51.8], [6.8, 51.4], [7.05, 50.94], [7.1, 50.73],
  [7.6, 50.36], [7.85, 50.0], [8.0, 49.4], [8.1, 49.05], [7.8, 48.6], [7.55, 47.9], [7.6, 47.55], [7.9, 47.3],
  [8.0, 46.8], [8.5, 46.3], [9.5, 46.4], [10.3, 46.8], [11.5, 47.0], [12.4, 46.6], [13.7, 46.5],
];

export const KINGDOM_RINGS = {
  west: [
    ...VERDUN_WEST_LINE, [4.0, 43.15], [3.5, 41.8], [2.4, 41.1], ...reversed(SPANISH_MARCH_EDGE),
    ...PYRENEES.slice(4), ...FRANKISH_WEST_COAST,
  ],
  middle: [
    [3.5, 51.75], [4.2, 52.3], [4.5, 53.0], [5.5, 53.45], ...VERDUN_EAST_LINE, [13.9, 45.7], [13.3, 45.55],
    [12.8, 45.1], [13.4, 44.4], [14.1, 43.2], [14.8, 42.3], [14.7, 42.1], [14.0, 41.7], [13.5, 41.6], [13.25, 41.28],
    [13.0, 41.0], [11.6, 41.6], [11.0, 42.2], [9.8, 43.2], [8.5, 43.9], [7.6, 43.5], [6.0, 42.9],
    ...reversed(VERDUN_WEST_LINE).slice(0, -1),
  ],
  east: [
    ...VERDUN_EAST_LINE, [14.5, 46.4], [15.5, 46.6], [16.0, 46.3], [17.5, 45.9], [18.9, 45.6], [18.9, 45.9],
    [19.1, 47.0], [18.9, 47.9], [17.5, 48.2], [16.5, 48.8], [14.5, 48.6], [13.8, 48.8], [13.0, 49.8], [12.2, 50.3],
    [12.0, 50.9], [11.8, 51.5], ...ELBE, [11.1, 54.15], [10.15, 54.35], [9.0, 54.3], [8.3, 54.35],
  ],
} as const satisfies Record<string, Ring>;

/** The lands around Rouen that Rollo received in 911, roughly the later Upper Normandy. */
export const NORMANDY_911: Ring = [
  [1.3, 50.2], [1.4, 50.05], [1.75, 49.72], [1.72, 49.25], [1.55, 49.0], [1.25, 48.72], [0.85, 48.75], [0.4, 49.0],
  [0.25, 49.4], [0.0, 49.65], [0.5, 50.0],
];

export const PLACES = {
  aachen: [6.08, 50.78],
  rome: [12.48, 41.9],
  pavia: [9.16, 45.19],
  roncevaux: [-1.32, 43.01],
  verden: [9.23, 52.92],
  barcelona: [2.17, 41.39],
  regensburg: [12.1, 49.02],
  paris: [2.35, 48.86],
  rouen: [1.1, 49.44],
  nantes: [-1.55, 47.22],
  toulouse: [1.44, 43.6],
  strasbourg: [7.75, 48.58],
  verdun: [5.38, 49.16],
  fontenoy: [3.23, 47.64],
  senlis: [2.59, 49.21],
  orleans: [1.9, 47.9],
  noyon: [3.0, 49.58],
  eresburg: [8.86, 51.46],
} as const satisfies Record<string, LonLat>;

export type PlaceId = keyof typeof PLACES;

export const PLACE_NAMES: Record<PlaceId, { en: string; ja: string }> = {
  aachen: { en: "Aachen", ja: "アーヘン" },
  rome: { en: "Rome", ja: "ローマ" },
  pavia: { en: "Pavia", ja: "パヴィア" },
  roncevaux: { en: "Roncevaux", ja: "ロンスヴォー" },
  verden: { en: "Verden", ja: "フェルデン" },
  barcelona: { en: "Barcelona", ja: "バルセロナ" },
  regensburg: { en: "Regensburg", ja: "レーゲンスブルク" },
  paris: { en: "Paris", ja: "パリ" },
  rouen: { en: "Rouen", ja: "ルーアン" },
  nantes: { en: "Nantes", ja: "ナント" },
  toulouse: { en: "Toulouse", ja: "トゥールーズ" },
  strasbourg: { en: "Strasbourg", ja: "ストラスブール" },
  verdun: { en: "Verdun", ja: "ヴェルダン" },
  fontenoy: { en: "Fontenoy", ja: "フォントノワ" },
  senlis: { en: "Senlis", ja: "サンリス" },
  orleans: { en: "Orléans", ja: "オルレアン" },
  noyon: { en: "Noyon", ja: "ノワイヨン" },
  eresburg: { en: "Eresburg", ja: "エレスブルク" },
};
