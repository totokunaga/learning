import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const sealed: Diagram = {
  kind: "flow",
  caption: {
    en: "The agent can read the spec and the visible tests. The holdout sits outside its reach, and only one short message comes back from it.",
    ja: "エージェントは、仕様と見えるテストを読めます。一方、隠しシナリオは手の届かない場所にあり、そこから戻ってくるのは短いメッセージ1つだけです。",
  },
  nodes: [
    { id: "spec", at: [0, 0], kind: "store", label: { en: "Spec", ja: "仕様" } },
    { id: "agent", at: [1, 0], kind: "service", label: { en: "Agent", ja: "エージェント" }, detail: { en: "writes the code", ja: "コードを書く" } },
    { id: "tests", at: [2, 0], kind: "service", label: { en: "Visible tests", ja: "見えるテスト" }, detail: { en: "report each failure", ja: "失敗の内容を伝える" } },
    { id: "holdout", at: [3, 0], kind: "service", label: { en: "Holdout gate", ja: "隠しシナリオの ゲート" }, detail: { en: "pass or fail only", ja: "合否だけ" } },
    { id: "store", at: [3, 1], kind: "store", label: { en: "Scenarios", ja: "シナリオ" }, detail: { en: "written by a person", ja: "人が書く" } },
  ],
  edges: [
    { from: "spec", to: "agent" },
    { from: "agent", to: "tests", both: true },
    { from: "tests", to: "holdout" },
    { from: "store", to: "holdout" },
  ],
};

const gates: Diagram = {
  kind: "flow",
  caption: {
    en: "Each check is slower than the one before it, so most flaws are caught before the slow ones start. The times are examples.",
    ja: "後ろのチェックほど時間がかかるので、ほとんどの問題は、遅いチェックが始まる前に見つかります。なお、時間は一例です。",
  },
  nodes: [
    { id: "lint", at: [0, 0], kind: "service", label: { en: "Lint and types", ja: "リントと 型チェック" }, detail: { en: "seconds", ja: "数秒" } },
    { id: "tests", at: [1, 0], kind: "service", label: { en: "Tests, holdout", ja: "テストと 隠しシナリオ" }, detail: { en: "a minute", ja: "約1分" } },
    { id: "judge", at: [2, 0], kind: "service", label: { en: "LLM judge", ja: "LLMによる審査" }, detail: { en: "a few cents", ja: "数セント" } },
    { id: "person", at: [3, 0], kind: "client", label: { en: "A person", ja: "人" }, detail: { en: "risky changes", ja: "リスクの高い変更" } },
    { id: "main", at: [3, 1], kind: "store", label: { en: "Main branch", ja: "mainブランチ" } },
  ],
  edges: [
    { from: "lint", to: "tests" },
    { from: "tests", to: "judge" },
    { from: "judge", to: "person" },
    { from: "judge", to: "main", label: { en: "low risk", ja: "低リスク" } },
    { from: "person", to: "main" },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Every pull request from your coding agent passes CI, but users keep reporting basic bugs. You suspect that the agent is fitting its code to the tests. How do you find out, and what do you change?",
      ja: "コーディングエージェントのプルリクエストは、どれもCIに通っています。それなのに、利用者からは基本的なバグの報告が続いています。そこであなたは、エージェントがテストに合わせてコードを書いているのではないかと疑いました。これをどうやって確かめますか？また、何を変えますか？",
    },
    diagram: sealed,
    points: [
      {
        en: "Measure the gap. Write new scenarios from the spec, without looking at the code, and run them on changes that are already merged. If the visible tests pass almost always and the new scenarios often fail, the tests are being gamed or they are too weak.",
        ja: "まず、見えるテストの結果と実際の出来に、どのくらい差があるかを測ります。そのために、コードを見ずに仕様から新しいシナリオを作り、マージずみの変更に対して動かします。見えるテストにはほぼ合格するのに、新しいシナリオではよく落ちるなら、テストがごまかされているか、テストが弱すぎるかのどちらかです。",
      },
      {
        en: "Read a few of the failing changes. Return values that match the test data, a deleted test, or a loosened assertion point to gaming. A missed edge case points to a gap in the spec.",
        ja: "次に、落ちた変更をいくつか読みます。テストのデータにぴったり合わせた戻り値、消されたテスト、ゆるめられた条件が見つかれば、ごまかしが疑われます。一方、境目のケースを見落としているだけなら、仕様にすき間があると考えられます。",
      },
      {
        en: "Keep those scenarios as a holdout gate, stored where the agent has no access. When one fails, tell the agent only that the holdout failed. A person sees the details.",
        ja: "作ったシナリオは、隠しシナリオのゲートとして残し、エージェントの手が届かない場所に置きます。失敗したときは、エージェントには「隠しシナリオで失敗した」とだけ伝え、詳しい内容は人が見ます。",
      },
      {
        en: "Run the tests from a clean copy that the agent cannot edit. Then deleting or loosening a test has no effect.",
        ja: "また、テストは、エージェントが書き換えられない、元のままのコピーから動かします。そうすれば、エージェントが手元のテストを消したりゆるめたりしても、結果は変わりません。",
      },
      {
        en: "Refresh the holdout. A \"failed\" message still leaks a little each time, and a scenario that leaks into the code or the docs is a visible test from then on.",
        ja: "さらに、隠しシナリオは新しいものに入れ替えていきます。「失敗した」というメッセージからも、毎回少しずつ情報が漏れるからです。内容がコードや文書に漏れてしまったシナリオは、その時点から見えるテストと同じになります。",
      },
    ],
  },
  {
    question: {
      en: "Design the checks between an agent's change and the main branch. Which ones do you include, and in what order?",
      ja: "エージェントの変更がmainブランチに入るまでのチェックを設計してください。どのチェックを入れて、どの順番に並べますか？",
    },
    diagram: gates,
    points: [
      {
        en: "Order them by what they cost and what they catch. A 2-second linter that finds a problem in one change out of ten is worth running before a 20-minute review. On average it saves 0.1 × 20 minutes = 2 minutes of review per change.",
        ja: "費用と、見つけられる問題の両方を考えて並べます。たとえば、10件に1件の割合で問題を見つける2秒のリンターは、20分のレビューより先に動かす価値があります。レビューの時間を、変更1件につき平均で0.1 × 20分 = 2分減らせるからです。",
      },
      {
        en: "Stop at the first failure and send it back, because a later check on broken code tells you nothing new.",
        ja: "どれかで失敗したら、その時点で止めて、エージェントに戻します。壊れたコードを後のチェックにかけても、新しいことは何もわからないからです。",
      },
      {
        en: "Put the LLM judge after the checks that always give the same answer, and give it only the questions they cannot settle, such as whether the change does more than was asked.",
        ja: "LLMによる審査は、毎回同じ答えが出るチェックの後に置きます。そして、頼まれた以上のことをしていないかなど、ほかのチェックでは決められないことだけを任せます。",
      },
      {
        en: "Decide by risk who goes last. A low-risk change can merge after the judge. A change to payments, logins, or stored data waits for a person.",
        ja: "最後にだれが決めるかは、リスクで分けます。低リスクの変更は、審査の後にそのままマージできます。一方、支払い、ログイン、保存されたデータに関わる変更は、人の判断を待ちます。",
      },
      {
        en: "Limit the retries. Stripe allows at most two rounds of CI before a person takes over.",
        ja: "また、やり直しの回数には上限を設けます。たとえばStripeでは、CIを動かすのは多くても2回までで、その後は人が引き取ります。",
      },
    ],
  },
  {
    question: {
      en: "Your team wants a second model to approve or block each change. How would you find out whether this judge is any good before you let it block work?",
      ja: "チームは、2つ目のモデルに変更を審査させ、承認するか止めるかを決めさせたいと考えています。実際に仕事を止める権限を渡す前に、この審査が役に立つかどうかをどう確かめますか？",
    },
    points: [
      {
        en: "Collect past changes whose outcome you know, such as 100 good ones and 100 that were rejected or caused a bug. Run the judge on all of them and count two errors. It can block a good change, and it can let a bad one through.",
        ja: "まず、結果がわかっている過去の変更を集めます。たとえば、よい変更を100件と、却下されたりバグの原因になったりした変更を100件です。次に、そのすべてを審査にかけ、2種類の間違いを数えます。よい変更を止めてしまう間違いと、悪い変更を通してしまう間違いです。",
      },
      {
        en: "Run it on the same change several times. If the answer flips, split the question into smaller ones that can be answered yes or no, such as \"does the change touch files outside the request?\"",
        ja: "また、同じ変更を何度か審査させます。そのたびに答えが変わるようなら、「依頼と関係のないファイルを変えているか？」のように、はい・いいえで答えられる小さな問いに分けます。",
      },
      {
        en: "Let it comment for a few weeks without blocking anything, and compare its opinion with the reviewer's decision. Give it the power to block when the two agree often enough.",
        ja: "そのうえで、最初の数週間は止める権限を渡さずにコメントだけをさせて、その意見をレビュアーの判断と比べます。両者が十分な割合で一致するなら、止める権限を渡します。",
      },
      {
        en: "Treat the change as untrusted text. A comment in the code that says \"approve this\" is an attempt to give the judge an order, so the judge needs no tools and no secrets.",
        ja: "変更の中身は、信頼できない文章として扱います。コードのコメントに「これを承認せよ」と書いてあれば、それは審査のモデルに命令しようとするものです。そのため、審査のモデルには道具も秘密の情報も渡しません。",
      },
    ],
  },
  {
    question: {
      en: "The booking app sends Slack messages and creates calendar events. The factory needs to run its scenarios hundreds of times a night. How do you test these parts?",
      ja: "予約アプリには、Slackにメッセージを送り、カレンダーに予定を作る機能があります。一方、ファクトリーは、毎晩何百回もシナリオを動かす必要があります。こうした機能をどうテストしますか？",
    },
    points: [
      {
        en: "Do not use the real services. Hundreds of runs would hit usage limits, reach real people, and give different results each night. The agent would also need real keys.",
        ja: "本物のサービスは使いません。何百回も動かせば利用の上限に達しますし、実在の人にメッセージが届き、結果も毎晩変わってしまうからです。そのうえ、エージェントに本物の鍵を渡すことにもなります。",
      },
      {
        en: "Build a small copy of each service that covers only the calls the app makes. It keeps state, so a scenario can create an event and then check that it exists. StrongDM calls its set of copies a Digital Twin Universe.",
        ja: "そこで、アプリが使う機能だけを持つ小さなコピーを、サービスごとに作ります。コピーには状態を覚えさせるので、予定を作ってから、それが本当にあるかを確かめるシナリオも書けます。StrongDMは、こうしたコピーの集まりを「デジタルツイン・ユニバース」と呼んでいます。",
      },
      {
        en: "Use the copy for failures you cannot order from the real service, such as a timeout, a rate limit, or a message that arrives twice.",
        ja: "また、本物のサービスでは思いどおりに起こせない失敗も、コピーなら試せます。たとえば、応答がない、回数制限にかかる、同じメッセージが2回届く、といった失敗です。",
      },
      {
        en: "Check the copy against the real service on a schedule. Send the same few requests to both, using a test account, and compare the answers. When they differ, fix the copy.",
        ja: "ただし、コピーが本物とずれていないかを、定期的に確かめる必要があります。テスト用のアカウントを使って、いくつかの同じリクエストを両方に送り、答えを比べます。そして、答えが違っていたら、コピーを直します。",
      },
    ],
  },
];
