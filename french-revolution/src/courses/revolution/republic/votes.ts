import type { Bi } from "../../../i18n";
import type { IsoDate } from "../../../geo/dates";

/** How an answer reads on the chart: against the king, for him, in between, or not voting. */
export type Lean = "against" | "between" | "for" | "out";

export type Answer = { id: string; n: number; lean: Lean; label: Bi };

export type RollCallId = "guilt" | "appeal" | "sentence" | "reprieve";

/** One of the four roll calls of January 1793. Answers are listed in chart order, and add up to all 749 seats. */
export type RollCall = {
  id: RollCallId;
  /** The day the roll call began, and the day it ended. */
  from: IsoDate;
  to: IsoDate;
  short: Bi;
  question: Bi;
  answers: readonly Answer[];
  /** Answers that count toward the side the chart's majority line measures. */
  carrying: readonly string[];
  result: Bi;
};

export const SEATS = 749;

/**
 * The tallies the editors of the Archives parlementaires (vol. 57, 1900) rebuilt from the minutes
 * and the newspapers. The figures the president announced at the time differ by a few votes.
 */
export const ROLL_CALLS: readonly RollCall[] = [
  {
    id: "guilt",
    from: "1793-01-15",
    to: "1793-01-15",
    short: { en: "Guilty?", ja: "有罪か" },
    question: { en: "Is Louis guilty of conspiring against liberty and the safety of the state?", ja: "ルイは自由と国家の安全に対する陰謀について有罪か？" },
    answers: [
      { id: "yes", n: 673, lean: "against", label: { en: "Yes", ja: "はい" } },
      { id: "yes-but", n: 32, lean: "against", label: { en: "Yes, with a reservation", ja: "条件つきで、はい" } },
      { id: "declined", n: 13, lean: "between", label: { en: "Declined to answer", ja: "答えなかった" } },
      { id: "absent", n: 31, lean: "out", label: { en: "Absent", ja: "欠席" } },
    ],
    carrying: ["yes", "yes-but"],
    result: {
      en: "No one answered no. Some who said yes added that they spoke as lawmakers, not as judges.",
      ja: "「いいえ」と答えた人はいませんでした。「はい」と答えた人のなかには、裁判官としてではなく立法者として答えると言いそえた人もいました。",
    },
  },
  {
    id: "appeal",
    from: "1793-01-15",
    to: "1793-01-15",
    short: { en: "Ask the people?", ja: "人民に問うか" },
    question: { en: "Should the Convention's judgment be put to the people for approval?", ja: "国民公会の判決を、人民の承認にかけるべきか？" },
    answers: [
      { id: "no", n: 423, lean: "against", label: { en: "No", ja: "いいえ" } },
      { id: "abstain", n: 12, lean: "between", label: { en: "Abstained", ja: "棄権" } },
      { id: "yes", n: 286, lean: "for", label: { en: "Yes", ja: "はい" } },
      { id: "absent", n: 28, lean: "out", label: { en: "Absent", ja: "欠席" } },
    ],
    carrying: ["no"],
    result: {
      en: "The Girondins had hoped the voters would spare the king. The Convention kept the decision for itself.",
      ja: "ジロンド派は、有権者なら国王の命を助けるだろうと期待していました。国民公会は、決定を自分の手にとどめました。",
    },
  },
  {
    id: "sentence",
    from: "1793-01-16",
    to: "1793-01-17",
    short: { en: "What penalty?", ja: "どんな刑か" },
    question: { en: "What penalty shall be imposed on Louis?", ja: "ルイにどんな刑を科すべきか？" },
    answers: [
      { id: "death", n: 361, lean: "against", label: { en: "Death", ja: "死刑" } },
      { id: "mailhe", n: 26, lean: "against", label: { en: "Death, asking for a debate on delay", ja: "死刑。ただし執行の延期を議論するよう求める" } },
      { id: "reprieve", n: 13, lean: "between", label: { en: "Death, but delayed", ja: "死刑。ただし執行は延期" } },
      { id: "detention", n: 319, lean: "for", label: { en: "Prison or banishment", ja: "拘禁または追放" } },
      { id: "irons", n: 2, lean: "for", label: { en: "Prison in irons", ja: "鎖につないで拘禁" } },
      { id: "absent", n: 28, lean: "out", label: { en: "Absent or not voting", ja: "欠席または投票せず" } },
    ],
    carrying: ["death"],
    result: {
      en: "The Convention counted the 26 who asked for a debate with the votes for death, and announced 387 for death against 334.",
      ja: "国民公会は、延期の議論を求めた26人を死刑の票に数え、死刑387票、それ以外334票と発表しました。",
    },
  },
  {
    id: "reprieve",
    from: "1793-01-19",
    to: "1793-01-20",
    short: { en: "Delay it?", ja: "延期するか" },
    question: { en: "Shall the execution of the sentence be delayed?", ja: "刑の執行を延期すべきか？" },
    answers: [
      { id: "no", n: 380, lean: "against", label: { en: "No", ja: "いいえ" } },
      { id: "yes", n: 310, lean: "for", label: { en: "Yes", ja: "はい" } },
      { id: "absent", n: 59, lean: "out", label: { en: "Absent, not voting, or dead", ja: "欠席、投票せず、または死亡" } },
    ],
    carrying: ["no"],
    result: {
      en: "The roll call began on the evening of 19 January and ended at 2 in the morning. Louis XVI was guillotined the next day.",
      ja: "点呼は1月19日の夕方に始まり、夜中の2時に終わりました。ルイ16世は翌日ギロチンで処刑されました。",
    },
  },
];

/** Deputies who gave an answer of any kind, the base for the majority. */
export const voting = (r: RollCall) => r.answers.filter((a) => a.lean !== "out").reduce((sum, a) => sum + a.n, 0);

/** More than half of those voting. */
export const majority = (r: RollCall) => Math.floor(voting(r) / 2) + 1;

/** The votes for the answers in `ids`. */
export const votesFor = (r: RollCall, ids: readonly string[]) => r.answers.filter((a) => ids.includes(a.id)).reduce((sum, a) => sum + a.n, 0);

/** Each of the 749 seats, in chart order, with the answer it gave. */
export const seatAnswers = (r: RollCall): string[] => r.answers.flatMap((a) => Array<string>(a.n).fill(a.id));
