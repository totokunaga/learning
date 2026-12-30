import type { Beat, Pose, Prop, Scene } from "../../../components/scene/scene";

const RUNS = 25;
/** Which runs of each scenario would not please the user. Made up, and 8 in all. */
const BAD_RUNS: readonly (readonly number[])[] = [[11], [4, 19], [2, 9, 15, 22], [17]];
const rowY = (row: number) => 22 + row * 26;

const dots = BAD_RUNS.flatMap((bad, row) => Array.from({ length: RUNS }, (_, run) => ({ id: `run-${row}-${run}`, row, run, bad: bad.includes(run) })));
export const GOOD_RUNS = dots.filter((d) => !d.bad).length;

const all = (pose: (d: (typeof dots)[number]) => Partial<Pose>): Beat["move"] => Object.fromEntries(dots.map((d) => [d.id, pose(d)]));

export const SATISFACTION: Scene = {
  title: { en: "One score from 100 runs", ja: "100回の結果から、1つの数字を出す" },
  height: 116,
  props: [
    ...BAD_RUNS.map((_, row): Prop => ({ id: `scenario-${row}`, shape: "doc", size: 20, x: 18, y: rowY(row), tone: "person" })),
    ...dots.map(({ id, row, run }): Prop => ({ id, shape: "dot", size: 9, x: 44 + run * 12.6, y: rowY(row), tone: "muted", shown: row === 0 && run === 0, delay: run * 0.03 })),
  ],
  beats: [
    { caption: { en: "Each page is a scenario, and each dot is one run. One run says little, because the assistant words its reply differently every time.", ja: "左の紙がシナリオで、点1つが1回の実行です。アシスタントの返事は毎回言葉が違うので、1回動かしただけでは、よくわかりません。" }, move: {} },
    { caption: { en: "So the factory runs each of the 4 scenarios 25 times.", ja: "そこで、4つのシナリオを25回ずつ動かします。" }, move: all(() => ({ shown: true })) },
    { caption: { en: "Then it judges each run. Would the user be happy with this one? The 8 that dropped down fail.", ja: "次に、1回ごとに、利用者が満足しそうかどうかを判定します。下にずれた8回が、不合格です。" }, move: all((d) => (d.bad ? { tone: "bad", y: rowY(d.row) + 9 } : { tone: "good" })) },
    { caption: { en: `${GOOD_RUNS} of the 100 runs are good, so satisfaction is 0.${GOOD_RUNS}. The third scenario needs the most work.`, ja: `100回のうち${GOOD_RUNS}回がよい結果なので、満足度は0.${GOOD_RUNS}です。また、いちばん直す必要があるのは3つ目のシナリオだとわかります。` }, move: { "scenario-2": { tone: "bad" } } },
  ],
};
