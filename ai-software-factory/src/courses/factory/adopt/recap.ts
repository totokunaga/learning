import type { Bi } from "../../../i18n";

/** The one point to remember from each earlier lesson. A test keeps the ids and titles in step with the sidebar. */
export const RECAP: readonly { id: string; title: Bi; point: Bi }[] = [
  {
    id: "what",
    title: { en: "What is an AI software factory?", ja: "AIソフトウェア\u200bファクトリーとは" },
    point: { en: "It is a repeatable line that turns a written goal into running software.", ja: "書かれたゴールを動くソフトウェアに変える、繰り返し使えるラインです。" },
  },
  {
    id: "compare",
    title: { en: "Traditional and factory, side by side", ja: "従来の開発とファクトリーを比べる" },
    point: { en: "Writing code gets faster, and the waiting moves to review and testing.", ja: "コードを書くのは速くなりますが、待ち時間はレビューとテストに移ります。" },
  },
  {
    id: "line",
    title: { en: "The stations on the line", ja: "ラインの工程" },
    point: { en: "Each order goes through the same stations, and a failed check sends it back.", ja: "どの作業も同じ工程を通り、チェックに落ちると前の工程に戻ります。" },
  },
  {
    id: "context",
    title: { en: "Specs and context", ja: "仕様とコンテキスト" },
    point: { en: "An agent knows only what it can read, so write the goal and the rules down.", ja: "エージェントが知っているのは読めるものだけなので、ゴールもルールも書いておきます。" },
  },
  {
    id: "verify",
    title: { en: "Proving the code works", ja: "コードが動くことを確かめる" },
    point: { en: "Keep some scenarios hidden, because an agent can fit its code to the tests it sees.", ja: "エージェントは見えるテストに合わせてしまうので、隠しシナリオを用意します。" },
  },
  {
    id: "build",
    title: { en: "Build a small factory", ja: "小さなファクトリーを作る" },
    point: { en: "A loop, two gates, and a limit are enough to start.", ja: "繰り返しと、2つのゲートと、上限があれば始められます。" },
  },
  {
    id: "people",
    title: { en: "Where people stay", ja: "人が担う仕事" },
    point: { en: "Match the review to the risk, and never give one agent all three dangerous powers.", ja: "レビューはリスクに合わせて行い、危険な3つの力を1つのエージェントにそろえて持たせないようにします。" },
  },
  {
    id: "pitfalls",
    title: { en: "How factories fail", ja: "ファクトリーはどう失敗するか" },
    point: { en: "Watch for the seven signs, and give more trust only when your numbers earn it.", ja: "7つの兆候に気をつけ、任せる範囲は、数字の裏づけがあるときだけ広げます。" },
  },
];
