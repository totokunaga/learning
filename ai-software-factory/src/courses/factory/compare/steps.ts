import type { Bi } from "../../../i18n";
import { failing, HOLDOUT, VERSIONS, VISIBLE, type AttemptId, type Case } from "../example/booking";
import type { Actor } from "../what/actors";

export const SIDES = ["traditional", "factory"] as const;
export type Side = (typeof SIDES)[number];

/** What a step leaves behind for the next one. */
export type Artifact =
  | { kind: "note"; title: Bi; lines: readonly Bi[] }
  | { kind: "code"; title: Bi; code: string; note: Bi }
  | { kind: "report"; title: Bi; rows: readonly { name: Bi; pass: boolean }[] };

export type Turn = { by: readonly Actor[]; does: Bi; artifact: Artifact };

export type Step = { id: string; name: Bi; turns: Readonly<Record<Side, Turn>>; notice: Bi };

/** One line of a test report, scored by running the version against the cases. */
function score(version: AttemptId, cases: readonly Case[], name: Bi) {
  const bad = failing(VERSIONS[version].canBook, cases).length;
  const good = cases.length - bad;
  return { pass: bad === 0, name: { en: `${name.en}: ${good} of ${cases.length} pass`, ja: `${name.ja}：${cases.length}個中${good}個が合格` } };
}

const TESTS: Bi = { en: "Tests", ja: "テスト" };

const FIRST_TRY = "next.start > b.end ||\nnext.end < b.start";
const FIXED = "next.start >= b.end ||\nnext.end <= b.start";

export const STEPS: readonly Step[] = [
  {
    id: "ask",
    name: { en: "Ask", ja: "依頼する" },
    turns: {
      traditional: {
        by: ["person"],
        does: { en: "A product manager writes a short ticket and talks it over with a developer.", ja: "企画の担当者が短いチケットを書き、開発者と話し合います。" },
        artifact: {
          kind: "note",
          title: { en: "Ticket", ja: "チケット" },
          lines: [
            { en: "Stop double bookings.", ja: "二重予約をなくしてほしい。" },
            { en: "Yesterday two teams both had room A at 10:00.", ja: "昨日、10時の会議室Aに2つのチームが入ってしまった。" },
          ],
        },
      },
      factory: {
        by: ["person"],
        does: { en: "An engineer writes a work order with examples that a program can check.", ja: "エンジニアが、プログラムで確かめられる例をつけて作業指示書を書きます。" },
        artifact: {
          kind: "note",
          title: { en: "Work order, spec.md", ja: "作業指示書 spec.md" },
          lines: [
            { en: "A room holds one meeting at a time.", ja: "1つの部屋で同時に開ける会議は1つだけ。" },
            { en: "10:00 to 11:00, then 10:30 to 11:30: refuse.", ja: "10:00〜11:00のあとに10:30〜11:30：断る。" },
            { en: "10:00 to 11:00, then 11:00 to 12:00: accept.", ja: "10:00〜11:00のあとに11:00〜12:00：受けつける。" },
          ],
        },
      },
    },
    notice: {
      en: "The ticket does not say whether one meeting may start at the moment another ends. The work order answers that before any code exists.",
      ja: "前の会議が終わる時刻に次の会議を始めてよいかどうかは、チケットには書かれていません。一方、作業指示書では、コードを書く前にその点を決めています。",
    },
  },
  {
    id: "prepare",
    name: { en: "Prepare", ja: "準備する" },
    turns: {
      traditional: {
        by: ["person"],
        does: { en: "The developer plans the change and writes tests for it.", ja: "開発者が変更の計画を立て、テストを書きます。" },
        artifact: {
          kind: "note",
          title: { en: `${VISIBLE.length} tests`, ja: `テスト${VISIBLE.length}個` },
          lines: [
            { en: "An empty room can be booked.", ja: "空いている部屋は予約できる。" },
            { en: "The same time twice is refused.", ja: "まったく同じ時間の予約は断る。" },
            { en: "A partial overlap is refused.", ja: "一部が重なる予約は断る。" },
          ],
        },
      },
      factory: {
        by: ["person"],
        does: { en: "The engineer writes tests that the agent can run, and scenarios that it will never see.", ja: "エージェントも動かせるテストと、エージェントには見せないシナリオを、エンジニアが書きます。" },
        artifact: {
          kind: "note",
          title: { en: "Two sets of checks", ja: "2種類のチェック" },
          lines: [
            { en: `${VISIBLE.length} tests the agent can run. They are the same as on the other side.`, ja: `エージェントが動かせるテストが${VISIBLE.length}個。従来の開発と同じもの。` },
            { en: `${HOLDOUT.length} hidden scenarios, written from the work order.`, ja: `作業指示書から作った隠しシナリオが${HOLDOUT.length}個。` },
          ],
        },
      },
    },
    notice: {
      en: "In the factory, people do more of their work here, before the code. The checks will do the judging later.",
      ja: "ファクトリーでは、人の仕事の多くが、コードを書く前のこの段階に集まります。あとの判定はチェックが行うからです。",
    },
  },
  {
    id: "write",
    name: { en: "Write", ja: "書く" },
    turns: {
      traditional: {
        by: ["person"],
        does: { en: "The developer writes the rule, perhaps with AI suggestions.", ja: "開発者がルールのコードを書きます。AIの提案を使うこともあります。" },
        artifact: {
          kind: "code",
          title: { en: "The rule, first try", ja: "ルールのコード（1回目）" },
          code: FIRST_TRY,
          note: { en: "Two bookings are fine if one starts after the other ends.", ja: "片方が終わったあとにもう片方が始まるなら、両方受けつける。" },
        },
      },
      factory: {
        by: ["agent"],
        does: { en: "The agent writes the rule in a sandbox and runs the tests that it can see.", ja: "エージェントが隔離された環境（サンドボックス）でルールのコードを書き、見えるテストを動かします。" },
        artifact: {
          kind: "code",
          title: { en: "The rule, first try", ja: "ルールのコード（1回目）" },
          code: FIRST_TRY,
          note: { en: "The agent wrote the same thing.", ja: "エージェントも同じコードを書いた。" },
        },
      },
    },
    notice: {
      en: "Both have the same mistake. With > a meeting at 11:00 is refused if another one ends at 11:00. It should be >=.",
      ja: "どちらにも同じ間違いがあります。> だと、11時に終わる会議があるときに、11時から始まる会議を断ってしまうのです。正しくは >= です。",
    },
  },
  {
    id: "test",
    name: { en: "Test", ja: "テストする" },
    turns: {
      traditional: {
        by: ["check"],
        does: { en: "A server runs the tests on the developer's change.", ja: "サーバーが、開発者の変更に対してテストを動かします。" },
        artifact: { kind: "report", title: { en: "Test report", ja: "テストの結果" }, rows: [score("off-by-one", VISIBLE, TESTS)] },
      },
      factory: {
        by: ["check", "agent"],
        does: {
          en: "The checks run the tests, then the hidden scenarios. A failure goes back to the agent, and it tries again.",
          ja: "チェックが、まずテストを、次に隠しシナリオを動かします。不合格になった変更はエージェントに戻り、エージェントがやり直します。",
        },
        artifact: {
          kind: "report",
          title: { en: "Report on two tries", ja: "2回分の結果" },
          rows: [
            score("off-by-one", VISIBLE, { en: "Try 1, tests", ja: "1回目、テスト" }),
            score("off-by-one", HOLDOUT, { en: "Try 1, hidden", ja: "1回目、隠しシナリオ" }),
            score("correct", VISIBLE, { en: "Try 2, tests", ja: "2回目、テスト" }),
            score("correct", HOLDOUT, { en: "Try 2, hidden", ja: "2回目、隠しシナリオ" }),
          ],
        },
      },
    },
    notice: {
      en: "The three tests miss the mistake on both sides. In the factory, a hidden scenario catches it and no person has to look.",
      ja: "3つのテストは、どちらの側でも間違いを見逃しました。しかし、ファクトリーでは隠しシナリオで見つかったので、人が見る必要はありませんでした。",
    },
  },
  {
    id: "decide",
    name: { en: "Decide", ja: "決める" },
    turns: {
      traditional: {
        by: ["person"],
        does: { en: "A teammate reads the code and asks a question. The developer fixes the rule, and the teammate approves it.", ja: "仲間がコードを読んで質問し、開発者がルールを直します。そのあと、仲間が承認します。" },
        artifact: {
          kind: "code",
          title: { en: "The rule after review", ja: "レビュー後のコード" },
          code: FIXED,
          note: { en: "\"What if the next meeting starts at 11:00, just as this one ends?\"", ja: "「この会議が終わる11時ちょうどに、次の会議が始まる場合は？」" },
        },
      },
      factory: {
        by: ["check"],
        does: {
          en: "The change is low risk and every check passed, so it merges. A risky change would go to a person.",
          ja: "リスクが低く、チェックもすべて合格なので、そのままマージします。リスクの高い変更であれば、人に渡します。",
        },
        artifact: {
          kind: "report",
          title: { en: "Merge record", ja: "マージの記録" },
          rows: [
            { pass: true, name: { en: "Risk: low", ja: "リスク：低い" } },
            score("correct", VISIBLE, TESTS),
            score("correct", HOLDOUT, { en: "Hidden scenarios", ja: "隠しシナリオ" }),
          ],
        },
      },
    },
    notice: {
      en: "On the traditional side, a careful reader catches the mistake. That works when the reader has time and thinks of the case. Some factories, such as Stripe's, also have a person review every change.",
      ja: "従来の開発では、注意深い読み手が間違いを見つけました。ただし、読む時間があり、その場合を思いつけばの話です。なお、Stripeのように、すべての変更を人がレビューするファクトリーもあります。",
    },
  },
  {
    id: "watch",
    name: { en: "Watch", ja: "見守る" },
    turns: {
      traditional: {
        by: ["person"],
        does: { en: "A customer reports a problem. A developer reads the report and writes a new ticket.", ja: "利用者から問題の報告が届くと、開発者がそれを読み、新しいチケットを書きます。" },
        artifact: {
          kind: "note",
          title: { en: "Next ticket", ja: "次のチケット" },
          lines: [{ en: "A meeting from 23:30 to 0:30 is refused.", ja: "23:30〜0:30の会議を予約できない。" }],
        },
      },
      factory: {
        by: ["check", "person"],
        does: { en: "Monitoring turns the report into a draft work order. A person completes it and adds a scenario.", ja: "監視の仕組みが、報告をもとに作業指示書の下書きを作ります。それを人が仕上げ、シナリオを1つ加えます。" },
        artifact: {
          kind: "note",
          title: { en: "Next work order", ja: "次の作業指示書" },
          lines: [
            { en: "A meeting from 23:30 to 0:30 is refused.", ja: "23:30〜0:30の会議を予約できない。" },
            { en: "New hidden scenario: accept a meeting that passes midnight.", ja: "新しい隠しシナリオ：日付をまたぐ会議を受けつける。" },
          ],
        },
      },
    },
    notice: {
      en: "Neither side thought of midnight, so both let this problem through. A new scenario checks every later change for it. A careful traditional team adds a test here too.",
      ja: "日付をまたぐ会議は、どちらも思いつかず、見逃しました。しかし、シナリオを加えれば、これからはどの変更でもこの点を確かめられます。従来の開発でも、注意深いチームならここでテストを加えます。",
    },
  },
];

/** The steps, counted from 1, in which a person works. */
export const personSteps = (side: Side): readonly number[] => STEPS.flatMap((s, i) => (s.turns[side].by.includes("person") ? [i + 1] : []));
