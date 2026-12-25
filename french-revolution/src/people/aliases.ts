import type { Bi } from "../i18n";
import type { PersonId } from "./people";

type Forms = readonly [string, ...string[]];

/**
 * The names the lessons use for each person, in each language. `scanFile` in `mentions.ts` matches the longest form
 * first, so "Lucien Bonaparte" is Lucien and the "Bonaparte" left over is Napoleon.
 *
 * No form is a bare title or a word with another meaning. "Louis" alone, "Roland" (also her husband, a minister),
 * "Brunswick" (also the duchy), "Égalité" (also the word) and "Duke of Orléans" (also his father and son) are left out.
 */
export const ALIASES: Readonly<Record<PersonId, Bi<Forms>>> = {
  "louis-xvi": { en: ["Louis XVI"], ja: ["ルイ16世"] },
  "marie-antoinette": { en: ["Marie Antoinette"], ja: ["マリー・アントワネット"] },
  "louis-xvii": { en: ["Louis XVII"], ja: ["ルイ17世"] },
  turgot: { en: ["Anne Robert Jacques Turgot", "Turgot"], ja: ["アンヌ・ロベール・ジャック・テュルゴー", "テュルゴー"] },
  necker: { en: ["Jacques Necker", "Necker"], ja: ["ジャック・ネッケル", "ネッケル"] },
  calonne: { en: ["Charles Alexandre de Calonne", "Calonne"], ja: ["シャルル・アレクサンドル・ド・カロンヌ", "カロンヌ"] },
  brienne: { en: ["Loménie de Brienne", "Brienne"], ja: ["ロメニー・ド・ブリエンヌ", "ブリエンヌ"] },
  sieyes: { en: ["Emmanuel-Joseph Sieyès", "Sieyès"], ja: ["エマニュエル＝ジョゼフ・シエイエス", "シエイエス"] },
  mirabeau: { en: ["Count of Mirabeau", "Mirabeau"], ja: ["ミラボー伯爵", "ミラボー"] },
  lafayette: { en: ["Marquis de Lafayette", "Lafayette"], ja: ["ラファイエット侯爵", "ラファイエット"] },
  bailly: { en: ["Jean-Sylvain Bailly", "Bailly"], ja: ["ジャン＝シルヴァン・バイイ", "バイイ"] },
  "olympe-de-gouges": { en: ["Olympe de Gouges", "de Gouges"], ja: ["オランプ・ド・グージュ", "ド・グージュ"] },
  robespierre: { en: ["Maximilien Robespierre", "Robespierre"], ja: ["マクシミリアン・ロベスピエール", "ロベスピエール"] },
  danton: { en: ["Georges Danton", "Danton"], ja: ["ジョルジュ・ダントン", "ダントン"] },
  marat: { en: ["Jean-Paul Marat", "Marat"], ja: ["ジャン＝ポール・マラ", "マラー", "マラ"] },
  corday: { en: ["Charlotte Corday", "Corday"], ja: ["シャルロット・コルデー", "コルデー"] },
  "saint-just": { en: ["Louis Antoine de Saint-Just", "Saint-Just"], ja: ["ルイ・アントワーヌ・ド・サン＝ジュスト", "サン＝ジュスト"] },
  desmoulins: { en: ["Camille Desmoulins", "Desmoulins"], ja: ["カミーユ・デムーラン", "デムーラン"] },
  hebert: { en: ["Jacques-René Hébert", "Hébert"], ja: ["ジャック＝ルネ・エベール", "エベール"] },
  brissot: { en: ["Jacques Pierre Brissot", "Brissot"], ja: ["ジャック・ピエール・ブリソ", "ブリソ"] },
  "madame-roland": { en: ["Madame Roland"], ja: ["ロラン夫人"] },
  condorcet: { en: ["Nicolas de Condorcet", "Condorcet"], ja: ["ニコラ・ド・コンドルセ", "コンドルセ"] },
  couthon: { en: ["Georges Couthon", "Couthon"], ja: ["ジョルジュ・クートン", "クートン"] },
  carnot: { en: ["Lazare Carnot", "Carnot"], ja: ["ラザール・カルノー", "カルノー"] },
  tallien: { en: ["Jean-Lambert Tallien", "Tallien"], ja: ["ジャン＝ランベール・タリアン", "タリアン"] },
  barras: { en: ["Paul Barras", "Barras"], ja: ["ポール・バラス", "バラス"] },
  babeuf: { en: ["Gracchus Babeuf", "Babeuf"], ja: ["グラキュス・バブーフ", "バブーフ"] },
  talleyrand: { en: ["Charles-Maurice de Talleyrand", "Talleyrand"], ja: ["シャルル＝モーリス・ド・タレーラン", "タレーラン"] },
  fouche: { en: ["Joseph Fouché", "Fouché"], ja: ["ジョゼフ・フーシェ", "フーシェ"] },
  napoleon: { en: ["Napoleon Bonaparte", "Napoleon", "Bonaparte"], ja: ["ナポレオン・ボナパルト", "ナポレオン", "ボナパルト"] },
  "lucien-bonaparte": { en: ["Lucien Bonaparte", "Lucien"], ja: ["リュシアン・ボナパルト", "リュシアン"] },
  josephine: { en: ["Joséphine de Beauharnais", "Joséphine"], ja: ["ジョゼフィーヌ・ド・ボアルネ", "ジョゼフィーヌ"] },
  cambaceres: {
    en: ["Jean-Jacques-Régis de Cambacérès", "Cambacérès"],
    ja: ["ジャン＝ジャック＝レジス・ド・カンバセレス", "カンバセレス"],
  },
  "pius-vii": { en: ["Pope Pius VII", "Pius VII"], ja: ["教皇ピウス7世", "ピウス7世"] },
  "toussaint-louverture": { en: ["Toussaint Louverture", "Toussaint"], ja: ["トゥサン・ルーヴェルチュール", "トゥサン"] },
  dessalines: { en: ["Jean-Jacques Dessalines", "Dessalines"], ja: ["ジャン＝ジャック・デサリーヌ", "デサリーヌ"] },
  sonthonax: { en: ["Léger-Félicité Sonthonax", "Sonthonax"], ja: ["レジェ＝フェリシテ・ソントナ", "ソントナ"] },
  belley: { en: ["Jean-Baptiste Belley", "Belley"], ja: ["ジャン＝バティスト・ベレー", "ベレー"] },
  gregoire: { en: ["Henri Grégoire", "Abbé Grégoire", "Grégoire"], ja: ["グレゴワール神父", "グレゴワール"] },
  brunswick: { en: ["Duke of Brunswick"], ja: ["ブラウンシュヴァイク公"] },
  dumouriez: { en: ["Charles-François Dumouriez", "Dumouriez"], ja: ["シャルル＝フランソワ・デュムリエ", "デュムリエ"] },
  kellermann: {
    en: ["François Christophe Kellermann", "Kellermann"],
    ja: ["フランソワ・クリストフ・ケレルマン", "ケレルマン"],
  },
  "philippe-egalite": { en: ["Philippe Égalité"], ja: ["フィリップ・エガリテ"] },
};
