import type { Bi } from "../../../i18n";
import type { Actor } from "./actors";

export type AccountId = "shapiro" | "strongdm" | "humanlayer" | "larson";

export type LoopStep = { by: Actor; does: Bi };

/** What an account says about a person reading the code. */
export type Reading = "nobody" | "person" | "asked";

export type Account = {
  id: AccountId;
  who: Bi;
  about: Bi;
  quote: Bi;
  loop: readonly LoopStep[];
  /** The index of the step that the work returns to, or null when the account describes no loop. */
  backTo: number | null;
  writes: Bi;
  reading: Reading;
  reads: Bi;
  drives: Bi;
  drivesShort: Bi;
};

/** In order of publication. */
export const ACCOUNTS: readonly Account[] = [
  {
    id: "shapiro",
    who: { en: "Shapiro", ja: "シャピロ" },
    about: { en: "Dan Shapiro, chief executive of Glowforge, January 2026. This is his level 5.", ja: "Glowforgeの最高経営責任者、ダン・シャピロの説明（2026年1月）。彼のいうレベル5です。" },
    quote: { en: "It's a black box that turns specs into software.", ja: "仕様をソフトウェアに変えるブラックボックスだ" },
    loop: [
      { by: "person", does: { en: "Specs go in", ja: "仕様を入れる" } },
      { by: "agent", does: { en: "The black box builds", ja: "ブラックボックスが作る" } },
      { by: "agent", does: { en: "Software comes out", ja: "ソフトウェアが出てくる" } },
    ],
    backTo: null,
    writes: { en: "Agents.", ja: "エージェントです。" },
    reading: "nobody",
    reads: { en: "Nobody at level 5. At his level 3, a person reads every change.", ja: "レベル5ではだれも読みませんが、レベル3では人がすべての変更を読みます。" },
    drives: { en: "The spec. He does not describe what happens inside the box.", ja: "仕様です。ただし、箱の中で何が起きるかは説明していません。" },
    drivesShort: { en: "A spec", ja: "仕様" },
  },
  {
    id: "strongdm",
    who: { en: "StrongDM", ja: "StrongDM" },
    about: { en: "Justin McCarthy, co-founder and chief technology officer of StrongDM, February 2026, about his own team.", ja: "StrongDMの共同創業者で最高技術責任者、ジャスティン・マッカーシーの説明（2026年2月）。自分のチームの話です。" },
    quote: { en: "Code must not be reviewed by humans", ja: "コードを人がレビューしてはならない" },
    loop: [
      { by: "person", does: { en: "Give a spec and scenarios", ja: "仕様とシナリオを渡す" } },
      { by: "agent", does: { en: "Write the code", ja: "コードを書く" } },
      { by: "check", does: { en: "Run scenarios the agent cannot see", ja: "エージェントには見えないシナリオを実行する" } },
      { by: "check", does: { en: "Estimate how many runs would satisfy a user", ja: "利用者が満足しそうな実行の割合を見積もる" } },
    ],
    backTo: 1,
    writes: { en: "Agents. A rule forbids people to write code.", ja: "エージェントです。人がコードを書くことは、規則で禁じています。" },
    reading: "nobody",
    reads: { en: "Nobody. A second rule forbids it.", ja: "だれも読みません。これも別の規則で禁じています。" },
    drives: { en: "The hidden scenarios. The loop runs until they pass and keep passing.", ja: "隠しシナリオです。すべてに合格し、それが続くまで繰り返します。" },
    drivesShort: { en: "Hidden scenarios", ja: "隠しシナリオ" },
  },
  {
    id: "humanlayer",
    who: { en: "HumanLayer", ja: "HumanLayer" },
    about: { en: "Dex of HumanLayer, July 2026. The company sells tools for people and agents working together, and he says this may bias him.", ja: "HumanLayerのDexの説明（2026年7月）。人とエージェントの共同作業用のツールを売る会社なので、自分の見方は偏っているかもしれないと書いています。" },
    quote: { en: "the lights off factory does not work.", ja: "無人ファクトリーはうまくいかない" },
    loop: [
      { by: "person", does: { en: "Decide what to build", ja: "何を作るか決める" } },
      { by: "agent", does: { en: "Write the code", ja: "コードを書く" } },
      { by: "check", does: { en: "Test it, with AI review", ja: "テストし、AIもレビューする" } },
      { by: "person", does: { en: "Read the code and ship it", ja: "コードを読んで公開する" } },
      { by: "check", does: { en: "Collect errors and requests", ja: "障害と要望を集める" } },
    ],
    backTo: 0,
    writes: { en: "Agents.", ja: "エージェントです。" },
    reading: "person",
    reads: { en: "A person. He says that a factory fails when people stop reading.", ja: "人が読みます。人が読むのをやめるとファクトリーは失敗する、と主張しています。" },
    drives: { en: "A list of requests. Users and incidents add to it.", ja: "依頼のリストです。利用者の要望や障害が、そこに加わっていきます。" },
    drivesShort: { en: "A list of requests", ja: "依頼のリスト" },
  },
  {
    id: "larson",
    who: { en: "Larson", ja: "ラーソン" },
    about: { en: "Will Larson, September 2026, about a first version he runs himself. He reports no results data.", ja: "ウィル・ラーソンの説明（2026年9月）。自分で動かしている最初の版の話で、結果のデータはありません。" },
    quote: { en: "looping on a broad goal, and then relying on the harness to drive progress towards that goal", ja: "大きなゴールに向けてループを回し、前へ進める役目はハーネスに任せる" },
    loop: [
      { by: "agent", does: { en: "Audit the goal and how it is measured", ja: "ゴールと、その測り方を点検する" } },
      { by: "agent", does: { en: "Look at metrics and open tasks", ja: "指標と未完了のタスクを見る" } },
      { by: "agent", does: { en: "Add tasks that are missing", ja: "足りないタスクを加える" } },
      { by: "agent", does: { en: "Do one task, and ask people for review", ja: "タスクを1つ進め、人にレビューを頼む" } },
    ],
    backTo: 0,
    writes: { en: "Agents.", ja: "エージェントです。" },
    reading: "asked",
    reads: { en: "The definition does not say. In his first version the agent asks people for a review.", ja: "定義では触れていませんが、最初の版ではエージェントが人にレビューを頼みます。" },
    drives: { en: "A goal with numbers to measure it, such as how many users adopt a feature. The agent finds the tasks itself.", ja: "「ある機能を何人が使い始めたか」のように、数字で測れるゴールです。タスクはエージェントが自分で見つけます。" },
    drivesShort: { en: "A measured goal", ja: "測れるゴール" },
  },
];

export const account = (id: AccountId): Account => ACCOUNTS.find((a) => a.id === id)!;
