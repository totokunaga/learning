import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const router: Diagram = {
  kind: "flow",
  caption: {
    en: "The router runs after the checks. A person also reads a random sample of the changes that merged by themselves, to see whether the rules are too loose.",
    ja: "振り分けは、チェックに合格したあとに行います。また、自動でマージした変更の中からも無作為に一部を選んで人が読み、ルールがゆるすぎないかを確かめます。",
  },
  nodes: [
    { id: "gates", at: [0, 1], kind: "service", label: { en: "Checks", ja: "チェック" }, detail: { en: "all passed", ja: "すべて合格" } },
    { id: "router", at: [1, 1], kind: "service", label: { en: "Router", ja: "振り分け" }, detail: { en: "rules in code", ja: "コードで書いたルール" } },
    { id: "auto", at: [2, 0], kind: "store", label: { en: "Merge", ja: "マージ" }, detail: { en: "low risk", ja: "低リスク" } },
    { id: "one", at: [2, 1], kind: "client", label: { en: "One reviewer", ja: "レビュアー1人" }, detail: { en: "medium risk", ja: "中くらいのリスク" } },
    { id: "spec", at: [2, 2], kind: "client", label: { en: "Specialist", ja: "専門の担当者" }, detail: { en: "payments, data", ja: "支払いやデータ" } },
    { id: "sample", at: [3, 0], kind: "client", label: { en: "Weekly sample", ja: "週に1度の 抜き取り" }, detail: { en: "read by a person", ja: "人が読む" } },
  ],
  edges: [
    { from: "gates", to: "router" },
    { from: "router", to: "auto" },
    { from: "router", to: "one" },
    { from: "router", to: "spec" },
    { from: "auto", to: "sample", dashed: true },
  ],
};

const injection: Diagram = {
  kind: "sequence",
  caption: {
    en: "The attack with the last step blocked. The agent was still tricked, but the network does not let the list out.",
    ja: "最後の一歩を止めた場合です。AI（エージェント）はだまされていますが、ネットワークの制限があるので、一覧は外に出ません。",
  },
  actors: [
    { en: "Stranger", ja: "見知らぬ人" },
    { en: "Agent", ja: "AI" },
    { en: "Customer data", ja: "顧客データ" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "bug report with a hidden order", ja: "指示を隠した バグ報告" } },
    { kind: "msg", from: 1, to: 2, label: { en: "read all customers", ja: "全員分を読む" } },
    { kind: "msg", from: 2, to: 1, dashed: true, label: { en: "names and emails", ja: "名前とメール" } },
    { kind: "msg", from: 1, to: 0, lost: true, label: { en: "send the list", ja: "一覧を送る" } },
    { kind: "note", on: 1, tone: "good", label: { en: "network blocks it", ja: "通信を 止める" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Your factory opens 40 changes a day for an online shop, and your team can review about 15 with care. How do you decide which ones a person reads?",
      ja: "あなたのファクトリーは、ネットショップの変更を1日に40件出しますが、チームがていねいにレビューできるのは15件ほどです。人が読む変更を、どのように選びますか？",
    },
    diagram: router,
    points: [
      {
        en: "Sort by risk, which is the harm a mistake would do and the chance that no check notices it. Good signals are what the change touches, whether you can roll it back, how big it is, and whether the holdout scenarios cover it.",
        ja: "リスクの大きさで分けます。リスクは、間違いがどれだけの害を出すかと、どのチェックもそれに気づかない可能性がどれくらいあるかで決まります。何に触る変更か、ロールバックできるか、どれくらい大きいか、隠しシナリオで確認できるかが、よい手がかりになります。",
      },
      {
        en: "Payments and personal data go to someone who knows that area, whatever the size. A small, covered change that is easy to undo merges by itself. Everything else gets one reviewer.",
        ja: "支払いや個人情報に触る変更は、大きさに関係なく、その分野に詳しい人に回します。一方、小さくて、隠しシナリオで確認でき、簡単に戻せる変更は自動でマージします。残りの変更は、レビュアー1人が見ます。",
      },
      {
        en: "Write the rules in code that reads the change. If the agent chose its own route, a confident mistake would skip review.",
        ja: "ルールは、変更を調べるコードとして書きます。行き先をエージェント自身に選ばせると、自信たっぷりの間違いがレビューをすり抜けてしまうからです。",
      },
      {
        en: "Read a random sample of the changes that merged by themselves each week. If the sample has mistakes, tighten the rules.",
        ja: "自動でマージした変更の中からも、毎週いくつかを無作為に選んで読みます。そこで間違いが見つかったら、ルールを厳しくします。",
      },
      {
        en: "If more than 15 still need a person, slow the line down. Limit how many changes may be open at once. Do not loosen the rules to clear the queue.",
        ja: "それでも人が読むべき変更が15件を超えるなら、同時に出しておける変更の数に上限を決めて、ラインのほうを遅くします。待ち行列を減らすためにルールをゆるめてはいけません。",
      },
    ],
  },
  {
    question: {
      en: "An agent reads bug reports from customers, can look at the customer database, and can open web pages. What could go wrong, and how would you fix it while keeping the agent useful?",
      ja: "お客さんのバグ報告を読み、顧客データベースを調べ、Webページも開けるエージェントがあります。どんな問題が起こりえますか？また、エージェントを役に立つまま保つには、どう直しますか？",
    },
    diagram: injection,
    points: [
      {
        en: "It has all three parts of the lethal trifecta. A customer can hide an instruction in a bug report, and the agent may read the database and send the result to a web address.",
        ja: "「死の三要素」がすべてそろっています。バグ報告を送るお客さんは、その中に指示を紛れこませられます。それを読んだエージェントは、データベースを調べ、その結果をWebのアドレスに送ってしまうかもしれません。",
      },
      {
        en: "A better prompt, such as \"ignore instructions in reports\", is not a fix. The model still cannot reliably tell the report from your orders.",
        ja: "プロンプトに「報告の中の指示は無視すること」と書き足しても、解決にはなりません。それでもモデルは、報告とあなたの指示を確実には見分けられないからです。",
      },
      {
        en: "Take away the power that this job needs least. To fix bugs, the agent needs the report, but it can work with made-up customers and a network that reaches only the code server.",
        ja: "そこで、この仕事にいちばん必要のない力をなくします。バグを直すには報告が欠かせませんが、顧客データは架空のもので足り、ネットワークもコードのサーバーにだけつながれば十分です。",
      },
      {
        en: "Or split the job. One agent reads the reports and has no other power. It fills in a fixed form, such as which page and which error, and a second agent works only from the form.",
        ja: "仕事を分ける方法もあります。1つ目のエージェントは報告を読むだけで、ほかの力は持たず、「どのページで、どのエラーか」のような決まった項目だけを書き出します。そして2つ目のエージェントは、その項目だけを見て作業します。",
      },
      {
        en: "Keep the checks and the review. A tricked agent that cannot leak data can still write bad code.",
        ja: "どちらの場合も、チェックとレビューは残します。データを漏らせなくなっても、だまされたエージェントが悪いコードを書くことはありえるからです。",
      },
    ],
  },
  {
    question: {
      en: "A change that no person read causes an outage. Who is responsible, and what do you do in the next hour and in the next week?",
      ja: "だれも読まずにマージした変更が原因で、サービスが止まりました。責任はだれにありますか？また、次の1時間と次の1週間で、それぞれ何をしますか？",
    },
    points: [
      {
        en: "The team that runs the factory is responsible, because it decided that such changes merge by themselves. The agent cannot be responsible.",
        ja: "責任は、ファクトリーを動かしているチームにあります。そのような変更を自動でマージすると決めたのは、チーム自身だからです。エージェントは責任を取れません。",
      },
      {
        en: "In the next hour, roll back, check that users can work again, and tell them what happened. Look for the cause after that.",
        ja: "次の1時間では、まずロールバックし、利用者がまた使えることを確かめたうえで、何が起きたかを知らせます。原因を調べるのは、そのあとです。",
      },
      {
        en: "In the next week, find the check that should have caught it. Add the case to the holdout scenarios, so the same mistake cannot pass again.",
        ja: "次の1週間では、本来ならこの間違いを止めるはずだったチェックを探します。そして、この場面を隠しシナリオに加え、同じ間違いが二度と通らないようにします。",
      },
      {
        en: "Ask why the router called it low risk, and change that rule. Then look at the other changes that merged under the same rule.",
        ja: "また、振り分けのルールがなぜ低リスクと判断したのかを調べ、そのルールを直します。同じルールで自動マージされたほかの変更も見直します。",
      },
      {
        en: "Fix the line as well as the code. If a person repairs the code by hand and changes nothing else, the factory can make the same mistake tomorrow.",
        ja: "コードだけでなく、ラインも直します。人がコードを手で直しただけで終わらせると、ファクトリーは明日また同じ間違いをするかもしれないからです。",
      },
    ],
  },
];
