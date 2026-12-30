import type { Bi } from "../../../i18n";

export type Dimension = {
  id: string;
  name: Bi;
  traditional: Bi;
  factory: Bi;
  more: Bi;
  /** Each completes the sentence "This way fits better when ...". */
  traditionalFits: Bi;
  factoryFits: Bi;
};

export const DIMENSIONS: readonly Dimension[] = [
  {
    id: "unit",
    name: { en: "Unit of work", ja: "仕事の単位" },
    traditional: { en: "A ticket. People fill in the gaps by talking.", ja: "チケット。足りないところは話し合って埋めます。" },
    factory: { en: "A work order, with examples that a check can test.", ja: "作業指示書。チェックで確かめられる例がついています。" },
    more: {
      en: "A developer can stop and ask a question halfway through. An agent may guess instead, so the answers have to be in the work order before it starts.",
      ja: "開発者なら、途中で手を止めて質問できます。しかし、エージェントは質問せずに推測で進めてしまうことがあるので、始める前に、その答えを作業指示書に書いておく必要があります。",
    },
    traditionalFits: { en: "nobody knows yet what to build, and talking finds out faster than writing.", ja: "何を作るべきかまだだれにもわからず、書くより話すほうが早く見えてくるとき。" },
    factoryFits: { en: "the rule is clear enough to write down with examples.", ja: "ルールがはっきりしていて、例をつけて書けるとき。" },
  },
  {
    id: "writer",
    name: { en: "Who writes the code", ja: "コードを書く人" },
    traditional: { en: "A developer, often with AI suggestions.", ja: "開発者。AIの提案を使うこともよくあります。" },
    factory: { en: "An agent. People write the specs and the checks.", ja: "エージェント。人は仕様とチェックを書きます。" },
    more: {
      en: "Agents do some kinds of work better than others. The .NET runtime team at Microsoft counted 878 pull requests from an agent over ten months. The team merged 84.7% of the cleanup work and 54.5% of the performance work. These are one project's own records.",
      ja: "エージェントには得意な仕事と苦手な仕事があります。Microsoftの.NETランタイムのチームが、エージェントが10か月に出した878件のプルリクエストを数えたところ、マージされた割合は、不要なコードの整理では84.7%、速度の改善では54.5%でした。ただし、これは1つのプロジェクトが自分たちで取った記録です。",
    },
    traditionalFits: { en: "the change needs knowledge that is only in people's heads.", ja: "人の頭の中にしかない知識が必要なとき。" },
    factoryFits: { en: "the change is routine, such as removing code that nothing uses.", ja: "使われていないコードの削除のような、決まりきった変更のとき。" },
  },
  {
    id: "quality",
    name: { en: "Where quality comes from", ja: "品質を支えるもの" },
    traditional: { en: "The writer's skill, a teammate's reading, and tests.", ja: "書く人の腕と、仲間の目と、テスト。" },
    factory: { en: "The checks. What they miss reaches the customer.", ja: "チェック。チェックが見逃したものは利用者に届きます。" },
    more: {
      en: "Nicholas Carlini of Anthropic had 16 agents write a C compiler. He wrote, \"it's important that the task verifier is nearly perfect, otherwise Claude will solve the wrong problem.\" The task verifier is the program that decides whether the work is right.",
      ja: "AnthropicのNicholas Carliniは、16のエージェントにCコンパイラを作らせ、「タスクの検証役がほぼ完璧であることが大事だ。そうでないと、Claudeは違う問題を解いてしまう」（訳）と書いています。ここでいう検証役とは、仕事が正しいかどうかを決めるプログラムのことです。",
    },
    traditionalFits: { en: "no program can judge the result, such as whether a screen is easy to use.", ja: "画面が使いやすいかどうかのように、プログラムでは判定できないとき。" },
    factoryFits: { en: "a program can judge the result, such as whether two bookings overlap.", ja: "2つの予約が重なるかどうかのように、プログラムで判定できるとき。" },
  },
  {
    id: "review",
    name: { en: "What a review looks at", ja: "レビューで見るもの" },
    traditional: { en: "The code, line by line.", ja: "コードを1行ずつ。" },
    factory: { en: "The check results and the risk first, then the code if the risk is high.", ja: "まずチェックの結果とリスク。リスクが高ければコードも。" },
    more: {
      en: "Factories differ here. At Stripe, agents write more than 1,300 merged pull requests a week, and people review all of them. StrongDM's rules forbid people to review code.",
      ja: "この点は、ファクトリーによって違います。Stripeでは、エージェントの書いたプルリクエストが週に1,300件以上マージされていて、そのすべてを人がレビューしています。一方、StrongDMは、人がコードをレビューすることを規則で禁じています。",
    },
    traditionalFits: { en: "a mistake could cost money or leak data, as in payment or login code.", ja: "支払いやログインのコードのように、間違えるとお金を失ったり、データが漏れたりしかねないとき。" },
    factoryFits: { en: "the change is low risk and the checks cover it.", ja: "リスクが低く、チェックで確かめきれるとき。" },
  },
  {
    id: "speed",
    name: { en: "What limits speed", ja: "速さを決めるもの" },
    traditional: { en: "Writing the code, and waiting for a teammate.", ja: "コードを書く時間と、仲間を待つ時間。" },
    factory: { en: "Writing clear specs, building checks, and any review that people still do.", ja: "はっきりした仕様を書くこと、チェックを作ること、人に残ったレビュー。" },
    more: {
      en: "A Harvard study of 655 firms measured what changed after they adopted agents. They merged 26.0% more pull requests, but the time from asking for a review to merging grew by 56.1%. The next section looks at why.",
      ja: "ハーバード大学の研究では、655社がエージェントを使い始めたあとの変化を測りました。すると、マージされたプルリクエストは26.0%増えましたが、レビューを頼んでからマージされるまでの時間も56.1%延びていました。その理由は次の節で見ます。",
    },
    traditionalFits: { en: "reviewers are already the slow step and nothing can take work off them.", ja: "すでにレビューが詰まっていて、その負担を減らす手段がないとき。" },
    factoryFits: { en: "good checks can settle part of what reviewers do today.", ja: "レビュアーの仕事の一部を、良いチェックに任せられるとき。" },
  },
  {
    id: "cost",
    name: { en: "What costs money", ja: "お金がかかるもの" },
    traditional: { en: "People's time.", ja: "人の時間。" },
    factory: { en: "Tokens, machines, and the people who build and repair the line.", ja: "トークンとマシン、そしてラインを作って直す人の時間。" },
    more: {
      en: "StrongDM advises teams to spend at least $1,000 on tokens per engineer per day. That is one company's advice, not a typical bill. Carlini's compiler cost just under $20,000 over two weeks.",
      ja: "StrongDMは、エンジニア1人あたり1日に1,000ドル以上をトークンに使うよう勧めています。ただし、これは1つの会社の意見で、一般的な金額ではありません。また、Carliniのコンパイラには、2週間で2万ドル弱かかりました。",
    },
    traditionalFits: { en: "the project is small. Peter Piekarczyk calls personal software factories a waste of time, except at work.", ja: "プロジェクトが小さいとき。Peter Piekarczykは、仕事で使う場合を除けば、個人用のファクトリーは時間の無駄だと書いています。" },
    factoryFits: { en: "the same kind of change comes up week after week.", ja: "同じ種類の変更が毎週のように出てくるとき。" },
  },
  {
    id: "failure",
    name: { en: "How it fails", ja: "失敗のしかた" },
    traditional: { en: "Someone forgets a case, or a tired reader misses it.", ja: "確かめるべき場合を忘れたり、疲れた読み手が見逃したりします。" },
    factory: { en: "A gap in the checks lets the same mistake through again and again.", ja: "チェックに穴があると、同じ間違いが何度も通り抜けます。" },
    more: {
      en: "Spotify ranks three failures of its coding agents. The mildest is no pull request at all. The next is one that fails its tests. The most serious is one that passes the tests and is still wrong.",
      ja: "Spotifyは、コーディングエージェントの失敗を3つに分けています。いちばん軽いのは、プルリクエストがそもそもできないことで、その次が、テストに落ちるプルリクエストです。そして最も深刻なのは、テストに通るのに中身が間違っているプルリクエストです。",
    },
    traditionalFits: { en: "a failure is hard to undo, such as deleted customer data.", ja: "利用者のデータの削除のように、失敗すると元に戻しにくいとき。" },
    factoryFits: { en: "a bad change is easy to undo and someone would notice it fast.", ja: "悪い変更でもすぐに気づけて、簡単に戻せるとき。" },
  },
  {
    id: "day",
    name: { en: "A person's day", ja: "人の1日" },
    traditional: { en: "Writing code, reading teammates' code, and talking.", ja: "コードを書き、仲間のコードを読み、話し合います。" },
    factory: { en: "Writing specs, adding checks, and handling what the line hands over.", ja: "仕様を書き、チェックを加え、ラインから渡されたものに対応します。" },
    more: {
      en: "OpenAI describes one of its teams with two sentences: \"Humans steer. Agents execute.\" People still need to read code well, because the line hands over the changes that it could not settle.",
      ja: "OpenAIは、あるチームの働き方を「人が舵を取り、エージェントが実行する」（訳）と表しています。それでも、人にはコードを読む力が必要です。ラインから人に渡されるのは、ラインだけでは決められなかった変更だからです。",
    },
    traditionalFits: { en: "people are new to the code and learn it by writing it.", ja: "コードにまだ慣れておらず、書きながら覚えていくとき。" },
    factoryFits: { en: "people know the code well enough to say exactly what they want.", ja: "コードをよく知っていて、何がほしいかを正確に言えるとき。" },
  },
];
