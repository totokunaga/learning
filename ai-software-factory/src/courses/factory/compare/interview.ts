import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const queue: Diagram = {
  kind: "flow",
  caption: {
    en: "Agents add changes faster than people can read them, so the queue grows. Checks that settle low-risk changes open a second path around it.",
    ja: "エージェントは、人が読むより速く変更を加えるので、待ち行列が伸びていきます。そこで、低リスクの変更をチェックが決めるようにすると、行列を通らない道ができます。",
  },
  nodes: [
    { id: "agents", at: [0, 0], kind: "service", label: { en: "Agents", ja: "エージェント" }, detail: { en: "write faster now", ja: "速く書けるようになった" } },
    { id: "checks", at: [1, 0], kind: "store", label: { en: "Checks", ja: "自動チェック" }, detail: { en: "sort by risk", ja: "リスクで分ける" } },
    { id: "queue", at: [2, 0], kind: "queue", label: { en: "Review queue", ja: "レビューの待ち行列" }, detail: { en: "grows every day", ja: "毎日伸びる" } },
    { id: "merged", at: [3, 0], kind: "store", label: { en: "Merged", ja: "マージ" } },
    { id: "auto", at: [2, 1], kind: "service", label: { en: "Automatic merge", ja: "自動でマージ" }, detail: { en: "low risk only", ja: "低リスクだけ" } },
  ],
  edges: [
    { from: "agents", to: "checks" },
    { from: "checks", to: "queue", label: { en: "high risk", ja: "高リスク" } },
    { from: "queue", to: "merged", label: { en: "a person reads", ja: "人が読む" } },
    { from: "checks", to: "auto", dashed: true },
    { from: "auto", to: "merged", dashed: true },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Since your team adopted coding agents, it opens twice as many pull requests. Features still reach customers at the old speed. What is probably happening? How would you confirm it, and what would you change?",
      ja: "コーディングエージェントを使い始めてから、チームが出すプルリクエストは2倍になりました。ところが、機能が利用者に届く速さは前と同じです。何が起きていると思いますか？それをどう確かめ、何を変えますか？",
    },
    diagram: queue,
    points: [
      {
        en: "Review is probably the bottleneck. Changes arrive faster than people can read them, so they wait. The whole line moves at the speed of its slowest step.",
        ja: "おそらく、レビューがボトルネックになっています。人が読むより速く変更が届くので、変更が待たされているのです。ライン全体の速さは、いちばん遅い工程の速さで決まります。",
      },
      {
        en: "Measure before you change anything. Count the open pull requests each day, and split the time to merge into waiting for a reviewer and being reviewed. If the first part is growing, review is the slow step. If not, look at testing or release.",
        ja: "ただし、何かを変える前に測ります。開いたままのプルリクエストを毎日数え、さらに、マージまでの時間を「レビューを待つ時間」と「レビュー中の時間」に分けます。待つ時間が延びていれば、詰まっているのはレビューです。そうでなければ、テストや公開の工程を調べます。",
      },
      {
        en: "Then take work off the reviewers. Turn their repeated comments into automatic checks, let low-risk changes merge when the checks pass, and keep each change small.",
        ja: "次に、レビュアーの負担を減らします。何度も出てくる指摘を自動チェックに変え、低リスクの変更はチェックに通ればマージできるようにし、1つ1つの変更を小さく保ちます。",
      },
      {
        en: "Until that works, limit how many changes agents may have open. More unread changes add waiting time, not features. Do not tell people to review faster, because they will miss more.",
        ja: "それがうまくいくまでは、エージェントが同時に出せる変更の数に上限を設けます。読まれていない変更が増えても、待ち時間が延びるだけで、機能は増えないからです。また、「もっと速くレビューして」と頼むのは避けます。急がせると、見逃しが増えてしまいます。",
      },
      {
        en: "A Harvard study of 655 firms found this pattern. After firms adopted agents, merged pull requests rose 26.0%, and the time from review submission to merge rose 56.1%.",
        ja: "655社を調べたハーバード大学の研究でも、同じ傾向が見られました。エージェントの導入後、マージされたプルリクエストは26.0%増えましたが、レビューを頼んでからマージまでの時間も56.1%延びたのです。",
      },
    ],
  },
  {
    question: {
      en: "You have three jobs. Remove an old setting from 100 files. Redesign the login screen. Fix a bug that rounds payments wrongly. Which would you give to a factory, and which would you do the traditional way?",
      ja: "仕事が3つあります。100個のファイルから古い設定を消すこと、ログイン画面のデザインを新しくすること、そして支払いの端数処理のバグを直すことです。どれをファクトリーに任せ、どれを従来のやり方で進めますか？",
    },
    points: [
      {
        en: "Use the same three questions for each job. Can I write down what \"done\" means? Can a program judge the result? How bad is a mistake, and can we undo it?",
        ja: "どの仕事にも、同じ3つの質問をします。何ができたら完成かを、書けるでしょうか？結果をプログラムで判定できるでしょうか？そして、間違えるとどれだけ困り、元に戻せるでしょうか？",
      },
      {
        en: "Removing the setting suits a factory. \"Done\" is clear, a search and the existing tests can judge it, and it is easy to undo. In the .NET project, the team merged 84.7% of an agent's cleanup work.",
        ja: "設定の削除はファクトリー向きです。完成の条件がはっきりしていて、検索と既存のテストで判定でき、簡単に戻せるからです。実際、.NETのプロジェクトでは、エージェントが行ったコードの整理のうち84.7%がマージされました。",
      },
      {
        en: "The login screen suits the traditional way at first. Whether it is pleasant and clear is for people to judge, and people learn what they want by looking at drafts. Agents can still produce the drafts.",
        ja: "一方、ログイン画面は、まず従来のやり方が向いています。見やすく使いやすいかどうかは人が判断することですし、何がほしいのかも、試作品を見ながらわかっていくものだからです。ただし、試作品を作るのはエージェントでもかまいません。",
      },
      {
        en: "The payment bug is in between. A program can check the rounding well, so an agent can write the fix against many examples. But a mistake costs real money, so a person reads the change before it merges.",
        ja: "支払いのバグは、その中間です。端数処理はプログラムでよく確かめられるので、たくさんの例を用意すれば、修正はエージェントに任せられます。しかし、間違えると実際にお金を失うので、マージの前に人が変更を読みます。",
      },
    ],
  },
  {
    question: {
      en: "In both ways of working, the first version of the booking rule had the same mistake. Explain how each way caught it, and what each way depends on to catch the next one.",
      ja: "どちらのやり方でも、予約のルールの最初の版には同じ間違いがありました。それぞれのやり方では、その間違いをどうやって見つけたのでしょうか？また、次の間違いを見つけられるかどうかは、それぞれ何にかかっているでしょうか？",
    },
    points: [
      {
        en: "The tests passed on both sides, because none of the three covered back-to-back meetings. Passing tests only show that the tested cases work.",
        ja: "テストは、どちらの側でも合格しました。3つとも、連続した予約を調べていなかったからです。つまり、テストに通ってわかるのは、調べた場合が正しく動くことだけです。",
      },
      {
        en: "In the traditional way a reviewer thought of the case and asked. That depends on a person with enough time, attention, and knowledge of meeting rooms. A good reviewer can also notice problems that nobody listed.",
        ja: "従来のやり方では、レビュアーがその場合を思いついて質問しました。そのため、次も見つけられるかどうかは、時間と注意力があり、会議室の使われ方を知っている人がいるかどうかにかかっています。その代わり、良いレビュアーなら、だれも挙げていなかった問題にも気づけます。",
      },
      {
        en: "In the factory a hidden scenario caught it. That depends on someone having written the example in the work order first. It works at any hour and for any number of changes, but it only finds what somebody wrote down.",
        ja: "一方、ファクトリーでは、隠しシナリオで見つかりました。こちらは、だれかが先に作業指示書へ例を書いているかどうかにかかっています。隠しシナリオは、何時でも、変更がいくつあっても働きますが、見つけられるのは、だれかが書いておいたことだけです。",
      },
      {
        en: "The midnight meeting shows the limit. Nobody had thought of it on either side. Both teams should add a check for it now, so that they never depend on memory for it again.",
        ja: "日付をまたぐ会議の例から、その限界がわかります。これは、どちらの側でもだれも思いついていませんでした。ですから、両方のチームとも、いまチェックを1つ加えておくべきです。そうすれば、次からは人の記憶に頼らずにすみます。",
      },
    ],
  },
  {
    question: {
      en: "An executive reads that coding agents raise code output by 44% and wants to promise customers 44% more features next year. What do you tell them?",
      ja: "役員が「コーディングエージェントでコードの量が44%増える」という記事を読み、来年は44%多くの機能を届けると利用者に約束したいと言っています。あなたなら、何と伝えますか？",
    },
    points: [
      {
        en: "Lines of code are not features. In the same Harvard study, tasks finished rose only 13.7%, and that result was borderline significant. The true gain could be close to zero.",
        ja: "まず、コードの行数は機能の数ではないと伝えます。同じハーバード大学の研究では、完了した課題の増加は13.7%だけでした。しかも統計的にぎりぎり有意な値なので、本当の増加はゼロに近いかもしれません。",
      },
      {
        en: "Explain the gap. Writing is one step. Review, testing, and deciding what to build did not speed up by the same amount, and review got slower.",
        ja: "次に、差が出る理由を説明します。コードを書くことは、工程の1つにすぎません。レビュー、テスト、何を作るかの決定は同じようには速くならず、レビューはむしろ遅くなりました。",
      },
      {
        en: "Say how far the number can be trusted. It is an average over many firms, from a recent paper with no sign of peer review yet. Your own team could be above or below it.",
        ja: "また、その数字をどこまで信じられるかも伝えます。これは多くの会社の平均なので、自分のチームはそれより上かもしれませんし、下かもしれません。そのうえ、論文は出たばかりで、査読を受けた様子はまだありません。",
      },
      {
        en: "Offer a plan instead of a promise. Try it on one kind of work for a quarter, and count finished features and problems after release. Then decide what to promise.",
        ja: "最後に、約束の代わりに計画を出します。1種類の仕事で3か月試し、完成した機能と公開後の問題を数えます。何を約束するかは、そのあとで決めます。",
      },
    ],
  },
];
