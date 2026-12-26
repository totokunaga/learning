import type { Bi } from "../../../i18n";
import type { PersonId } from "../../../people/people";

export type Choice = "war" | "peace";

/** Who one person was in the spring of 1792, what they wanted, why, and what the war did to them. */
export type Stance = { who: PersonId; role: Bi; wanted: Choice; hope: Bi; outcome: Bi };

export const STANCES: readonly Stance[] = [
  {
    who: "brissot",
    role: { en: "Deputy for Paris and journalist", ja: "パリ選出の議員、ジャーナリスト" },
    wanted: "war",
    hope: {
      en: "A war would carry liberty to peoples ruled by kings, break up the émigré army at Koblenz, and force Louis XVI to show whose side he was on.",
      ja: "戦争をすれば、国王に支配された人々に自由を広め、コブレンツの亡命貴族の軍を打ちくだき、ルイ16世がどちらの味方なのかをはっきりさせられると考えました。",
    },
    outcome: {
      en: "The early defeats were blamed on his allies. In June 1793 the Convention expelled the Girondins, and Brissot was guillotined that October.",
      ja: "初めの敗北は彼の仲間のせいにされました。1793年6月、国民公会はジロンド派を追放し、ブリソはその年の10月にギロチンで処刑されました。",
    },
  },
  {
    who: "louis-xvi",
    role: { en: "King under the constitution of 1791", ja: "1791年憲法のもとの国王" },
    wanted: "war",
    hope: {
      en: "Many officers had emigrated, so the army looked weak. He hoped it would lose quickly and that victorious Austrians would give him back his power.",
      ja: "多くの士官が亡命していたので、軍は弱く見えました。国王は、軍がすぐに負け、勝ったオーストリア軍が自分の権力を取りもどしてくれると期待しました。",
    },
    outcome: {
      en: "Each defeat made him look like a traitor. Paris overthrew him on 10 August 1792, and he was executed in January 1793.",
      ja: "負けるたびに、国王は裏切り者のように見えました。1792年8月10日にはパリで王座を追われ、1793年1月に処刑されました。",
    },
  },
  {
    who: "marie-antoinette",
    role: { en: "Queen of France, born in Austria", ja: "オーストリア生まれのフランス王妃" },
    wanted: "war",
    hope: {
      en: "The queen was born an Austrian archduchess, and Austria's ruler was her nephew. She hoped his armies would rescue the royal family, and she sent French military plans to the Austrian side in secret letters.",
      ja: "王妃はオーストリアの皇女として生まれ、オーストリアの君主はそのおいでした。おいの軍が国王一家を救ってくれることを期待し、フランス軍の作戦を秘密の手紙でオーストリア側に送ってもいました。",
    },
    outcome: {
      en: "She was imprisoned with the king in August 1792 and guillotined in October 1793.",
      ja: "1792年8月に国王とともに囚われ、1793年10月にギロチンで処刑されました。",
    },
  },
  {
    who: "lafayette",
    role: { en: "General commanding an army on the northeastern frontier", ja: "北東の国境で軍を率いる将軍" },
    wanted: "war",
    hope: {
      en: "He wanted a short, limited war. Victory would give the generals the authority to restore order and save the constitutional monarchy.",
      ja: "短く、範囲を限った戦争を望みました。勝てば将軍たちに秩序を取りもどす力がつき、立憲君主政を守れると考えました。",
    },
    outcome: {
      en: "After 10 August his soldiers would not march on Paris, so on 19 August 1792 he fled across the frontier. The Austrians arrested him there, and he spent five years in Austrian and Prussian prisons.",
      ja: "8月10日のあと、兵士たちがパリへの進軍を拒んだため、1792年8月19日に国境の向こうへ逃れました。しかしそこでオーストリア軍に捕らえられ、オーストリアとプロイセンの牢獄で5年を過ごしました。",
    },
  },
  {
    who: "robespierre",
    role: { en: "Former deputy who spoke at the Jacobin Club, not a member of the new Assembly", ja: "ジャコバン・クラブで演説した元議員。新しい議会の議員ではない" },
    wanted: "peace",
    hope: {
      en: "He warned that the court and the generals would use a war against the Revolution, and that foreign peoples would not welcome French armies. No one, he said, loves armed missionaries.",
      ja: "宮廷と将軍たちは戦争を利用して革命にさからうだろう、外国の人々もフランス軍を歓迎しないだろう、と警告しました。「武装した宣教師を好む者はいない」というのです。",
    },
    outcome: {
      en: "He was right about the generals. Lafayette and later Dumouriez turned against Paris. Yet the war also brought him to power in 1793, as a member of the committee that ran the war government.",
      ja: "将軍たちについては彼の言うとおりで、ラファイエットも、のちにはデュムリエもパリにそむきました。その一方で、戦争は彼自身を権力の座につけました。1793年、戦時の政府を動かした公安委員会に入ったのです。",
    },
  },
];

/** How many of the guesses match what each person wanted. People not guessed yet do not count. */
export function score(guesses: Readonly<Partial<Record<PersonId, Choice>>>): { right: number; guessed: number } {
  const made = STANCES.filter((s) => guesses[s.who] !== undefined);
  return { right: made.filter((s) => guesses[s.who] === s.wanted).length, guessed: made.length };
}
