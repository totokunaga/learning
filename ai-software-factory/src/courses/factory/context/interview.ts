import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const map: Diagram = {
  kind: "flow",
  caption: {
    en: "The short file loads in every session. The agent opens only the doc its task needs, and a linter reports the rules that a machine can check.",
    ja: "短いファイルは、どのセッションでも読み込まれます。エージェントはその案内を見て、作業に必要な文書だけを開きます。また、機械で調べられるルールについては、違反をリンターが知らせます。",
  },
  nodes: [
    { id: "agents", at: [0, 1], kind: "client", label: { en: "AGENTS.md", ja: "AGENTS.md" }, detail: { en: "about 100 lines", ja: "約100行" } },
    { id: "booking", at: [1, 0], kind: "store", label: { en: "docs/booking.md", ja: "docs/ booking.md" }, detail: { en: "opened", ja: "開く" } },
    { id: "payments", at: [1, 1], kind: "store", label: { en: "docs/payments.md", ja: "docs/ payments.md" }, detail: { en: "left closed", ja: "開かない" } },
    { id: "agent", at: [2, 0], kind: "service", label: { en: "Agent", ja: "エージェント" }, detail: { en: "writes the code", ja: "コードを書く" } },
    { id: "lint", at: [3, 0], kind: "service", label: { en: "Linter", ja: "リンター" }, detail: { en: "says how to fix it", ja: "直し方も書く" } },
  ],
  edges: [
    { from: "agents", to: "booking", label: { en: "points to", ja: "指し示す" } },
    { from: "agents", to: "payments", dashed: true },
    { from: "booking", to: "agent" },
    { from: "agent", to: "lint", both: true },
  ],
};

const sessions: Diagram = {
  kind: "sequence",
  caption: {
    en: "Two sessions share nothing but the files. The first one writes down where it stopped, and the second one starts by reading that.",
    ja: "2つのセッションが共有するのは、ファイルだけです。そのため、1つ目のセッションがどこまで進んだかを書き残し、2つ目はそれを読むことから始めます。",
  },
  actors: [
    { en: "Session 1", ja: "セッション1" },
    { en: "Repository", ja: "リポジトリ" },
    { en: "Session 2", ja: "セッション2" },
  ],
  steps: [
    { kind: "msg", from: 1, to: 0, label: { en: "feature list, all failing", ja: "機能の一覧（すべて未達成）" } },
    { kind: "msg", from: 0, to: 1, label: { en: "commit one feature", ja: "機能1つをコミット" } },
    { kind: "msg", from: 0, to: 1, label: { en: "update progress.md", ja: "progress.mdを更新" } },
    { kind: "note", on: 0, label: { en: "forgets everything", ja: "すべて忘れる" }, tone: "bad" },
    { kind: "msg", from: 1, to: 2, label: { en: "progress.md and tests", ja: "progress.mdとテスト" } },
    { kind: "msg", from: 2, to: 1, label: { en: "commit the next feature", ja: "次の機能をコミット" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A ticket in your team's tracker says only \"Stop double bookings\". The agent that picks it up builds the wrong thing twice. What do you change, and how do you know the new version is good enough?",
      ja: "チームの課題管理ツールに、「二重予約をなくす」とだけ書かれたチケットがあります。ところが、これを受け取ったエージェントは、求めていたものとは違うものを2回も作りました。あなたは何を変えますか？また、書き直した内容で十分だと、どうやって判断しますか？",
    },
    points: [
      {
        en: "The problem is the ticket. It fits many programs, and the agent built one of them. List the open questions first. May meetings touch? Do rooms affect each other? What happens to a booking that ends before it starts?",
        ja: "問題はチケットのほうにあります。この1文に当てはまるプログラムはたくさんあり、エージェントはそのうちの1つを作っただけです。そこで、まず決まっていないことを書き出します。たとえば、会議どうしがすき間なく続いてもよいか、部屋どうしは影響し合うか、開始より前に終わる予約はどう扱うか、などです。",
      },
      {
        en: "Answer each question in one sentence that a test can check, with an example. \"A meeting may start at the minute another one ends, so 11:00 to 12:00 is fine after 10:00 to 11:00.\"",
        ja: "次に、それぞれの問いの答えを、テストで確かめられる1文で書き、例もつけます。「ある会議が終わる時刻ちょうどに、次の会議を始めてもよい。つまり、10:00〜11:00の後の11:00〜12:00は予約できる」のように書きます。",
      },
      {
        en: "Say what is out of scope, such as storage and repeating meetings. Spotify reports that its judge most often stops agents for work outside the instructions.",
        ja: "また、データの保存や繰り返しの会議など、対象外のことも書いておきます。実際、Spotifyの報告によると、自動の審査がエージェントを止める理由でいちばん多いのは、指示になかった作業です。",
      },
      {
        en: "To check the spec itself, ask the agent to list its assumptions before it writes code. Or give the spec to two sessions and compare the results. Wherever they differ, the spec still leaves a gap.",
        ja: "仕様そのものが十分かどうかを確かめるには、コードを書かせる前に、エージェントが置いている前提を書き出させます。あるいは、同じ仕様を2つのセッションに渡して、結果を比べる方法もあります。結果が食い違うところには、仕様のすき間がまだ残っています。",
      },
    ],
  },
  {
    question: {
      en: "Your team's AGENTS.md has grown to 3,000 lines. Agents keep breaking rules that are written in it. How do you restructure it?",
      ja: "チームのAGENTS.mdが3,000行にまでふくらみました。それなのに、エージェントは、そこに書いてあるルールを何度も破ります。このファイルをどう作り直しますか？",
    },
    diagram: map,
    points: [
      {
        en: "The file loads in every session, so every task pays for all 3,000 lines. The rules that matter for the task sit among many that do not, and the file leaves less room for code and test results.",
        ja: "このファイルは毎回読み込まれるので、どの作業でも3,000行分の場所を使います。その作業に必要なルールは、関係のない多くのルールの中にうもれてしまいます。そのうえ、コードやテスト結果のための場所も減ります。",
      },
      {
        en: "Cut it to a map. Keep the few rules that every task needs and one line per subject that says which doc to open. OpenAI's team keeps theirs at about 100 lines.",
        ja: "そこで、短い地図に作り直します。残すのは、どの作業にも必要な少数のルールと、「この話題ならこの文書を開く」という1行ずつの案内だけです。OpenAIのチームも、約100行に収めています。",
      },
      {
        en: "Turn every rule a machine can check into a linter rule or a test, and delete it from the file. Put the fix in the error message, so the agent reads the rule at the moment it breaks it.",
        ja: "機械で調べられるルールは、すべてリンターの規則かテストに変えて、ファイルからは消します。このとき、エラーメッセージに直し方も書いておけば、エージェントはルールを破ったその場で説明を読めます。",
      },
      {
        en: "Measure it. Run the same ten or so past tasks before and after the change, and compare how many pass the checks on the first attempt and how many tokens each one uses.",
        ja: "最後に、効果を測ります。過去の作業を10件ほど選んで、変更の前と後で同じように動かし、1回目の試行でチェックに通った数と、1件あたりのトークン数を比べます。",
      },
    ],
  },
  {
    question: {
      en: "You want agents to follow this rule. The booking page must never call the database directly. Do you write it in AGENTS.md, or do you write a check?",
      ja: "「予約ページからデータベースを直接呼び出してはいけない」というルールを、エージェントに守らせたいとします。AGENTS.mdに書きますか？それともチェックを作りますか？",
    },
    points: [
      {
        en: "Write the check first. The rule is about which file imports which, so a linter can decide it in seconds, the same way every time. Text in AGENTS.md is a request, and nothing tells you when the agent ignores it.",
        ja: "先にチェックを作ります。これは、どのファイルがどのファイルを読み込むかというルールなので、リンターなら数秒で、しかも毎回同じように判定できます。一方、AGENTS.mdに書いた文はお願いにすぎず、エージェントが無視しても、それに気づく手段がありません。",
      },
      {
        en: "Add one line to the guide as well if agents keep failing the check, because each failure costs an attempt. The guide saves attempts, and the sensor makes the rule hold.",
        ja: "それでもエージェントが何度もチェックに落ちるなら、ガイドにも1行書き足します。落ちるたびに、試行が1回無駄になるからです。つまり、ガイドで試行の回数を減らし、センサーでルールを確実に守らせます。",
      },
      {
        en: "Some rules have no cheap check, such as \"explain errors in words a customer understands\". Those stay in a guide, and a model or a person judges the result.",
        ja: "ただし、「エラーは顧客にわかる言葉で説明する」のように、安いチェックを作れないルールもあります。そうしたルールはガイドに書いておき、結果はモデルか人が判断します。",
      },
    ],
  },
  {
    question: {
      en: "A feature needs about ten agent sessions. After the third one, the agent announces that the feature is finished. How do you organize the work so that this does not happen?",
      ja: "ある機能を作るには、エージェントのセッションが10回ほど必要です。ところが、3回目が終わったところで、エージェントが「完成しました」と報告しました。こうならないように、作業をどう組み立てますか？",
    },
    diagram: sessions,
    points: [
      {
        en: "Do not let the agent decide what \"finished\" means. Before the first session, write a list of small features, each with a test, all marked as failing. The work is finished when every test passes.",
        ja: "大切なのは、何をもって「完成」とするかを、エージェントに決めさせないことです。そのために、最初のセッションの前に小さな機能の一覧を作り、それぞれにテストを用意して、すべて「未達成」にしておきます。そして、すべてのテストが通ったときに完成とします。",
      },
      {
        en: "Give each session one feature. It ends with a commit and an update to a progress file, so the next session can start from a known state. Anthropic described this setup in 2025 after its agents did too much at once and stopped early.",
        ja: "また、1回のセッションには、機能を1つだけ渡します。セッションの最後にコミットし、進捗ファイルも更新しておけば、次のセッションは、どこまで進んだかがわかっている状態から始められます。Anthropicは2025年に、エージェントが一度に多くをやりすぎたり、早く終わりすぎたりした経験をもとに、この方法を紹介しました。",
      },
      {
        en: "The factory marks a feature as passing, not the agent. Run the test outside the agent's session, and test the feature the way a user would use it.",
        ja: "さらに、「達成」の印は、エージェントではなくファクトリーがつけるようにします。テストはエージェントのセッションの外で動かし、機能も、利用者が使うのと同じやり方で試します。",
      },
    ],
  },
];
