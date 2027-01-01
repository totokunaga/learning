import type { Bi } from "../../../i18n";

export type Question = "speed" | "quality" | "unread";

/** Which way a source points on a question. "yes" is always the answer that favors a factory. */
export type Direction = "yes" | "no" | "unclear";

export type Kind = "observational" | "trial" | "benchmark" | "survey" | "vendor" | "account";

/** `low` and `high` are the ends of the uncertainty interval, when the source gives one. */
export type Figure = { label: Bi; value: number; low?: number; high?: number };

/** "change" is a percentage up or down from before, and "share" is a part of 100%. */
export type Chart = { scale: "change" | "share"; title: Bi; rows: readonly Figure[] };

export type EvidenceId = "E1" | "E2" | "E3" | "E4" | "E5" | "E6" | "E7";

export type Evidence = {
  id: EvidenceId;
  who: Bi;
  kind: Kind;
  finding: Bi;
  cannot: Bi;
  chart: Chart | null;
  points: Partial<Readonly<Record<Question, { direction: Direction; short: Bi }>>>;
};

export const EVIDENCE: readonly Evidence[] = [
  {
    id: "E1",
    who: { en: "Harvard working paper, December 2026", ja: "ハーバード大学の研究者の論文、2026年12月" },
    kind: "observational",
    finding: {
      en: "The paper follows 720,542 workers at 655 firms. After a firm adopted agents, more code was written, but the number of finished tasks rose less. Reviews took much longer. \"Code review becomes the bottleneck.\"",
      ja: "655社で働く720,542人を追った論文です。エージェントの導入後、書かれるコードは増えましたが、完了したタスクの伸びは、それより小さくなりました。また、レビューにかかる時間は大きく延びています。論文は「コードレビューがボトルネックになる」と書いています。",
    },
    cannot: {
      en: "Firms chose when to adopt, so other changes at the same time may explain part of it. It has no sign of peer review yet, and the rise in issues resolved is borderline.",
      ja: "導入の時期は会社が自分で決めたので、結果の一部は、同じころに起きた別の変化によるものかもしれません。また、査読を受けた形跡はまだなく、「解決した課題」の増加も、偶然ではないと言えるかどうかの境目です。",
    },
    chart: {
      scale: "change",
      title: { en: "Change after adopting agents", ja: "エージェント導入後の変化" },
      rows: [
        { label: { en: "Lines of code", ja: "コードの行数" }, value: 44 },
        { label: { en: "Pull requests merged", ja: "マージされたプルリクエスト" }, value: 26 },
        { label: { en: "Issues resolved", ja: "解決した課題" }, value: 13.7 },
        { label: { en: "Time from review to merge", ja: "レビューからマージまでの時間" }, value: 56.1 },
      ],
    },
    points: { speed: { direction: "yes", short: { en: "More merged, but reviews take longer", ja: "マージは増えたが、レビューが遅くなった" } } },
  },
  {
    id: "E2",
    who: { en: "METR trials, 2025 and 2026", ja: "METRの実験、2025年と2026年" },
    kind: "trial",
    finding: {
      en: "In the first trial, tasks took 19% longer with AI. In the later one, they took 18% less time for developers who came back and 4% less for new ones.",
      ja: "最初の実験では、AIを使うと作業時間が19%長くなりました。ところが、あとの実験では、前回も参加した開発者で18%、新しい開発者で4%短くなりました。",
    },
    cannot: {
      en: "Both later results could also mean no change, because their ranges include zero. METR calls the signal unreliable, since many developers refused to work without AI. It tested single tasks and not a factory.",
      ja: "あとの2つの結果は、範囲にゼロを含むので、「変化なし」だったのかもしれません。AIなしでの作業を断る開発者が多かったため、METR自身も信頼できる結果ではないとしています。また、調べたのは個々の作業で、ファクトリーではありません。",
    },
    chart: {
      scale: "change",
      title: { en: "Change in time per task. The thin line is the likely range.", ja: "作業時間の変化。細い線は、ありえる範囲です。" },
      rows: [
        { label: { en: "Early 2025 trial", ja: "2025年はじめの実験" }, value: 19, low: 2, high: 39 },
        { label: { en: "Later, same developers", ja: "その後、前回と同じ開発者" }, value: -18, low: -38, high: 9 },
        { label: { en: "Later, new developers", ja: "その後、新しい開発者" }, value: -4, low: -15, high: 9 },
      ],
    },
    points: { speed: { direction: "unclear", short: { en: "Slower at first, then too uncertain to say", ja: "最初は遅くなり、その後は不確か" } } },
  },
  {
    id: "E3",
    who: { en: "METR review of test-passing changes, March 2026", ja: "METRによる見直し調査、2026年3月" },
    kind: "benchmark",
    finding: {
      en: "Maintainers reviewed 296 AI pull requests written for a public benchmark. Of those that passed its tests, they would not merge about half.",
      ja: "公開されているベンチマークのためにAIが書いたプルリクエスト296件を、プロジェクトの管理者たちがレビューしました。その結果、テストに合格したものでも、約半分は「マージしない」と判断されました。",
    },
    cannot: {
      en: "The models date from mid-2024 to late 2025. Each had one attempt and got no feedback, so a line with retries and more checks may do better.",
      ja: "使われたのは、2024年半ばから2025年後半のモデルです。試行は1回だけで、フィードバックもありませんでした。そのため、やり直しやほかのチェックがあるラインなら、もっと良くなるかもしれません。",
    },
    chart: {
      scale: "share",
      title: { en: "Pull requests that passed the tests", ja: "テストに合格したプルリクエスト" },
      rows: [{ label: { en: "Would be rejected (about)", ja: "マージされない（およそ）" }, value: 50 }],
    },
    points: {
      quality: { direction: "no", short: { en: "Half of the passing changes were not good enough", ja: "合格した変更の半分は不十分" } },
      unread: { direction: "no", short: { en: "People reject what the tests accept", ja: "テストが通したものを、人は通さない" } },
    },
  },
  {
    id: "E4",
    who: { en: "DORA survey, September 2025", ja: "DORAの調査、2025年9月" },
    kind: "survey",
    finding: {
      en: "Of nearly 5,000 people, 90% use AI at work. Where AI use is higher, teams deliver more, and what they deliver is less stable.",
      ja: "回答した5,000人近くのうち、90%が仕事でAIを使っていました。AIをよく使うところほど、届ける量は多いものの、届けたものは不安定な傾向があります。",
    },
    cannot: {
      en: "It reports what people say about their work. It cannot show that AI caused the difference, and it asks about AI in general, not factories.",
      ja: "わかるのは、本人が仕事についてどう答えたかだけで、AIが差の原因だとは言えません。また、聞いているのはAI全般のことで、ファクトリーのことではありません。",
    },
    chart: null,
    points: {
      speed: { direction: "yes", short: { en: "Goes with more delivered work", ja: "届ける量が多い傾向" } },
      quality: { direction: "no", short: { en: "Goes with less stable releases", ja: "リリースが不安定な傾向" } },
    },
  },
  {
    id: "E5",
    who: { en: "Faros AI report, 2026", ja: "Faros AIの報告、2026年" },
    kind: "vendor",
    finding: {
      en: "Across 22,000 developers, heavy AI use goes with far more incidents per pull request and more bugs per developer.",
      ja: "22,000人の開発者のデータでは、AIをよく使うところほど、プルリクエスト1件あたりの障害がずっと多く、開発者1人あたりのバグも多くなっていました。",
    },
    cannot: {
      en: "It is a correlation, so heavy users may differ in other ways. Faros AI sells engineering analytics, so it gains when readers worry about this.",
      ja: "これは相関なので、AIをよく使うところは、ほかの点でも違うのかもしれません。また、Faros AIは開発の分析ツールを売る会社で、読んだ人がこの問題を心配するほど得をします。",
    },
    chart: {
      scale: "change",
      title: { en: "Difference with high AI use", ja: "AIをよく使う場合の差" },
      rows: [
        { label: { en: "Incidents per pull request", ja: "プルリクエストあたりの障害" }, value: 242.7 },
        { label: { en: "Bugs per developer", ja: "開発者あたりのバグ" }, value: 54 },
      ],
    },
    points: { quality: { direction: "no", short: { en: "Goes with more incidents", ja: "障害が多い傾向" } } },
  },
  {
    id: "E6",
    who: { en: ".NET runtime project, March 2026", ja: ".NETランタイムのプロジェクト、2026年3月" },
    kind: "account",
    finding: {
      en: "An agent opened 878 pull requests in ten months. A smaller share was merged than for Microsoft engineers. But once merged, they were undone about as rarely as all other pull requests, 0.6% against 0.8%.",
      ja: "エージェントが10か月で878件のプルリクエストを出しました。そのうちマージされた割合は、Microsoftのエンジニアの場合より低くなりました。しかし、マージ後に取り消されたのは0.6%で、ほかのプルリクエスト全体の0.8%と同じくらいまれです。",
    },
    cannot: {
      en: "The agent got different tasks from the people, so the two rates cannot be compared directly. It is one project, and its maintainers decided what to merge, so it says nothing about merging unread code.",
      ja: "エージェントと人では任された作業が違うので、2つの割合を公平に比べることはできません。また、これは1つのプロジェクトの話で、何をマージするかは開発の責任者が決めています。そのため、読まずにマージしてよいかどうかについては、何もわかりません。",
    },
    chart: {
      scale: "share",
      title: { en: "Share of pull requests merged", ja: "マージされた割合" },
      rows: [
        { label: { en: "Agent, all work", ja: "エージェント、全体" }, value: 67.9 },
        { label: { en: "Microsoft engineers", ja: "Microsoftのエンジニア" }, value: 87.1 },
        { label: { en: "Agent, cleanup", ja: "エージェント、整理" }, value: 84.7 },
        { label: { en: "Agent, performance", ja: "エージェント、性能" }, value: 54.5 },
      ],
    },
    points: { quality: { direction: "yes", short: { en: "Reverts stayed rare, with people judging", ja: "人が判断し、取り消しは少ないまま" } } },
  },
  {
    id: "E7",
    who: { en: "HumanLayer's own trial, 2025", ja: "HumanLayer自身の試み、2025年" },
    kind: "account",
    finding: {
      en: "The company stopped reading its code in July 2025. After about the third incident, in November, it chose to rewrite, and a cofounder spent two weeks doing it by hand.",
      ja: "この会社は、2025年7月に自社のコードを読むのをやめました。しかし11月、3回目くらいの障害のあとで書き直しを決め、共同創業者が2週間かけて手で書き直しました。",
    },
    cannot: {
      en: "It is one company with the models of 2025, and nothing to compare with. The author sells tools for people and agents working together.",
      ja: "2025年のモデルを使った1社の話で、比べる相手がありません。また、書いた人の会社は、人とエージェントが一緒に働くための道具を売っています。",
    },
    chart: null,
    points: { unread: { direction: "no", short: { en: "Tried it, then rewrote the code", ja: "やってみて、書き直しになった" } } },
  },
];

/** The sources that say something about a question. */
export const about = (q: Question): readonly Evidence[] => EVIDENCE.filter((e) => e.points[q]);
