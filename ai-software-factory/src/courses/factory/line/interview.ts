import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const line: Diagram = {
  kind: "flow",
  caption: {
    en: "One way to draw the line. Failed work goes back to the agent, risky work goes to a person, and monitoring starts new requests.",
    ja: "ラインの描き方の一例です。不合格ならエージェントに戻り、リスクが高ければ人に渡ります。また、監視からは新しい依頼が生まれます。",
  },
  nodes: [
    { id: "spec", at: [0, 0], kind: "client", label: { en: "Intake and spec", ja: "受付と仕様" }, detail: { en: "a person decides", ja: "人が決める" } },
    { id: "build", at: [1, 0], kind: "service", label: { en: "Build", ja: "実装" }, detail: { en: "agent in a sandbox", ja: "サンドボックスの中" } },
    { id: "gates", at: [2, 0], kind: "store", label: { en: "Checks, holdout", ja: "チェックと 隠しシナリオ" } },
    { id: "live", at: [3, 0], kind: "service", label: { en: "Merge, release", ja: "マージと公開" } },
    { id: "person", at: [3, 1], kind: "client", label: { en: "Person reviews", ja: "人がレビュー" }, detail: { en: "high risk only", ja: "高リスクだけ" } },
    { id: "watch", at: [1, 1], kind: "queue", label: { en: "Monitoring", ja: "監視" }, detail: { en: "alarms, complaints", ja: "警報と苦情" } },
  ],
  edges: [
    { from: "spec", to: "build", label: { en: "work order", ja: "指示書" } },
    { from: "build", to: "gates", both: true, label: { en: "code, failures", ja: "コードと 不合格" } },
    { from: "gates", to: "live", label: { en: "low risk", ja: "低リスク" } },
    { from: "gates", to: "person", dashed: true },
    { from: "person", to: "live" },
    { from: "watch", to: "spec", dashed: true, label: { en: "new request", ja: "新しい依頼" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Draw a factory line for a small booking app. For each station, say what it takes in, what it gives out, and what goes wrong without it.",
      ja: "小さな予約アプリのための、ファクトリーのラインを描いてください。そして、工程ごとに、何を受け取って何を渡すのか、その工程がないと何が困るのかを説明してください。",
    },
    diagram: line,
    points: [
      {
        en: "Intake and spec turn a loose request into a work order with examples. Without them the agent guesses, and every later station checks the code against that guess.",
        ja: "受付と仕様の工程では、ざっくりした依頼を、例のついた作業指示書に変えます。これがないと、エージェントは推測で作ります。その結果、あとの工程が確かめるのも、本当の希望ではなく、その推測になってしまいます。",
      },
      {
        en: "Build turns the work order into a code change inside a sandbox. Without the sandbox, a mistake by the agent could delete real bookings.",
        ja: "実装の工程では、エージェントがサンドボックスの中で、作業指示書をもとにコードを変更します。サンドボックスがないと、エージェントの間違いで本物の予約が消えるかもしれません。",
      },
      {
        en: "Checks and holdout decide whether the change is good enough. The first tells the agent everything so that it can repair its work. The second hides its cases, so the agent cannot write code just to pass them.",
        ja: "自動チェックと隠しシナリオの工程では、変更が十分な出来かどうかを決めます。自動チェックは、エージェントが直せるように、結果をすべて伝えます。一方、隠しシナリオは中身を見せないので、エージェントは、それに通るためだけのコードを書けません。",
      },
      {
        en: "Review or merge sends risky changes to a person. Monitoring watches the live app and turns problems into new requests. Without it, only the customers know that something is broken.",
        ja: "「レビューかマージ」の工程では、リスクの高い変更を人に渡します。そして、監視の工程では、公開中のアプリを見張り、問題を新しい依頼に変えます。監視がないと、壊れていることを知っているのは利用者だけになります。",
      },
    ],
  },
  {
    question: {
      en: "You have one week to start a line for an existing app. You can build only two of the checking stations. Which two do you choose, and what risk do you accept?",
      ja: "すでにあるアプリのために、1週間でラインを始めることになりました。ただし、確かめる工程は2つしか作れません。どの2つを選び、その代わりにどんなリスクを受け入れますか？",
    },
    points: [
      {
        en: "One good answer is the visible checks and a person's review. The checks are cheap, because the app probably has some tests, and a key scanner is a ready-made tool. No other station reliably catches a leaked key.",
        ja: "良い答えの1つは、見えるチェックと人のレビューです。アプリにはおそらくテストがいくつかあり、鍵のスキャナーは既製品が使えるので、チェックは安く用意できます。しかも、混入した鍵を確実に見つけられる工程は、ほかにありません。",
      },
      {
        en: "Review covers for the stations that are missing. A reader may notice a missing case or a slow search. This costs people's time, so start with few changes.",
        ja: "一方、レビューは、足りない工程の代わりになります。読み手なら、抜け落ちている場合分けや、遅い検索に気づくかもしれないからです。ただし、人の時間がかかるので、最初は変更の数を少なくします。",
      },
      {
        en: "Say what you give up. Without hidden scenarios, code that only satisfies the visible tests can get through. Without new monitoring, you depend on customers to report problems.",
        ja: "そのうえで、あきらめるものをはっきり言います。隠しシナリオがないと、見えるテストに通るだけのコードが通り抜けることがあります。また、新しい監視を加えないと、問題を知るには利用者の報告に頼ることになります。",
      },
      {
        en: "Say what comes next. Add hidden scenarios from the mistakes that reviewers find. As those grow, reviewers can stop reading low-risk changes. Another choice is fine if you name its risk as clearly.",
        ja: "最後に、次に何をするかも言います。レビュアーが見つけた間違いを、隠しシナリオとして加えていきます。それが増えれば、低リスクの変更は読まなくてもよくなります。なお、リスクを同じくらいはっきり言えるなら、別の選び方でもかまいません。",
      },
    ],
  },
  {
    question: {
      en: "Customers say that they cannot book a meeting right after another one. Every check on the line passed. What do you do about the code, and what do you do about the line?",
      ja: "利用者から「会議のすぐあとに次の会議を予約できない」と言われました。しかし、ラインのチェックにはすべて合格していました。コードとラインを、それぞれどうしますか？",
    },
    points: [
      {
        en: "First decide whether to roll back. If the old version allowed these bookings, put it back now, and then fix the new one.",
        ja: "まず、ロールバックするかどうかを決めます。前の版で予約できていたなら、すぐに前の版に戻し、新しい版は落ち着いて直します。",
      },
      {
        en: "Then find the first station that could have caught it. Does the work order say that back-to-back meetings are allowed? If not, the gap is in the spec, and no later station could know.",
        ja: "次に、この問題を見つけられたはずの最初の工程を探します。作業指示書に、連続した予約はできると書いてあるでしょうか？書いていなければ、穴は仕様にあるので、あとの工程には知りようがありません。",
      },
      {
        en: "Fix the source, not only the code. Add the example to the work order and a hidden scenario for it. Run the scenario against the broken version first, to see that it fails. Then send the work through the line again.",
        ja: "そして、コードだけでなく、元の原因も直します。作業指示書に例を加え、それを確かめる隠しシナリオも作ります。シナリオは、まず壊れた版で動かし、きちんと落ちることを確かめます。それから、もう一度ラインに流します。",
      },
      {
        en: "Look for the same kind of gap elsewhere. Any rule with a start and an end has this edge, such as room opening hours. Ask for edge examples in every work order from now on.",
        ja: "最後に、同じ種類の穴がほかにないかも調べます。会議室が使える時間帯のように、始まりと終わりがあるルールには、どれも同じ境目があります。そこで、これからは、どの作業指示書にも境目の例を書くことにします。",
      },
    ],
  },
  {
    question: {
      en: "An agent put a real payment key into a code change, and the change was merged this morning. What do you do in the next hour, and what do you change on the line?",
      ja: "エージェントが本物の決済サービスの鍵をコードに入れてしまい、その変更が今朝マージされました。これからの1時間で何をしますか？そして、ラインの何を変えますか？",
    },
    points: [
      {
        en: "Cancel the key now and make a new one. Deleting the line of code is not enough, because the history of the code still holds the old version, and someone may have copied the key.",
        ja: "まず、すぐに鍵を無効にし、新しい鍵を作ります。コードからその行を消すだけでは足りません。コードの履歴には前の版が残っていますし、だれかがすでに鍵を写しているかもしれないからです。",
      },
      {
        en: "Look in the payment service's records for use that was not yours, from the time of the merge until now. Tell the people responsible for security.",
        ja: "次に、決済サービスの記録を調べ、マージの時刻から今までに、自分たち以外のだれかが鍵を使っていないかを確かめます。あわせて、セキュリティの担当者にも知らせます。",
      },
      {
        en: "Ask why no gate stopped it. A key scanner belongs in the checks station. No other station can be relied on, because the app works normally with a key in its code.",
        ja: "そのあと、なぜどのゲートでも止まらなかったのかを考えます。鍵のスキャナーは、自動チェックの工程に置くべきものです。鍵がコードに入っていてもアプリはふつうに動くので、ほかの工程は当てにできません。",
      },
      {
        en: "Ask how the agent got the key at all. The sandbox should hold only test keys that cannot move real money. Then a mistake there costs nothing.",
        ja: "そもそも、なぜエージェントが本物の鍵を手に入れられたのかも考えます。サンドボックスには、本物のお金を動かせないテスト用の鍵だけを置きます。そうすれば、そこで間違えても損害は出ません。",
      },
    ],
  },
];
