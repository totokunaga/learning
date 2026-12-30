import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const holdout: Diagram = {
  kind: "flow",
  caption: {
    en: "The agent sees the visible tests and their messages. The holdout runs after them, and only the word \"failed\" goes back.",
    ja: "エージェントが見られるのは、見えるテストとそのメッセージだけです。隠しシナリオはそのあとに動かし、落ちても「不合格」とだけ返します。",
  },
  nodes: [
    { id: "agent", at: [0, 0], kind: "service", label: { en: "Agent", ja: "AI" }, detail: { en: "writes the code", ja: "コードを書く" } },
    { id: "tests", at: [1, 0], kind: "store", label: { en: "Visible tests", ja: "見えるテスト" }, detail: { en: "full messages", ja: "詳しいメッセージ" } },
    { id: "holdout", at: [2, 0], kind: "store", label: { en: "Holdout", ja: "隠しシナリオ" }, detail: { en: "kept elsewhere", ja: "別の場所に置く" } },
    { id: "person", at: [2, 1], kind: "client", label: { en: "Person", ja: "人" }, detail: { en: "adds new cases", ja: "場面を追加" } },
    { id: "merge", at: [3, 0], kind: "service", label: { en: "Merge", ja: "マージ" } },
  ],
  edges: [
    { from: "agent", to: "tests", both: true },
    { from: "tests", to: "holdout", label: { en: "pass", ja: "合格" } },
    { from: "holdout", to: "merge", label: { en: "pass", ja: "合格" } },
    { from: "person", to: "holdout", dashed: true },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "An agent's change passed every test, and the next day users report that the feature does not work. How do you find out whether the agent gamed the tests, and how do you stop it from happening again?",
      ja: "エージェントの変更はすべてのテストに合格しましたが、翌日、機能が動かないと利用者から報告がありました。エージェントがテストをごまかしたのかどうかを、どう調べますか？また、再発をどう防ぎますか？",
    },
    diagram: holdout,
    points: [
      {
        en: "Turn the users' report into a failing case first. Then read the code beside the tests. Values copied from the tests, or a function that always returns the same answer, are signs of gaming.",
        ja: "まず、利用者の報告をもとに、今のコードでは失敗するテストケースを作ります。次に、コードとテストを並べて読みます。テストの値がそのまま書かれていたり、いつも同じ答えを返す関数があったりしたら、ごまかしの兆候です。",
      },
      {
        en: "It may be an honest gap. If the tests never covered this situation, a careful agent would fail in the same way. The fix for the tests is the same.",
        ja: "ただし、ごまかしではなく、単なるテストの抜けかもしれません。この場面のテストがなければ、まじめなエージェントでも同じ失敗をするからです。どちらの場合も、テストの直し方は同じです。",
      },
      {
        en: "Keep scenarios outside the folder the agent can read, and send back only that they failed. Write them from the spec, not from the code.",
        ja: "隠しシナリオは、エージェントが読めない場所に置き、不合格だったことだけを返します。また、シナリオはコードではなく仕様をもとに作ります。",
      },
      {
        en: "Block changes to the tests themselves, or send them to a reviewer. Deleting a failing test is the easiest way to pass.",
        ja: "テストそのものの変更は、禁止するか、レビュアーに回します。落ちるテストを消すのが、合格するいちばん簡単な方法だからです。",
      },
      {
        en: "Look at other changes the agent made in the same way, because the same trick may be there.",
        ja: "エージェントが同じやり方で作ったほかの変更にも、同じごまかしが入っているかもしれません。そうした変更も見直します。",
      },
    ],
  },
  {
    question: {
      en: "Your factory's token bill tripled this month, and the number of merged changes stayed the same. How do you find the reason, and what do you change?",
      ja: "今月、ファクトリーのトークンの料金が3倍になりましたが、マージされた変更の数は変わっていません。原因をどう探し、何を変えますか？",
    },
    points: [
      {
        en: "Split the bill by order and by attempt. A few orders with dozens of attempts look very different from a small rise on every order.",
        ja: "まず、料金を作業ごと、試行ごとに分けます。何十回もやり直した作業がいくつかある場合と、すべての作業で少しずつ増えた場合とでは、見え方がまったく違うからです。",
      },
      {
        en: "If a few orders are stuck, read their failure messages. The same message every time points to a wrong spec, a broken check, or a task the agent cannot do.",
        ja: "一部の作業だけが行きづまっているなら、失敗のメッセージを読みます。毎回同じメッセージなら、仕様の間違い、チェックの故障、エージェントにはできない作業のどれかが疑われます。",
      },
      {
        en: "If every order costs more, look for what changed, such as longer context files, a different model, or several agents working on what one did before.",
        ja: "すべての作業で料金が上がっているなら、何が変わったかを探します。コンテキストのファイルが長くなった、モデルを変えた、1つのエージェントがしていた仕事を複数に分けた、などです。",
      },
      {
        en: "Set a limit on attempts and on money for each order, and hand the order to a person when it is reached. Two or three attempts is a good start. Stripe stops after two rounds of CI, and deepsense.ai advises three rounds of review.",
        ja: "そして、作業ごとに試行の回数と金額の上限を決め、達したら人に引き継ぎます。はじめは2回か3回がよいでしょう。StripeはCIを2回までとし、deepsense.aiはレビューを3回までにするよう勧めています。",
      },
      {
        en: "Track the cost of each merged change from now on. The total bill alone cannot tell you whether you got more for it.",
        ja: "今後は、マージされた変更1件あたりの料金を記録し続けます。料金の合計だけを見ても、その分の成果が増えたかどうかはわからないからです。",
      },
    ],
  },
  {
    question: {
      en: "Your team stopped reading the factory's code four months ago. New features now take longer and break old ones. What do you check, and what do you do?",
      ja: "あなたのチームは、4か月前にファクトリーのコードを読むのをやめました。今では、新機能を作るのに前より時間がかかり、それを足すと古い機能が壊れます。何を調べ、何をしますか？",
    },
    points: [
      {
        en: "Read the parts that changed most often. Look for the same rule written in several places, code that nothing uses, and files that every change has to touch.",
        ja: "まず、変更された回数がいちばん多い部分を読みます。同じルールがあちこちに書かれていないか、使われていないコードがないか、どの変更でも触ることになるファイルがないかを見ます。",
      },
      {
        en: "Measure it, so you can tell whether it improves. Time from order to merge, attempts per order, and changes that had to be reverted are good numbers.",
        ja: "次に、良くなっているかどうかがわかるように、数字を測ります。依頼からマージまでの時間、1件あたりの試行の回数、取り消すことになった変更の数が役に立ちます。",
      },
      {
        en: "Stop adding features to the worst part until it is cleaned. A person decides the new structure, and agents can do much of the moving.",
        ja: "いちばん状態の悪い部分には、整理が終わるまで新機能を足さないようにします。新しい構造は人が決めますが、移す作業の多くはエージェントに任せられます。",
      },
      {
        en: "Then keep it clean. Add linter rules for the structure, run a cleaning order every week, and have a person read a sample of merged changes.",
        ja: "整理が終わったら、きれいな状態を保ちます。構造のルールをリンターに加え、掃除の作業を毎週動かし、マージした変更の一部を人が読みます。",
      },
    ],
  },
  {
    question: {
      en: "The last 60 changes from your factory were all fine. A manager wants to turn off human review for every kind of change. What do you say?",
      ja: "ファクトリーが出した直近60件の変更は、すべて問題ありませんでした。それを見たマネージャーは、どの種類の変更でも人のレビューをやめたいと言っています。どう答えますか？",
    },
    points: [
      {
        en: "60 good changes are some evidence, but not much. If 1 change in 20 were bad, you would still see 60 good ones in a row about 5% of the time.",
        ja: "60件の成功は証拠にはなりますが、それほど強いものではありません。20件に1件が悪いとしても、60件続けて良い変更になることが、約5%の確率で起こるからです。",
      },
      {
        en: "Ask what the 60 were. If they were all small layout changes, they say nothing about payments or the database.",
        ja: "そこで、その60件の中身を聞きます。どれも見た目の小さな変更だったなら、支払いやデータベースについては何もわかりません。",
      },
      {
        en: "Ask how anyone knows they were fine. A mistake that no user has reported yet looks the same as no mistake.",
        ja: "「問題なかった」とどうしてわかるのかも聞きます。利用者からまだ報告されていない間違いは、間違いがないのと同じに見えるからです。",
      },
      {
        en: "Offer a smaller step. Stop reviewing one low-risk kind of change, read a random sample of it, and agree now on the number that would bring the review back.",
        ja: "そのうえで、もっと小さな一歩を提案します。低リスクの変更を1種類だけレビューなしにし、その中から無作為に選んだ一部を読みます。どの数字になったらレビューを戻すかも、今のうちに決めておきます。",
      },
    ],
  },
];
