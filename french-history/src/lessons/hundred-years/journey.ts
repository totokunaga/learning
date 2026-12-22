import type { LonLat } from "../../components/geo";
import type { Bi } from "../../i18n";
import { distanceKm } from "../medieval-map/geometry";
import type { When } from "./war";

export type Stop = {
  readonly id: string;
  readonly place: Bi;
  readonly at: LonLat;
  readonly when: When;
  readonly date: Bi;
  readonly text: Bi;
};

/** Joan of Arc's road from her village to her death, in date order. */
export const JOURNEY: readonly Stop[] = [
  {
    id: "domremy", place: { en: "Domrémy", ja: "ドンレミ" }, at: [5.67, 48.44], when: [1412, 1],
    date: { en: "Born about 1412", ja: "1412年ごろ生まれる" },
    text: {
      en: "Joan grew up in a farming family in Domrémy, a village on the eastern edge of the kingdom. At her trial she said that from about the age of 13 she heard voices, which she believed came from saints, telling her to help the dauphin Charles.",
      ja: "ジャンヌは、王国の東の端にあるドンレミ村の農家で育ちました。裁判で彼女は、13歳ごろから声が聞こえたと話しています。彼女はそれを聖人の声だと信じ、その声は王太子シャルルを助けるよう告げたといいます。",
    },
  },
  {
    id: "vaucouleurs", place: { en: "Vaucouleurs", ja: "ヴォークルール" }, at: [5.67, 48.6], when: [1429, 2],
    date: { en: "February 1429", ja: "1429年2月" },
    text: {
      en: "On her third try, the captain of the nearby royal town, Robert de Baudricourt, gave her a small escort. She cut her hair short and dressed as a man for the ride across land held by England and Burgundy.",
      ja: "3度目のお願いで、近くの王の町の隊長ロベール・ド・ボードリクールが、少人数の護衛をつけてくれました。イングランドとブルゴーニュが支配する土地を馬で抜けるため、彼女は髪を短く切り、男性の服を着ました。",
    },
  },
  {
    id: "chinon", place: { en: "Chinon", ja: "シノン" }, at: [0.24, 47.17], when: [1429, 3],
    date: { en: "Late February or early March 1429", ja: "1429年2月末か3月はじめ" },
    text: {
      en: "At the castle of Chinon she met Charles, who had not been crowned. She told him that God had sent her to drive out the English and take him to Reims.",
      ja: "シノン城で、彼女はまだ戴冠していないシャルルに会いました。イングランド軍を追い出し、彼をランスへ連れて行くために神に遣わされた、と彼女は告げました。",
    },
  },
  {
    id: "poitiers", place: { en: "Poitiers", ja: "ポワティエ" }, at: [0.34, 46.58], when: [1429, 4],
    date: { en: "March to April 1429", ja: "1429年3月〜4月" },
    text: {
      en: "A council of churchmen at Poitiers questioned her. They found her a good Catholic. Sending her to Orléans, they said, would test whether God had really sent her.",
      ja: "ポワティエで、聖職者たちの会議が彼女に質問しました。彼らは彼女をよいカトリック信者だと認めました。そして、彼女をオルレアンへ送れば、本当に神に遣わされたのかを確かめられると述べました。",
    },
  },
  {
    id: "orleans", place: { en: "Orléans", ja: "オルレアン" }, at: [1.9, 47.9], when: [1429, 5],
    date: { en: "29 April to 8 May 1429", ja: "1429年4月29日〜5月8日" },
    text: {
      en: "She entered the besieged city on 29 April with supplies. In ten days the French took the English forts around it, and on 8 May the English marched away.",
      ja: "4月29日、彼女は食料を運びこみながら、包囲された町に入りました。10日のあいだにフランス軍はまわりのイングランドの砦を落とし、5月8日にイングランド軍は去っていきました。",
    },
  },
  {
    id: "reims", place: { en: "Reims", ja: "ランス" }, at: [4.03, 49.26], when: [1429, 7],
    date: { en: "17 July 1429", ja: "1429年7月17日" },
    text: {
      en: "The army marched through towns held by England and Burgundy, which opened their gates one by one. In Reims cathedral, where French kings were crowned, Charles VII was crowned with Joan beside him.",
      ja: "軍はイングランドとブルゴーニュが支配する町を通って進み、町は次々に門を開きました。代々のフランス王が戴冠してきたランスの大聖堂で、シャルル7世はジャンヌに見守られて戴冠しました。",
    },
  },
  {
    id: "paris", place: { en: "Paris", ja: "パリ" }, at: [2.35, 48.86], when: [1429, 9],
    date: { en: "8 September 1429", ja: "1429年9月8日" },
    text: {
      en: "Her attack on Paris failed, and a crossbow bolt wounded her in the leg. Charles soon called off the campaign.",
      ja: "パリへの攻撃は失敗し、彼女は弩の矢で脚を負傷しました。シャルルはまもなく戦いを打ち切りました。",
    },
  },
  {
    id: "compiegne", place: { en: "Compiègne", ja: "コンピエーニュ" }, at: [2.83, 49.42], when: [1430, 5],
    date: { en: "23 May 1430", ja: "1430年5月23日" },
    text: {
      en: "Defending Compiègne, she rode out against the Burgundian camp and was captured. The English paid 10,000 livres to have her handed over.",
      ja: "コンピエーニュを守る戦いで、彼女はブルゴーニュ軍の陣地へ打って出て、捕らえられました。イングランドは1万リーヴルを払って、彼女を引き渡させました。",
    },
  },
  {
    id: "rouen", place: { en: "Rouen", ja: "ルーアン" }, at: [1.1, 49.44], when: [1431, 5],
    date: { en: "30 May 1431", ja: "1431年5月30日" },
    text: {
      en: "A church court led by Bishop Pierre Cauchon tried her for heresy from January 1431. She was burned at the stake in Rouen's Old Market Square, aged about 19.",
      ja: "1431年1月から、ピエール・コーション司教が率いる教会の裁判で、彼女は異端として裁かれました。そしてルーアンの旧市場広場で火あぶりにされました。19歳ごろでした。",
    },
  },
];

/** Straight-line kilometers from the previous stop. The first stop has none. */
export const legKm = (i: number) => (i === 0 ? 0 : distanceKm(JOURNEY[i - 1]!.at, JOURNEY[i]!.at));

/** Straight-line kilometers from Domrémy to stop `i`, adding every leg. */
export const totalKm = (i: number) => JOURNEY.slice(1, i + 1).reduce((sum, _, k) => sum + legKm(k + 1), 0);
