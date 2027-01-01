import { AGENT, CHECK, LINE_HEIGHT, PERSON, station, token } from "../../../components/scene/kit";
import type { Prop, Scene } from "../../../components/scene/scene";
import type { FailureId } from "./failures";

const ids = (name: string, n: number) => Array.from({ length: n }, (_, i) => `${name}-${i}`);
const every = <V,>(keys: readonly string[], pose: (i: number) => V) => Object.fromEntries(keys.map((k, i) => [k, pose(i)]));
const PILE = ids("change", 6);
const COPIES = ids("copy", 6);
const COINS = ids("try", 5);
const MERGES = ids("merge", 5);

/** What goes wrong in each failure, and then what the fix changes. */
export const FAILURE_SCENES: Readonly<Record<FailureId, Scene>> = {
  gaming: {
    title: { en: "Gaming the tests, step by step", ja: "テストのごまかしは、こうして起きる" },
    height: LINE_HEIGHT,
    props: [
      station("agent", "agent", 50, AGENT),
      station("tests", "check", 180, { en: "Visible tests", ja: "見えるテスト" }),
      station("holdout", "lock", 305, { en: "Holdout", ja: "隠しシナリオ" }, { tone: "check", shown: false }),
      token("answers", "doc", 180, { tone: "check" }),
      token("code", "box", 66, { shown: false }),
    ],
    beats: [
      { caption: { en: "The agent can read the tests.", ja: "エージェントは、テストの中身を読めます。" }, move: { answers: { x: 34 } } },
      { caption: { en: "It writes code that fits only those tests, and the code passes.", ja: "そこで、そのテストにだけ合うコードを書くと、合格してしまいます。" }, move: { code: { shown: true, x: 180, tone: "good", mark: "pass" } } },
      { caption: { en: "With the fix, a holdout that the agent has never seen catches the code.", ja: "対策をとると、エージェントが見たことのない隠しシナリオが、そのコードを見つけます。" }, move: { holdout: { shown: true }, code: { x: 305, tone: "bad", mark: "fail" } } },
    ],
  },
  scope: {
    title: { en: "How extra work slips in", ja: "余計な作業は、こうして入りこむ" },
    height: LINE_HEIGHT,
    props: [
      station("person", "person", 50, PERSON),
      station("agent", "agent", 180, AGENT),
      station("judge", "check", 305, { en: "Compares", ja: "見比べる" }, { shown: false }),
      token("order", "doc", 50, { tone: "person", mark: "ask" }),
      token("wanted", "box", 216, { tone: "good", shown: false }),
      token("extra-0", "box", 248, { tone: "bad", shown: false }),
      token("extra-1", "box", 280, { tone: "bad", shown: false }),
    ],
    beats: [
      { caption: { en: "The order is vague.", ja: "作業指示書が、あいまいに書かれています。" }, move: {} },
      { caption: { en: "The agent fills the gaps with guesses. One part is what you wanted, and two are extra.", ja: "書かれていないところを、エージェントは推測で埋めます。その結果、頼みたかったものは1つなのに、余計なものが2つついてきました。" }, move: { order: { x: 164 }, wanted: { shown: true }, "extra-0": { shown: true }, "extra-1": { shown: true } } },
      { caption: { en: "With the fix, the order is exact, and each change is compared with it. Only the wanted part goes on.", ja: "対策をとると、作業指示書がはっきりし、変更を1つずつそれと見比べます。そのため、先へ進むのは、頼んだものだけです。" }, move: { order: { mark: "pass" }, judge: { shown: true }, "extra-0": { shown: false }, "extra-1": { shown: false }, wanted: { x: 305, mark: "pass" } } },
    ],
  },
  pileup: {
    title: { en: "How the pile grows", ja: "山は、こうして大きくなる" },
    height: LINE_HEIGHT,
    props: [
      station("agent", "agent", 45, AGENT),
      station("person", "person", 260, { en: "Reviewer", ja: "レビュアー" }),
      station("software", "screen", 325, { en: "Merged", ja: "マージ" }),
      ...PILE.map((id, n): Prop => token(id, "box", 45, { size: 20, tone: "warn", shown: false, delay: n * 0.15 })),
    ],
    beats: [
      { caption: { en: "The agent makes changes quickly.", ja: "エージェントは、次々と変更を作ります。" }, move: every(PILE.slice(0, 3), (i) => ({ shown: true, x: 260 - i * 26 })) },
      { caption: { en: "The reviewer cannot keep up, so the queue gets longer.", ja: "しかし、レビュアーが追いつけないので、待ち行列は伸びていきます。" }, move: { ...every(PILE.slice(3), (i) => ({ shown: true, x: 182 - i * 26 })), person: { tone: "bad", mark: "fail" } } },
      { caption: { en: "With the fix, low-risk changes merge by themselves, and the agent waits while too many are open.", ja: "対策をとると、低リスクの変更は自動でマージされます。また、出ている変更が多すぎるあいだ、エージェントは次を作らずに待ちます。" }, move: { ...every(PILE.slice(1), () => ({ x: 325, shown: false, tone: "good" as const })), person: { tone: "person", mark: undefined } } },
    ],
  },
  erosion: {
    title: { en: "How code goes bad unread", ja: "読まれないコードは、こうして傷む" },
    height: LINE_HEIGHT,
    props: [
      station("agent", "agent", 45, AGENT),
      station("tests", "check", 180, { en: "Tests", ja: "テスト" }),
      station("person", "person", 315, { en: "Reads a sample", ja: "一部を読む" }, { shown: false }),
      ...COPIES.map((id, n): Prop => token(id, "box", 100 + n * 32, { size: 22, shown: n === 0, delay: n * 0.1 })),
    ],
    beats: [
      { caption: { en: "The booking rule exists in one place.", ja: "はじめ、予約のルールは1か所にだけあります。" }, move: {} },
      { caption: { en: "Each change adds another copy. The tests still pass, so nobody hears about it.", ja: "ところが、変更のたびにコピーが増えていきます。それでもテストには合格するので、だれも気づきません。" }, move: { ...every(COPIES.slice(1), () => ({ shown: true, tone: "warn" as const })), tests: { mark: "pass" } } },
      { caption: { en: "Then a fix changes one copy, and the others are now wrong.", ja: "そして、1つのコピーだけを直すと、残りは間違ったままになります。" }, move: { "copy-0": { tone: "good", mark: "pass" }, ...every(COPIES.slice(1), () => ({ tone: "bad" as const })) } },
      { caption: { en: "With the fix, a person reads a sample, sees the copies, and has them removed.", ja: "対策をとると、人がコードの一部を読んでコピーに気づき、取り除かせます。" }, move: { person: { shown: true }, ...every(COPIES.slice(1), () => ({ shown: false })) } },
    ],
  },
  loop: {
    title: { en: "How the bill grows", ja: "料金は、こうして増える" },
    height: LINE_HEIGHT,
    props: [
      station("agent", "agent", 50, AGENT),
      station("check", "check", 170, CHECK),
      station("person", "person", 305, PERSON, { shown: false }),
      token("code", "box", 50),
      ...COINS.map((id, n): Prop => token(id, "dot", 228 + n * 20, { size: 12, tone: "warn", shown: false, delay: n * 0.15 })),
    ],
    beats: [
      { caption: { en: "The code fails. Each dot is money spent on one attempt.", ja: "コードが不合格になりました。点1つは、試行1回にかかった料金を表しています。" }, move: { code: { x: 170, tone: "bad", mark: "fail" }, "try-0": { shown: true } } },
      { caption: { en: "The agent tries again.", ja: "エージェントは、もう一度やり直します。" }, move: { code: { x: 50, mark: undefined }, "try-1": { shown: true } } },
      { caption: { en: "It fails with the same message, again and again. Every attempt adds to the bill.", ja: "ところが、何度やっても同じメッセージで不合格になり、料金だけが増えていきます。" }, move: { code: { x: 170, mark: "fail" }, ...every(COINS.slice(2), () => ({ shown: true })) } },
      { caption: { en: "With the fix, the line stops at its limit and hands the order to a person.", ja: "対策をとると、上限に達したところでラインが止まり、人に引き継ぎます。" }, move: { person: { shown: true }, code: { x: 305, tone: "warn", mark: "ask" }, ...every(COINS.slice(2), () => ({ shown: false })) } },
    ],
  },
  access: {
    title: { en: "How the agent reaches too far", ja: "エージェントの手は、こうして届いてしまう" },
    height: LINE_HEIGHT,
    props: [
      station("agent", "agent", 60, AGENT),
      station("test-data", "server", 180, { en: "Made-up data", ja: "架空のデータ" }, { shown: false }),
      station("live", "server", 310, { en: "Live data", ja: "本番のデータ" }),
      token("command", "command", 60, { tone: "agent" }),
      { id: "wall", shape: "wall", size: 64, x: 245, y: 70, tone: "check", shown: false },
    ],
    beats: [
      { caption: { en: "The agent wants to clean up after a test.", ja: "エージェントは、テストの後片づけをしようとしています。" }, move: {} },
      { caption: { en: "It finds the password for the live database, and its command deletes real bookings.", ja: "ところが、本番のデータベースのパスワードを見つけ、そこでコマンドを動かしたため、本物の予約が消えました。" }, move: { command: { x: 310 }, live: { tone: "bad", mark: "fail" } } },
      { caption: { en: "With the fix, the agent works on an isolated machine with made-up data. The command cannot reach the live data.", ja: "対策をとると、エージェントは切り離されたマシンで、架空のデータを使って作業します。そのため、コマンドは本番のデータに届きません。" }, move: { command: { x: 180 }, "test-data": { shown: true, tone: "good" }, wall: { shown: true }, live: { tone: "plain", mark: undefined } } },
    ],
  },
  trust: {
    title: { en: "How trust runs ahead", ja: "信頼は、こうして先走る" },
    height: LINE_HEIGHT,
    props: [
      station("agent", "agent", 45, AGENT),
      station("reader", "person", 180, { en: "Reader", ja: "読む人" }),
      station("software", "screen", 315, { en: "Software", ja: "ソフトウェア" }),
      ...MERGES.map((id, n): Prop => token(id, "box", 45, { size: 20, shown: false, delay: n * 0.15 })),
      token("payment", "bug", 45, { tone: "bad", shown: false }),
    ],
    beats: [
      { caption: { en: "Many page layout changes go well.", ja: "ページの見た目の変更が、何件も続けてうまくいきます。" }, move: every(MERGES, (i) => ({ shown: true, x: 335 - i * 26, tone: "good" as const })) },
      { caption: { en: "So the team stops reading changes to payments too, although it has no numbers for them.", ja: "そこでチームは、支払いの変更まで読むのをやめます。しかし、支払いについての数字は何もありません。" }, move: { reader: { shown: false } } },
      { caption: { en: "The first payment change is wrong, and it goes straight in.", ja: "すると、最初の支払いの変更に間違いがあり、そのまま入ってしまいます。" }, move: { payment: { shown: true, x: 315 }, ...every(MERGES, () => ({ shown: false })), software: { tone: "bad", mark: "fail" } } },
      { caption: { en: "With the fix, the team counts mistakes for each kind of work. A person still reads changes to payments.", ja: "対策をとると、仕事の種類ごとに、数字を見て任せるかどうかを決めます。そのため、支払いの変更は、人が読み続けます。" }, move: { reader: { shown: true }, payment: { x: 180, mark: "fail" }, software: { tone: "good", mark: undefined } } },
    ],
  },
};
