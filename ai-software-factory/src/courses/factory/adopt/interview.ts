import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const pilot: Diagram = {
  kind: "flow",
  caption: {
    en: "A fair trial of a factory. Chance decides which tasks go where, both sides use the same checks and reviewers, and the same numbers are counted for both.",
    ja: "ファクトリーを公平に試す方法です。どの作業をどちらに回すかはくじで決め、チェックもレビュアーも同じにしたうえで、同じ数字を比べます。",
  },
  nodes: [
    { id: "tasks", at: [0, 0], kind: "queue", label: { en: "One kind of task", ja: "1種類の作業" }, detail: { en: "low risk", ja: "低リスク" } },
    { id: "factory", at: [1, 0], kind: "service", label: { en: "Factory", ja: "ファクトリー" }, detail: { en: "half of the tasks", ja: "作業の半分" } },
    { id: "people", at: [1, 1], kind: "client", label: { en: "People", ja: "人" }, detail: { en: "the other half", ja: "残りの半分" } },
    { id: "review", at: [2, 0], kind: "service", label: { en: "Same checks", ja: "同じチェック" }, detail: { en: "same reviewers", ja: "同じレビュアー" } },
    { id: "numbers", at: [3, 0], kind: "store", label: { en: "Compare", ja: "比べる" }, detail: { en: "4 numbers", ja: "4つの数字" } },
  ],
  edges: [
    { from: "tasks", to: "factory", label: { en: "by chance", ja: "くじ" } },
    { from: "tasks", to: "people" },
    { from: "factory", to: "review" },
    { from: "people", to: "review" },
    { from: "review", to: "numbers" },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Your manager read that Stripe merges more than 1,300 agent-written pull requests a week, and wants the same within a month. How do you answer?",
      ja: "Stripeでは、エージェントの書いたプルリクエストが週に1,300件以上マージされているそうです。それを知ったマネージャーが、1か月以内に同じことをしたいと言っています。どう答えますか？",
    },
    points: [
      {
        en: "Say what the number is. It is Stripe's own account of its own system. It counts merged changes, and not how much users gained or how large the changes were.",
        ja: "まず、その数字が何を表しているかを伝えます。これはStripeが自社の仕組みについて書いたもので、数えているのはマージされた変更の数です。利用者がどれだけ得をしたかや、変更がどれだけ大きかったかは数えていません。",
      },
      {
        en: "Say what stands behind it. People review every change. Each run has its own isolated machine. A run gets at most two rounds of CI before a person takes over.",
        ja: "次に、その数字を支えているものを伝えます。すべての変更を人がレビューし、作業ごとに切り離したマシンを使っています。また、CIは最大2回までで、そのあとは人が引き継ぎます。",
      },
      {
        en: "Compare it with your own team. If your tests are weak or nobody has time to review, more changes only make a longer queue.",
        ja: "自分たちのチームとも比べます。テストが弱かったり、レビューする時間のある人がいなかったりすれば、変更を増やしても待ち行列が長くなるだけです。",
      },
      {
        en: "Offer a plan with a date. In one month you can run one kind of low-risk task through a small line, with every change read, and report four numbers.",
        ja: "最後に、期限のある計画を出します。1か月あれば、低リスクの作業1種類を小さなラインに流し、変更をすべて読んで、4つの数字を報告できます。",
      },
    ],
  },
  {
    question: {
      en: "How would you set up a trial to find out whether a factory helps your team?",
      ja: "ファクトリーが自分のチームの役に立つかどうかを調べるために、どんな試し方をしますか？",
    },
    diagram: pilot,
    points: [
      {
        en: "Choose one kind of task that comes often, such as upgrading libraries, so that you get enough cases to compare.",
        ja: "まず、ライブラリの更新のように、よくある作業を1種類選びます。そうすれば、比べるのに十分な件数が集まります。",
      },
      {
        en: "Let chance decide which tasks go to the factory. If people choose, they may give it the easy ones, and it will look better than it is.",
        ja: "どの作業をファクトリーに回すかは、くじで決めます。人が選ぶと、簡単なものばかりを回して、実力より良く見えてしまうかもしれないからです。",
      },
      {
        en: "Measure merge rate, reverts, review wait, and cost of each merged change for both groups. Include the hours people spend writing specs and reading.",
        ja: "両方のグループで、マージ率、取り消し、レビュー待ちの時間、マージ1件あたりの費用を測ります。人が仕様を書く時間と、変更を読む時間も入れます。",
      },
      {
        en: "Write down before you start what result would make you stop, and what would make you go on.",
        ja: "どんな結果ならやめ、どんな結果なら続けるかは、始める前に書いておきます。",
      },
      {
        en: "Look again after a few months. Code that is getting harder to change does not show in the first weeks.",
        ja: "そして、数か月後にもう一度調べます。コードが変えにくくなっていく問題は、最初の数週間では見えないからです。",
      },
    ],
  },
  {
    question: {
      en: "One company writes that its factory works with no human review. Another writes that it tried this and had to rewrite its code. How do you decide what to believe?",
      ja: "ある会社は、人のレビューなしでファクトリーがうまくいっていると書いています。一方、別の会社は、同じことを試したものの、コードを書き直すことになったと書いています。何を信じるかを、どう決めますか？",
    },
    points: [
      {
        en: "Both can be true. Each is one team's account, and neither compares itself with a similar team that kept reviewing.",
        ja: "どちらも本当かもしれません。ただし、それぞれ1つのチームの話で、レビューを続けた似たチームとは比べていません。",
      },
      {
        en: "Ask what each one gains. If a company sells tools for reviewing agents, or for running them, its conclusion also helps its sales.",
        ja: "そこで、それぞれの会社が何を得るかを考えます。エージェントの作業を人が確認する道具や、エージェントを動かす道具を売っている会社なら、その結論は売り上げの助けにもなります。",
      },
      {
        en: "List the differences, such as the holdout scenarios, the money spent on tokens, the product, the length of the trial, and the models of that time.",
        ja: "次に、2社の違いを書き出します。隠しシナリオの有無、トークンに使ったお金、製品の種類、試した期間、当時のモデルなどです。",
      },
      {
        en: "Ask which facts would settle it, such as incidents each month, and the time a typical change takes after half a year.",
        ja: "どんな事実がわかれば決着するかも考えます。たとえば、毎月の障害の数や、半年後にふつうの変更にかかる時間です。",
      },
      {
        en: "Until then, choose what is cheap to undo. Keep review for risky code, and drop it for one low-risk kind of change, with samples.",
        ja: "それがわかるまでは、あとで戻しやすいほうを選びます。リスクの高いコードはレビューを続け、低リスクの変更を1種類だけ、抜き取りをしながらレビューなしにします。",
      },
    ],
  },
  {
    question: {
      en: "Your factory has run for three months. Which signs would make you give it less freedom, and which would make you give it more?",
      ja: "ファクトリーを動かして3か月たちました。どんな兆候があれば任せる範囲を狭め、どんな兆候があれば広げますか？",
    },
    points: [
      {
        en: "Give it less when reverts rise, when the review wait grows every week, when the same mistake returns after a fix, or when a sample of unread changes contains errors.",
        ja: "狭めるのは、取り消しが増えたとき、レビュー待ちが毎週延びるとき、直したはずの間違いがまた出たとき、読まずにマージした変更の抜き取りで間違いが見つかったときです。",
      },
      {
        en: "Give it more for one kind of work when people have merged many of those changes without editing them, reverts are as rare as for people, and the holdout covers what the changes do.",
        ja: "一方、広げるのは、ある種類の作業で、人が手直しせずにマージした変更がたくさんあり、取り消しが人の場合と同じくらい少なく、変更の内容を隠しシナリオで確認できているときです。",
      },
      {
        en: "Decide for each kind of work. Good results on cleanup do not carry over to payments.",
        ja: "この判断は、作業の種類ごとに行います。整理の作業でうまくいっても、支払いの変更でもうまくいくとは限らないからです。",
      },
      {
        en: "Make each step easy to take back. If the numbers fall, that kind of change goes back to a reviewer the same day.",
        ja: "また、いつでも戻せるようにしておきます。数字が悪くなったら、その種類の変更は、その日のうちにレビューありに戻します。",
      },
    ],
  },
];
