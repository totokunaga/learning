import type { Bi } from "../../../i18n";

/**
 * The provinces of 1789, as a textbook map draws them: the large military governments, with
 * a few small ones folded into their neighbors. Each is drawn as the 1790 departments carved
 * mostly from it, so its edges follow department lines and are approximate.
 */
export const PROVINCES = {
  flanders: { name: { en: "Flanders", ja: "フランドル" } },
  artois: { name: { en: "Artois", ja: "アルトワ" } },
  picardy: { name: { en: "Picardy", ja: "ピカルディ" } },
  normandy: { name: { en: "Normandy", ja: "ノルマンディー" } },
  ileDeFrance: { name: { en: "Île-de-France", ja: "イル＝ド＝フランス" } },
  champagne: { name: { en: "Champagne", ja: "シャンパーニュ" } },
  lorraine: { name: { en: "Lorraine", ja: "ロレーヌ" } },
  alsace: { name: { en: "Alsace", ja: "アルザス" } },
  brittany: { name: { en: "Brittany", ja: "ブルターニュ" } },
  maine: { name: { en: "Maine", ja: "メーヌ" } },
  anjou: { name: { en: "Anjou", ja: "アンジュー" } },
  touraine: { name: { en: "Touraine", ja: "トゥーレーヌ" } },
  orleanais: { name: { en: "Orléanais", ja: "オルレアネ" } },
  berry: { name: { en: "Berry", ja: "ベリー" } },
  nivernais: { name: { en: "Nivernais", ja: "ニヴェルネ" } },
  burgundy: { name: { en: "Burgundy", ja: "ブルゴーニュ" } },
  francheComte: { name: { en: "Franche-Comté", ja: "フランシュ＝コンテ" } },
  poitou: { name: { en: "Poitou", ja: "ポワトゥー" } },
  aunis: { name: { en: "Aunis and Saintonge", ja: "オーニスとサントンジュ" } },
  angoumois: { name: { en: "Angoumois", ja: "アングーモワ" } },
  limousin: { name: { en: "Limousin", ja: "リムーザン" } },
  marche: { name: { en: "Marche", ja: "マルシュ" } },
  bourbonnais: { name: { en: "Bourbonnais", ja: "ブルボネ" } },
  auvergne: { name: { en: "Auvergne", ja: "オーヴェルニュ" } },
  lyonnais: { name: { en: "Lyonnais", ja: "リヨネ" } },
  dauphine: { name: { en: "Dauphiné", ja: "ドーフィネ" } },
  guyenne: { name: { en: "Guyenne and Gascony", ja: "ギュイエンヌとガスコーニュ" } },
  bearn: { name: { en: "Béarn and Navarre", ja: "ベアルンとナバラ" } },
  foix: { name: { en: "Foix", ja: "フォワ" } },
  roussillon: { name: { en: "Roussillon", ja: "ルシヨン" } },
  languedoc: { name: { en: "Languedoc", ja: "ラングドック" } },
  provence: { name: { en: "Provence", ja: "プロヴァンス" } },
  corsica: { name: { en: "Corsica", ja: "コルシカ" } },
} as const satisfies Record<string, { name: Bi }>;

export type ProvinceId = keyof typeof PROVINCES;

/** What a department's name comes from. */
export type NameSource = "river" | "mountain" | "sea" | "other";

export type Department1790 = {
  /** The name it had in 1790. The Japanese omits 県. */
  name: Bi;
  /** The province most of its land came from. */
  province: ProvinceId;
  named: NameSource;
  /**
   * The modern departments it is drawn from, by INSEE code. "82:822" is the part of department 82
   * in arrondissement 822, Montauban. scripts/geo.ts takes away the lands that were not French in 1790.
   */
  parts: readonly string[];
};

/** The 83 departments of the decree of 26 February 1790, drawn on today's boundaries. */
export const DEPARTMENTS_1790 = {
  ain: { name: { en: "Ain", ja: "アン" }, province: "burgundy", named: "river", parts: ["01"] },
  aisne: { name: { en: "Aisne", ja: "エーヌ" }, province: "ileDeFrance", named: "river", parts: ["02"] },
  allier: { name: { en: "Allier", ja: "アリエ" }, province: "bourbonnais", named: "river", parts: ["03"] },
  bassesAlpes: { name: { en: "Basses-Alpes", ja: "バス＝ザルプ" }, province: "provence", named: "mountain", parts: ["04"] },
  hautesAlpes: { name: { en: "Hautes-Alpes", ja: "オート＝アルプ" }, province: "dauphine", named: "mountain", parts: ["05"] },
  ardeche: { name: { en: "Ardèche", ja: "アルデシュ" }, province: "languedoc", named: "river", parts: ["07"] },
  ardennes: { name: { en: "Ardennes", ja: "アルデンヌ" }, province: "champagne", named: "mountain", parts: ["08"] },
  ariege: { name: { en: "Ariège", ja: "アリエージュ" }, province: "foix", named: "river", parts: ["09"] },
  aube: { name: { en: "Aube", ja: "オーブ" }, province: "champagne", named: "river", parts: ["10"] },
  aude: { name: { en: "Aude", ja: "オード" }, province: "languedoc", named: "river", parts: ["11"] },
  aveyron: { name: { en: "Aveyron", ja: "アヴェロン" }, province: "guyenne", named: "river", parts: ["12"] },
  bouchesDuRhone: { name: { en: "Bouches-du-Rhône", ja: "ブーシュ＝デュ＝ローヌ" }, province: "provence", named: "river", parts: ["13", "84:841"] },
  calvados: { name: { en: "Calvados", ja: "カルヴァドス" }, province: "normandy", named: "sea", parts: ["14"] },
  cantal: { name: { en: "Cantal", ja: "カンタル" }, province: "auvergne", named: "mountain", parts: ["15"] },
  charente: { name: { en: "Charente", ja: "シャラント" }, province: "angoumois", named: "river", parts: ["16"] },
  charenteInferieure: { name: { en: "Charente-Inférieure", ja: "シャラント＝アンフェリウール" }, province: "aunis", named: "river", parts: ["17"] },
  cher: { name: { en: "Cher", ja: "シェール" }, province: "berry", named: "river", parts: ["18"] },
  correze: { name: { en: "Corrèze", ja: "コレーズ" }, province: "limousin", named: "river", parts: ["19"] },
  corse: { name: { en: "Corse", ja: "コルス" }, province: "corsica", named: "other", parts: ["2A", "2B"] },
  coteDOr: { name: { en: "Côte-d'Or", ja: "コート＝ドール" }, province: "burgundy", named: "mountain", parts: ["21"] },
  cotesDuNord: { name: { en: "Côtes-du-Nord", ja: "コート＝デュ＝ノール" }, province: "brittany", named: "sea", parts: ["22"] },
  creuse: { name: { en: "Creuse", ja: "クルーズ" }, province: "marche", named: "river", parts: ["23"] },
  dordogne: { name: { en: "Dordogne", ja: "ドルドーニュ" }, province: "guyenne", named: "river", parts: ["24"] },
  doubs: { name: { en: "Doubs", ja: "ドゥー" }, province: "francheComte", named: "river", parts: ["25"] },
  drome: { name: { en: "Drôme", ja: "ドローム" }, province: "dauphine", named: "river", parts: ["26"] },
  eure: { name: { en: "Eure", ja: "ウール" }, province: "normandy", named: "river", parts: ["27"] },
  eureEtLoir: { name: { en: "Eure-et-Loir", ja: "ウール＝エ＝ロワール" }, province: "orleanais", named: "river", parts: ["28"] },
  finistere: { name: { en: "Finistère", ja: "フィニステール" }, province: "brittany", named: "sea", parts: ["29"] },
  gard: { name: { en: "Gard", ja: "ガール" }, province: "languedoc", named: "river", parts: ["30"] },
  hauteGaronne: { name: { en: "Haute-Garonne", ja: "オート＝ガロンヌ" }, province: "languedoc", named: "river", parts: ["31", "82:821"] },
  gers: { name: { en: "Gers", ja: "ジェール" }, province: "guyenne", named: "river", parts: ["32"] },
  gironde: { name: { en: "Gironde", ja: "ジロンド" }, province: "guyenne", named: "river", parts: ["33"] },
  herault: { name: { en: "Hérault", ja: "エロー" }, province: "languedoc", named: "river", parts: ["34"] },
  illeEtVilaine: { name: { en: "Ille-et-Vilaine", ja: "イル＝エ＝ヴィレーヌ" }, province: "brittany", named: "river", parts: ["35"] },
  indre: { name: { en: "Indre", ja: "アンドル" }, province: "berry", named: "river", parts: ["36"] },
  indreEtLoire: { name: { en: "Indre-et-Loire", ja: "アンドル＝エ＝ロワール" }, province: "touraine", named: "river", parts: ["37"] },
  isere: { name: { en: "Isère", ja: "イゼール" }, province: "dauphine", named: "river", parts: ["38"] },
  jura: { name: { en: "Jura", ja: "ジュラ" }, province: "francheComte", named: "mountain", parts: ["39"] },
  landes: { name: { en: "Landes", ja: "ランド" }, province: "guyenne", named: "other", parts: ["40"] },
  loirEtCher: { name: { en: "Loir-et-Cher", ja: "ロワール＝エ＝シェール" }, province: "orleanais", named: "river", parts: ["41"] },
  hauteLoire: { name: { en: "Haute-Loire", ja: "オート＝ロワール" }, province: "languedoc", named: "river", parts: ["43"] },
  loireInferieure: { name: { en: "Loire-Inférieure", ja: "ロワール＝アンフェリウール" }, province: "brittany", named: "river", parts: ["44"] },
  loiret: { name: { en: "Loiret", ja: "ロワレ" }, province: "orleanais", named: "river", parts: ["45"] },
  lot: { name: { en: "Lot", ja: "ロット" }, province: "guyenne", named: "river", parts: ["46", "82:822"] },
  lotEtGaronne: { name: { en: "Lot-et-Garonne", ja: "ロット＝エ＝ガロンヌ" }, province: "guyenne", named: "river", parts: ["47"] },
  lozere: { name: { en: "Lozère", ja: "ロゼール" }, province: "languedoc", named: "mountain", parts: ["48"] },
  maineEtLoire: { name: { en: "Maine-et-Loire", ja: "メーヌ＝エ＝ロワール" }, province: "anjou", named: "river", parts: ["49"] },
  manche: { name: { en: "Manche", ja: "マンシュ" }, province: "normandy", named: "sea", parts: ["50"] },
  marne: { name: { en: "Marne", ja: "マルヌ" }, province: "champagne", named: "river", parts: ["51"] },
  hauteMarne: { name: { en: "Haute-Marne", ja: "オート＝マルヌ" }, province: "champagne", named: "river", parts: ["52"] },
  mayenne: { name: { en: "Mayenne", ja: "マイエンヌ" }, province: "maine", named: "river", parts: ["53"] },
  meurthe: { name: { en: "Meurthe", ja: "ムルト" }, province: "lorraine", named: "river", parts: ["54"] },
  meuse: { name: { en: "Meuse", ja: "ムーズ" }, province: "lorraine", named: "river", parts: ["55"] },
  morbihan: { name: { en: "Morbihan", ja: "モルビアン" }, province: "brittany", named: "sea", parts: ["56"] },
  moselle: { name: { en: "Moselle", ja: "モゼル" }, province: "lorraine", named: "river", parts: ["57"] },
  nievre: { name: { en: "Nièvre", ja: "ニエーヴル" }, province: "nivernais", named: "river", parts: ["58"] },
  nord: { name: { en: "Nord", ja: "ノール" }, province: "flanders", named: "other", parts: ["59"] },
  oise: { name: { en: "Oise", ja: "オワーズ" }, province: "ileDeFrance", named: "river", parts: ["60"] },
  orne: { name: { en: "Orne", ja: "オルヌ" }, province: "normandy", named: "river", parts: ["61"] },
  pasDeCalais: { name: { en: "Pas-de-Calais", ja: "パ＝ド＝カレー" }, province: "artois", named: "sea", parts: ["62"] },
  puyDeDome: { name: { en: "Puy-de-Dôme", ja: "ピュイ＝ド＝ドーム" }, province: "auvergne", named: "mountain", parts: ["63"] },
  bassesPyrenees: { name: { en: "Basses-Pyrénées", ja: "バス＝ピレネー" }, province: "bearn", named: "mountain", parts: ["64"] },
  hautesPyrenees: { name: { en: "Hautes-Pyrénées", ja: "オート＝ピレネー" }, province: "guyenne", named: "mountain", parts: ["65"] },
  pyreneesOrientales: { name: { en: "Pyrénées-Orientales", ja: "ピレネー＝オリアンタル" }, province: "roussillon", named: "mountain", parts: ["66"] },
  basRhin: { name: { en: "Bas-Rhin", ja: "バ＝ラン" }, province: "alsace", named: "river", parts: ["67"] },
  hautRhin: { name: { en: "Haut-Rhin", ja: "オー＝ラン" }, province: "alsace", named: "river", parts: ["68", "90"] },
  rhoneEtLoire: { name: { en: "Rhône-et-Loire", ja: "ローヌ＝エ＝ロワール" }, province: "lyonnais", named: "river", parts: ["69", "42"] },
  hauteSaone: { name: { en: "Haute-Saône", ja: "オート＝ソーヌ" }, province: "francheComte", named: "river", parts: ["70"] },
  saoneEtLoire: { name: { en: "Saône-et-Loire", ja: "ソーヌ＝エ＝ロワール" }, province: "burgundy", named: "river", parts: ["71"] },
  sarthe: { name: { en: "Sarthe", ja: "サルト" }, province: "maine", named: "river", parts: ["72"] },
  paris: { name: { en: "Paris", ja: "パリ" }, province: "ileDeFrance", named: "other", parts: ["75", "92", "93", "94"] },
  seineInferieure: { name: { en: "Seine-Inférieure", ja: "セーヌ＝アンフェリウール" }, province: "normandy", named: "river", parts: ["76"] },
  seineEtMarne: { name: { en: "Seine-et-Marne", ja: "セーヌ＝エ＝マルヌ" }, province: "ileDeFrance", named: "river", parts: ["77"] },
  seineEtOise: { name: { en: "Seine-et-Oise", ja: "セーヌ＝エ＝オワーズ" }, province: "ileDeFrance", named: "river", parts: ["78", "91", "95"] },
  deuxSevres: { name: { en: "Deux-Sèvres", ja: "ドゥー＝セーヴル" }, province: "poitou", named: "river", parts: ["79"] },
  somme: { name: { en: "Somme", ja: "ソンム" }, province: "picardy", named: "river", parts: ["80"] },
  tarn: { name: { en: "Tarn", ja: "タルヌ" }, province: "languedoc", named: "river", parts: ["81"] },
  var: { name: { en: "Var", ja: "ヴァール" }, province: "provence", named: "river", parts: ["83", "06:061"] },
  vendee: { name: { en: "Vendée", ja: "ヴァンデ" }, province: "poitou", named: "river", parts: ["85"] },
  vienne: { name: { en: "Vienne", ja: "ヴィエンヌ" }, province: "poitou", named: "river", parts: ["86"] },
  hauteVienne: { name: { en: "Haute-Vienne", ja: "オート＝ヴィエンヌ" }, province: "limousin", named: "river", parts: ["87"] },
  vosges: { name: { en: "Vosges", ja: "ヴォージュ" }, province: "lorraine", named: "mountain", parts: ["88"] },
  yonne: { name: { en: "Yonne", ja: "ヨンヌ" }, province: "burgundy", named: "river", parts: ["89"] },
} as const satisfies Record<string, Department1790>;

export type Department1790Id = keyof typeof DEPARTMENTS_1790;

/** One shape of the generated map, in the FRANCE view's SVG units. `at` is the center of its largest piece. */
export type Shape<Id extends string> = { id: Id; d: string; at: readonly [lon: number, lat: number] };

/** What `bun run geo` writes to newOrder/generated/france1790.json. */
export type France1790 = {
  provinces: readonly Shape<ProvinceId>[];
  departments: readonly Shape<Department1790Id>[];
};
