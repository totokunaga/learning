import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const line: Diagram = {
  kind: "flow",
  caption: {
    en: "The parts to look for. Every request takes the same path, failed work goes back to the agent, and a person gets what the checks cannot settle.",
    ja: "確認したいのは、この図の部品です。どの依頼も同じ道を通ります。不合格ならエージェントに戻り、チェックで決められなければ人に渡ります。",
  },
  nodes: [
    { id: "goal", at: [0, 0], kind: "client", label: { en: "Person", ja: "人" }, detail: { en: "writes the goal", ja: "ゴールを書く" } },
    { id: "agent", at: [1, 0], kind: "service", label: { en: "Agent", ja: "エージェント" }, detail: { en: "writes the code", ja: "コードを書く" } },
    { id: "checks", at: [2, 0], kind: "store", label: { en: "Checks", ja: "自動チェック" }, detail: { en: "judge the code", ja: "コードを判定する" } },
    { id: "live", at: [3, 0], kind: "service", label: { en: "Live software", ja: "公開" }, detail: { en: "customers use it", ja: "利用者が使う" } },
    { id: "rest", at: [3, 1], kind: "client", label: { en: "Person", ja: "人" }, detail: { en: "decides the rest", ja: "残りを判断する" } },
  ],
  edges: [
    { from: "goal", to: "agent", label: { en: "spec", ja: "仕様" } },
    { from: "agent", to: "checks", both: true, label: { en: "code, failures", ja: "コードと 不合格" } },
    { from: "checks", to: "live", label: { en: "pass", ja: "合格" } },
    { from: "checks", to: "rest", dashed: true, label: { en: "not sure", ja: "決められない" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Your manager says, \"Every developer now has a coding assistant, so we run a software factory.\" Do you agree? What would you look for before you used that word?",
      ja: "上司が「開発者全員がコーディングアシスタントを使っているから、うちはもうソフトウェアファクトリーだ」と言いました。この意見に賛成しますか？また、その言葉を使う前に、何を確かめますか？",
    },
    diagram: line,
    points: [
      {
        en: "Not yet. An assistant helps one person write code. That is about level 1 or 2 on Shapiro's scale, because a person still writes or edits every change.",
        ja: "まだそうは言えません。アシスタントは、1人の開発者がコードを書くのを助ける道具です。どの変更も人が書いたり直したりしているので、シャピロの段階でいえばレベル1か2あたりです。",
      },
      {
        en: "Look for a line. Does every request take the same path from a written goal to live software, or does each developer use the tool in their own way?",
        ja: "まず、ラインがあるかどうかを見ます。書かれたゴールから公開まで、どの依頼も同じ道を通っているでしょうか。それとも、開発者がそれぞれ自分のやり方で道具を使っているでしょうか。",
      },
      {
        en: "Look at who judges. If automatic checks can reject bad work with no person watching, that is a factory part. If the only check is the developer's own look at the screen, it is not.",
        ja: "次に、だれが判定しているかを見ます。人が見ていなくても自動チェックが悪い変更を止められるなら、それはファクトリーの部品といえます。しかし、開発者が自分で画面を見て確かめているだけなら、そうはいえません。",
      },
      {
        en: "Say that the term has no official definition. StrongDM would also demand that no person reads the code, and HumanLayer would demand that someone does. Ask which one your manager means.",
        ja: "最後に、この言葉には公式の定義がないことも伝えます。StrongDMなら「人がコードを読まないこと」も条件にするでしょうし、HumanLayerなら逆に「人が読むこと」を条件にするでしょう。そのうえで、上司がどちらの意味で言っているのかを聞きます。",
      },
    ],
  },
  {
    question: {
      en: "StrongDM says that people must not review the code. HumanLayer says that a factory without review does not work. A new teammate asks who is right. What do you say?",
      ja: "StrongDMは、人がコードをレビューしてはならないと言っています。一方、HumanLayerは、レビューのないファクトリーはうまくいかないと言っています。新しく入った仲間に、どちらが正しいのかと聞かれたら、どう答えますか？",
    },
    points: [
      {
        en: "Start with what they agree on. In both, agents write the code and automatic checks test it. They disagree on one point, which is whether a person reads the result.",
        ja: "まず、一致している点から話します。どちらも、エージェントがコードを書き、それを自動チェックが確かめます。意見が違うのは、できたコードを人が読むかどうかの1点です。",
      },
      {
        en: "Explain each reason. StrongDM puts its trust in scenarios that the agent cannot see. HumanLayer says that code gets harder to change over months when nobody reads it, and that tests do not show this.",
        ja: "次に、それぞれの理由を説明します。StrongDMは、エージェントには見えないシナリオを信頼の土台にしています。それに対してHumanLayerは、だれも読まないコードは何か月かたつうちに変更しにくくなり、しかもそれはテストではわからないと言っています。",
      },
      {
        en: "Name the kind of evidence. Each is one company's story about itself. HumanLayer sells tools for people working with agents, and it says so. Neither story shows what would happen in your team.",
        ja: "そのうえで、証拠の種類をはっきりさせます。どちらも、1つの会社が自分たちについて語ったものです。HumanLayerは人とエージェントが協力するためのツールを売っていて、そのことは自分たちでも書いています。いずれにしても、この2つの話からは、自分のチームでどうなるかはわかりません。",
      },
      {
        en: "Say what would help you decide. For one kind of change, count how often a reviewer finds a real problem that the checks missed. If that number stays near zero for weeks, reading adds little for that kind of change.",
        ja: "最後に、判断に役立つ数字を挙げます。ある種類の変更について、チェックが見逃した本当の問題をレビュアーが何回見つけたかを数えます。それが何週間もほぼゼロのままなら、その種類の変更では、人が読んでも得るものは少ないとわかります。",
      },
    ],
  },
  {
    question: {
      en: "Your team is at level 3. Agents write the code and people read every change, and everyone is tired of reading. Someone suggests level 4 for all work from Monday. What do you suggest instead?",
      ja: "あなたのチームはレベル3で、エージェントがコードを書き、人がすべての変更を読んでいます。しかし、みんな読むのに疲れてきて、「月曜から全部レベル4にしよう」という提案が出ました。あなたなら、代わりに何を提案しますか？",
    },
    points: [
      {
        en: "Move one kind of change, not everything. Pick one that is easy to check and easy to undo, such as removing unused code.",
        ja: "全部ではなく、1種類の変更だけを移します。使われていないコードの削除のように、確かめやすく、元に戻しやすいものを選びます。",
      },
      {
        en: "At level 4 the tests do the job that readers did before. So first write down what readers catch today, and turn each item into an automatic check.",
        ja: "レベル4では、これまで読み手がしていた仕事をテストが引き受けます。そのため、いま読み手が見つけている問題を先に書き出し、1つずつ自動チェックに変えておきます。",
      },
      {
        en: "Run both for a while. Let the checks give their verdict, keep reading, and compare. Stop reading only when the checks catch what the readers catch.",
        ja: "そのあと、しばらくは両方を続けます。チェックに判定させながら人も読み続け、結果を比べます。人が読むのをやめるのは、読み手が見つける問題をチェックも見つけられるようになってからです。",
      },
      {
        en: "Keep people on risky work, such as login or payments. A level belongs to a kind of change, so a team can be at level 4 for one and level 2 for another.",
        ja: "ただし、ログインや支払いのようにリスクの高い仕事には、人を残します。レベルは変更の種類ごとに決まるので、ある種類はレベル4、別の種類はレベル2でかまいません。",
      },
    ],
  },
  {
    question: {
      en: "A colleague says, \"Software factory is just a new sticker on an idea from the 1960s.\" What is the same, and what is different?",
      ja: "同僚が「ソフトウェアファクトリーなんて、1960年代の考えに新しいラベルを貼っただけだ」と言いました。何が同じで、何が違いますか？",
    },
    points: [
      {
        en: "The name and the main idea are old. Hitachi opened its Software Works in 1969, and accounts of the first use of the term differ. The idea then was a standard process that every piece of work follows.",
        ja: "名前も、中心にある考えも古いものです。日立製作所のソフトウェア工場は1969年にできました（言葉の最初の使用例には諸説あります）。どの仕事も決まった手順で進める、というのが当時の考えでした。",
      },
      {
        en: "What changed is who builds. People wrote the software in those factories. Now agents write it, and they can start many changes at the same time.",
        ja: "一方、変わったのは、だれが作るかです。当時のファクトリーでは人がソフトウェアを書いていましたが、いまはエージェントが書き、しかもたくさんの変更を同時に始められます。",
      },
      {
        en: "That moves the hard part. When code is quick to produce, the slow parts are writing a clear goal and checking the result. The checks need more care than they did when a person wrote each line and knew why.",
        ja: "その結果、難しいところも移ります。コードがすぐにできるようになると、今度は、はっきりしたゴールを書くことと、結果を確かめることに時間がかかるようになります。また、人が理由をわかったうえで1行ずつ書いていたころよりも、チェックに手をかける必要があります。",
      },
    ],
  },
];
