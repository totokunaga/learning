import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const smallest: Diagram = {
  kind: "flow",
  caption: {
    en: "The smallest useful factory. Failures go back to the agent until a limit is reached, and then a person takes over.",
    ja: "役に立つファクトリーの最小の形です。失敗は上限に達するまでエージェントに戻され、その後は人が引き取ります。",
  },
  nodes: [
    { id: "spec", at: [0, 0], kind: "client", label: { en: "Spec", ja: "仕様" }, detail: { en: "with a risk level", ja: "リスクも書く" } },
    { id: "agent", at: [1, 0], kind: "service", label: { en: "Agent", ja: "エージェント" }, detail: { en: "in a sandbox", ja: "サンドボックスの中" } },
    { id: "gates", at: [2, 0], kind: "service", label: { en: "Gates", ja: "ゲート" }, detail: { en: "tests, then holdout", ja: "テスト、 隠しシナリオ" } },
    { id: "merge", at: [3, 0], kind: "store", label: { en: "Merge", ja: "マージ" } },
    { id: "person", at: [3, 1], kind: "client", label: { en: "A person", ja: "人" } },
  ],
  edges: [
    { from: "spec", to: "agent" },
    { from: "agent", to: "gates", both: true },
    { from: "gates", to: "merge", label: { en: "low risk", ja: "低リスク" } },
    { from: "gates", to: "person", label: { en: "out of tries", ja: "上限" } },
  ],
};

const rooms: Diagram = {
  kind: "flow",
  caption: {
    en: "The agent and its code each run in a closed place. The factory between them holds the keys and the right answers.",
    ja: "エージェントと、エージェントが書いたコードは、別々の閉じた場所で動きます。そして、鍵と正解は、間にあるファクトリーだけが持っています。",
  },
  nodes: [
    { id: "agent", at: [0, 0], kind: "service", label: { en: "Agent's sandbox", ja: "エージェントの サンドボックス" }, detail: { en: "no shell, no holdout", ja: "シェルなし" } },
    { id: "factory", at: [1, 0], kind: "service", label: { en: "Factory", ja: "ファクトリー" }, detail: { en: "keys, right answers", ja: "鍵と正解を持つ" } },
    { id: "gate", at: [2, 0], kind: "service", label: { en: "Gate's sandbox", ja: "ゲートの サンドボックス" }, detail: { en: "no keys, no network", ja: "鍵も通信もなし" } },
  ],
  edges: [
    { from: "agent", to: "factory", label: { en: "code", ja: "コード" } },
    { from: "factory", to: "gate", both: true, label: { en: "questions, answers", ja: "問題と答え" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Sketch the smallest software factory you would build for one repository. What are its parts, and what do you leave out at first?",
      ja: "1つのリポジトリのために、いちばん小さなソフトウェアファクトリーを作るとします。どんな部品が必要ですか？また、最初は何を省きますか？",
    },
    diagram: smallest,
    points: [
      {
        en: "Four parts are enough. A spec says what to build and how risky it is. An agent runs without a person. A gate runs the tests outside the agent's session. A loop sends failures back and stops at a limit.",
        ja: "部品は4つあれば足ります。何を作るかとそのリスクを書いた仕様、人がいなくても動くエージェント、エージェントのセッションの外でテストを動かすゲート、そして、失敗をエージェントに戻し、上限に達したら止まるループです。",
      },
      {
        en: "Pick one kind of task with a clear right answer, such as small bug fixes that come with a failing test. The tests you already have are the first gate.",
        ja: "作業は、正解がはっきりしているものを1種類だけ選びます。たとえば、失敗するテストがついている小さなバグの修正です。そして、いまあるテストを最初のゲートにします。",
      },
      {
        en: "Leave out the LLM judge, parallel agents, and automatic merging. At first every change ends as a pull request that a person reads, and what they find tells you which gate to add next.",
        ja: "一方、LLMによる審査、エージェントの並列実行、自動マージは、最初は省きます。初めのうちは、どの変更もプルリクエストにして人が読みます。すると、そこで見つかった問題から、次に加えるべきゲートがわかります。",
      },
      {
        en: "Keep the loop separate from the agent, behind one function that takes a spec and feedback and returns code. Then you can swap the agent, or replace it with a script in tests.",
        ja: "また、ループとエージェントは分けておきます。「仕様とフィードバックを受け取り、コードを返す」という関数を1つ間に置けば、エージェントを取り替えたり、テストで台本に置き換えたりできます。",
      },
    ],
  },
  {
    question: {
      en: "Your gate has to run code that an agent just wrote and that nobody has read. What can go wrong, and how do you protect the machine and the result?",
      ja: "ゲートは、エージェントが書いたばかりで、まだだれも読んでいないコードを動かさなければなりません。どんな問題が起こりえますか？また、マシンと判定結果を、それぞれどう守りますか？",
    },
    diagram: rooms,
    points: [
      {
        en: "The code can loop forever, delete files, read keys from the environment, or send data out. It does not have to be hostile. A wrong path in a cleanup step is enough.",
        ja: "コードは、無限ループに入ったり、ファイルを消したり、環境変数から鍵を読んだり、データを外へ送ったりするかもしれません。しかも、こうした問題は、悪意がなくても起こります。後片づけの処理でパスを1つ間違えるだけで十分なのです。",
      },
      {
        en: "Run it in a separate process or container with a time limit, an empty environment, no network, and a folder of its own. Throw that folder away after each run.",
        ja: "そこで、コードは別のプロセスかコンテナで動かします。時間制限をつけ、環境変数は空にし、ネットワークは切り、専用のフォルダを与えます。そして、そのフォルダは、動かし終わるたびに捨てます。",
      },
      {
        en: "Protect the verdict too. If the tests and the code share a process, the code can print \"all passed\" and exit. Send the code only the questions, and compare its answers outside.",
        ja: "判定結果も守る必要があります。テストとコードが同じプロセスで動いていると、コードが「すべて合格」と表示して終わることもできてしまうからです。そのため、コードには問題だけを渡し、答え合わせは外で行います。",
      },
      {
        en: "Choose the strength by the risk. Node's --permission flag blocks accidents, and its documentation says that it does not stop malicious code. If the agent reads text from strangers, use a virtual machine or a container.",
        ja: "守りの強さは、リスクに合わせて選びます。Nodeの--permissionは事故を防げますが、公式文書は、悪意のあるコードは止められないとしています。ですから、知らない人の書いた文章をエージェントが読むなら、仮想マシンかコンテナを使います。",
      },
    ],
  },
  {
    question: {
      en: "An agent has failed the same gate three times. Each attempt costs about a dollar. What should the factory do next, and what should the person who gets the job do?",
      ja: "エージェントが同じゲートで3回続けて不合格になりました。1回の試行に約1ドルかかります。ファクトリーは次に何をすべきですか？また、仕事を引き継いだ人は何をすべきですか？",
    },
    points: [
      {
        en: "Stop. If three attempts at the same spec failed, a fourth will probably fail as well. Stripe allows at most two rounds of CI before a person takes over, and deepsense.ai suggests at most three rounds of review.",
        ja: "まず、試行を止めます。同じ仕様で3回失敗したなら、4回目もおそらく失敗するからです。Stripeでも、CIを動かすのは多くても2回までで、その後は人が引き取ります。また、deepsense.aiは、レビューを多くても3回までにするよう勧めています。",
      },
      {
        en: "Hand over everything in one place. The person needs the spec, the code from each attempt, what each gate said, and the money spent, so they do not start from zero.",
        ja: "次に、必要なものを1か所にまとめて人に渡します。仕様、試行ごとのコード、各ゲートの結果、使った費用がそろっていれば、引き継いだ人はゼロから調べ直さずにすみます。",
      },
      {
        en: "The person first asks whether the gate is right. A wrong test or a spec that contradicts itself would fail any correct code.",
        ja: "引き継いだ人は、最初に、ゲートのほうが正しいかどうかを確かめます。テストが間違っていたり、仕様が矛盾していたりすると、正しいコードでも不合格になるからです。",
      },
      {
        en: "Then fix the cause, not only this change. Add the missing sentence to the spec, split the task, or write a guide. Otherwise the next job of this kind fails the same way.",
        ja: "そのうえで、この変更だけでなく、失敗の原因も直します。たとえば、仕様に足りない文を加える、作業を分ける、ガイドを書く、などです。そうしないと、次に来る同じ種類の仕事も、同じように失敗します。",
      },
      {
        en: "Track how often jobs end this way. If 30 of 100 jobs are handed over at 3 dollars each, you spend 90 dollars on work that a person then does anyway.",
        ja: "このように終わる仕事の割合も記録しておきます。たとえば、100件のうち30件が、1件につき3ドルを使ったあとで人に引き継がれるなら、結局は人がやる仕事に90ドルを使っていることになります。",
      },
    ],
  },
  {
    question: {
      en: "How do you test the factory itself, without paying for a model every time you change it?",
      ja: "ファクトリーを変更するたびにモデルの料金を払わずに、ファクトリー自体をテストするにはどうしますか？",
    },
    points: [
      {
        en: "Replace the agent with a script that hands in prepared versions. Then the loop, the limits, the feedback, and the handover run in milliseconds, the same way every time.",
        ja: "まず、エージェントを、用意したバージョンを順に出す台本に置き換えます。そうすれば、ループ、上限、フィードバック、引き継ぎを、毎回同じように、しかもミリ秒単位の時間で試せます。",
      },
      {
        en: "Test each gate with code that must fail, such as a gamed version, an endless loop, and a syntax error. Test it with correct code too, because a gate that rejects everything is just as useless.",
        ja: "次に、それぞれのゲートに、必ず不合格になるべきコードを入れます。たとえば、ごまかしのコード、無限ループ、文法の間違いなどです。さらに、正しいコードも入れて試します。何でも不合格にするゲートも、同じくらい役に立たないからです。",
      },
      {
        en: "Test the adapter with a fake command that records what it was given. You can then assert that the holdout never reaches the agent and that the budget flag is set.",
        ja: "エージェントとつなぐ部分は、受け取った内容を記録するだけの偽のコマンドで試します。これで、隠しシナリオがエージェントに渡っていないことや、予算の指定が入っていることを確かめられます。",
      },
      {
        en: "Keep one real run on a tiny task with a small budget, and run it when the prompt, the model, or the tool version changes. It catches what a script cannot, such as a renamed option.",
        ja: "最後に、小さな作業を少ない予算で行う、本物の実行も1つ残しておきます。プロンプト、モデル、ツールのバージョンが変わったときにこれを動かせば、オプションの名前が変わったなど、台本ではわからない問題が見つかります。",
      },
    ],
  },
];
