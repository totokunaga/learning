import type { Bi } from "../../../i18n";
import type { Actor } from "../what/actors";

export type StationId = "intake" | "spec" | "build" | "checks" | "holdout" | "decide" | "watch";

export type Station = {
  id: StationId;
  name: Bi;
  by: readonly Actor[];
  /** What the belt carries when it reaches the station. */
  comesIn: Bi;
  happens: Bi;
  goesOut: Bi;
  /** The booking rule at this station. */
  example: Bi;
};

/** In belt order. The last station feeds the first. */
export const STATIONS: readonly Station[] = [
  {
    id: "intake",
    name: { en: "Intake", ja: "受付" },
    by: ["person", "agent"],
    comesIn: { en: "A request in someone's own words", ja: "だれかが自分の言葉で書いた依頼" },
    happens: {
      en: "Sorts the request. Is it a new feature or a bug? Has someone asked already? How much harm could a mistake do? Agents can sort, and people decide what is worth doing.",
      ja: "新しい機能かバグか、前にも同じ依頼があったか、間違えるとどれだけ困るかを見て、依頼を仕分けます。仕分けはエージェントにもできますが、やる価値があるかどうかは人が決めます。",
    },
    goesOut: { en: "One request with a risk label", ja: "リスクのラベルがついた依頼1件" },
    example: { en: "\"Two teams both had room A at 10:00. Please fix it.\" Risk: low.", ja: "「10時の会議室Aに2つのチームが入ってしまった。直してほしい」リスク：低い。" },
  },
  {
    id: "spec",
    name: { en: "Spec", ja: "仕様" },
    by: ["person"],
    comesIn: { en: "One request with a risk label", ja: "リスクのラベルがついた依頼1件" },
    happens: {
      en: "Writes down what \"done\" means, with examples. A person owns this station, because the examples decide what every later station looks for.",
      ja: "何ができたら完成かを、例をつけて書きます。あとの工程が何を確かめるかはこの例で決まるので、ここは人が責任を持ちます。",
    },
    goesOut: { en: "A work order", ja: "作業指示書" },
    example: { en: "A room holds one meeting at a time. A meeting may start at the moment another ends.", ja: "1つの部屋で同時に開ける会議は1つだけ。前の会議が終わる時刻に、次の会議を始めてよい。" },
  },
  {
    id: "build",
    name: { en: "Build", ja: "実装" },
    by: ["agent"],
    comesIn: { en: "A work order", ja: "作業指示書" },
    happens: {
      en: "An agent writes the code in a sandbox, a closed-off machine. It runs the tests that it can see and fixes what fails. If it breaks something there, customers do not notice.",
      ja: "エージェントが、外から切り離されたマシン（サンドボックス）でコードを書き、見えるテストを動かして、失敗したところを直します。そこで何かを壊しても、利用者には影響しません。",
    },
    goesOut: { en: "A code change", ja: "コードの変更" },
    example: { en: "A few lines of code that compare the start and end times of two bookings.", ja: "2つの予約の開始と終了の時刻を比べる、数行のコード。" },
  },
  {
    id: "checks",
    name: { en: "Checks", ja: "自動チェック" },
    by: ["check"],
    comesIn: { en: "A code change", ja: "コードの変更" },
    happens: {
      en: "Runs every visible test, looks for passwords and keys in the code, and checks its style. When something fails, the agent gets the full message and tries again.",
      ja: "見えるテストをすべて動かし、コードにパスワードや鍵が混ざっていないかを調べ、書き方も確かめます。失敗すると、エージェントは詳しいメッセージを受け取ってやり直します。",
    },
    goesOut: { en: "A change that passes the visible tests", ja: "見えるテストに通った変更" },
    example: { en: "Three tests pass, and there are no keys in the code.", ja: "3つのテストに合格。鍵の混入もなし。" },
  },
  {
    id: "holdout",
    name: { en: "Holdout", ja: "隠しシナリオ" },
    by: ["check"],
    comesIn: { en: "A change that passes the visible tests", ja: "見えるテストに通った変更" },
    happens: {
      en: "Runs scenarios that the agent has never seen. If one fails, the agent hears only \"holdout failed\". If it learned which one, it could write code that passes only that case.",
      ja: "エージェントが見たことのないシナリオを動かします。失敗しても、エージェントに伝えるのは「隠しシナリオに不合格」だけです。どれに落ちたかを教えると、それだけに通るコードを書けてしまうからです。",
    },
    goesOut: { en: "A change with all its results", ja: "すべての結果がそろった変更" },
    example: { en: "Five hidden scenarios pass, including the one for back-to-back meetings.", ja: "連続した予約のシナリオもふくめ、5つの隠しシナリオに合格。" },
  },
  {
    id: "decide",
    name: { en: "Review or merge", ja: "レビューかマージ" },
    by: ["check", "person"],
    comesIn: { en: "A change with all its results", ja: "すべての結果がそろった変更" },
    happens: {
      en: "Low-risk changes with good results merge. Risky ones go to a person, and so does anything that keeps failing. Factories differ on which changes a person must read.",
      ja: "結果が良く、リスクの低い変更はマージします。一方、リスクの高い変更と、何度も失敗する変更は人に渡します。どの変更を人が読むかは、ファクトリーによって違います。",
    },
    goesOut: { en: "Running software, or a question for a person", ja: "動くソフトウェア、または人への質問" },
    example: { en: "The risk is low and all results are good, so the change merges.", ja: "リスクが低く、結果もすべて良いので、マージ。" },
  },
  {
    id: "watch",
    name: { en: "Monitoring", ja: "監視" },
    by: ["check", "person"],
    comesIn: { en: "Running software", ja: "動くソフトウェア" },
    happens: {
      en: "Watches errors, speed, and complaints. It can undo a bad change, which is called a rollback. Whatever it finds becomes a new request.",
      ja: "エラー、速さ、苦情を見張り、悪い変更があれば元に戻せます（ロールバックといいます）。見つかったことは、どれも新しい依頼になります。",
    },
    goesOut: { en: "New requests, back to intake", ja: "新しい依頼（受付に戻る）" },
    example: { en: "\"A meeting from 23:30 to 0:30 is refused.\" This goes back to intake.", ja: "「23:30〜0:30の会議を予約できない」という報告が、受付に戻る。" },
  },
];

export const indexOf = (id: StationId): number => STATIONS.findIndex((s) => s.id === id);
