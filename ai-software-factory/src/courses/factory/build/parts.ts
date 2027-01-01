import type { Bi } from "../../../i18n";

export type Part = {
  name: Bi;
  /** Where the runnable example has this part. */
  example: Bi;
  /** What a team would use for its own repository. */
  team: Bi;
  /** What can go wrong until this part exists. */
  stops: Bi;
};

/** The parts of a factory in the order to build them. Each one stops a trouble that the parts before it let through. */
export const PARTS: readonly Part[] = [
  {
    name: { en: "One spec, one agent, one gate", ja: "仕様1つ、エージェント1つ、ゲート1つ" },
    example: { en: "spec.md, claude.ts, and the tests gate", ja: "spec.md、claude.ts、testsのゲート" },
    team: { en: "One small ticket, a coding agent, and the tests you already have", ja: "小さなチケット1件、コーディングエージェント、いまあるテスト" },
    stops: { en: "Code that fails its own tests gets merged.", ja: "テストに落ちるコードがマージされる。" },
  },
  {
    name: { en: "A loop with limits", ja: "上限つきのループ" },
    example: { en: "runFactory, with 3 attempts and a token limit", ja: "runFactory。試行は3回まで、トークンにも上限" },
    team: { en: "CI failures go back to the agent. Stripe calls a person after two rounds of CI.", ja: "CIの失敗をエージェントに返します。Stripeでは、CIを2回動かしたら人を呼びます。" },
    stops: { en: "A stuck agent spends money all night.", ja: "行きづまったエージェントが、一晩中お金を使い続ける。" },
  },
  {
    name: { en: "A sealed holdout", ja: "封をした隠しシナリオ" },
    example: { en: "HOLDOUT, which run.ts never copies to the agent", ja: "HOLDOUT。run.tsはエージェントにコピーしません" },
    team: { en: "Scenarios in a repository that the agent cannot open", ja: "エージェントが開けないリポジトリに置いたシナリオ" },
    stops: { en: "Code that only looks right to the tests gets merged.", ja: "テストに通るだけのコードがマージされる。" },
  },
  {
    name: { en: "A sandbox for every run", ja: "実行ごとのサンドボックス" },
    example: { en: "Temporary folders, no shell, and node --permission", ja: "一時フォルダ、シェルなし、node --permission" },
    team: { en: "A fresh container or virtual machine with no access to live systems. Stripe aims to have one ready in 10 seconds.", ja: "本番環境に触れない、新しいコンテナか仮想マシン。Stripeは10秒以内に用意することを目標にしています。" },
    stops: { en: "Code that nobody has read finds your keys or deletes your files.", ja: "だれも読んでいないコードが、鍵を見つけたりファイルを消したりする。" },
  },
  {
    name: { en: "A risk rule", ja: "リスクのルール" },
    example: { en: "The Risk line in spec.md", ja: "spec.mdのRiskの行" },
    team: { en: "A list of paths, such as payments and logins, that always need a reviewer", ja: "支払いやログインなど、必ずレビュアーが見る場所の一覧" },
    stops: { en: "A change to payments goes live and nobody looked at it.", ja: "支払いの変更が、だれも見ないまま公開される。" },
  },
  {
    name: { en: "Small releases, monitoring, and rollback", ja: "小さなリリース、監視、ロールバック" },
    example: { en: "Not in the example. It stops where a pull request would open.", ja: "例にはありません。プルリクエストを開く手前で終わります。" },
    team: { en: "An alarm on the error rate, and one command that brings back the last version", ja: "エラーの割合を見張る警報と、1つ前の版に戻すコマンド" },
    stops: { en: "A bug that every check missed stays live for days.", ja: "すべてのチェックをすりぬけたバグが、何日も本番に残る。" },
  },
];
