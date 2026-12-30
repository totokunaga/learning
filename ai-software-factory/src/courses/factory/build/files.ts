import type { Bi } from "../../../i18n";
import answer from "../../../../example/answer.mjs?raw";
import claude from "../../../../example/claude.ts?raw";
import gates from "../../../../example/gates.ts?raw";
import realRun from "../../../../example/real-run.txt?raw";
import run from "../../../../example/run.ts?raw";
import start from "../../../../example/sandbox/booking.ts?raw";
import spec from "../../../../example/spec.md?raw";
import cases from "../example/booking.ts?raw";
import pipeline from "../example/pipeline.ts?raw";

/** A line worth reading first. `find` is text that only that line contains, and a test checks it. */
export type Mark = { find: string; note: Bi };

export type SourceFile = { path: string; source: string; what: Bi; marks: readonly Mark[] };

/** The real files of the runnable factory, in reading order. */
export const FILES: readonly SourceFile[] = [
  {
    path: "example/spec.md",
    source: spec,
    what: { en: "The work order. A person writes it, and the agent gets its full text.", ja: "作業指示書です。人が書き、エージェントには全文を渡します。" },
    marks: [
      { find: "Risk: low", note: { en: "A person sets the risk. With high, the factory never merges by itself.", ja: "リスクは人が決めます。highにすると、ファクトリーが自動でマージすることはありません。" } },
      { find: "- Out of", note: { en: "What not to build. This is the fourth sentence from the \"Specs and context\" lesson.", ja: "何を作らないかを書いた行です。「仕様とコンテキスト」のレッスンに出てきた、4つ目の文にあたります。" } },
    ],
  },
  {
    path: "example/sandbox/booking.ts",
    source: start,
    what: {
      en: "The starting code. run.ts copies this folder, plus the visible tests, to a temporary folder where the agent works.",
      ja: "出発点のコードです。run.tsがこのフォルダと見えるテストを一時フォルダにコピーし、エージェントはそこで作業します。",
    },
    marks: [{ find: "throw new", note: { en: "The agent replaces this line.", ja: "エージェントは、この行を書き換えます。" } }],
  },
  {
    path: "src/courses/factory/example/pipeline.ts",
    source: pipeline,
    what: {
      en: "The factory itself, a loop of build, check, and decide. It knows nothing about Claude Code, so this page can run it too.",
      ja: "ファクトリーの本体で、「作る、調べる、決める」を繰り返します。Claude Codeに関わる処理は入っていないので、このページでも動かせます。",
    },
    marks: [
      { find: "for (let attempt", note: { en: "The loop ends after a fixed number of attempts, whatever happens.", ja: "ループは、何が起きても、決まった回数の試行で終わります。" } },
      { find: "if (!failed)", note: { en: "Every gate passed. A low-risk change merges, and a high-risk one goes to a person.", ja: "すべてのゲートに合格した場合です。低リスクならマージし、高リスクなら人に引き継ぎます。" } },
      { find: "return gate.report", note: { en: "An open gate sends back each failure. A sealed gate sends back only its name.", ja: "openのゲートは失敗の内容をすべて返しますが、sealedのゲートは自分の名前だけを返します。" } },
    ],
  },
  {
    path: "src/courses/factory/example/booking.ts",
    source: cases,
    what: {
      en: "The visible tests and the holdout, and the three scripted versions from the last lesson. The agent gets a copy of VISIBLE and nothing else from this file.",
      ja: "見えるテストと隠しシナリオ、それに前のレッスンに出てきた3つのバージョンが入っています。このうち、エージェントが受け取るのはVISIBLEのコピーだけです。",
    },
    marks: [
      { find: "VISIBLE: readonly", note: { en: "Copied to the agent's folder as tests.json.", ja: "tests.jsonとして、エージェントのフォルダにコピーされます。" } },
      { find: "HOLDOUT: readonly", note: { en: "Never copied. The agent's file tools cannot leave its own folder.", ja: "エージェントには一度もコピーしません。また、エージェントのファイル用の道具は、エージェントのフォルダの外には届きません。" } },
    ],
  },
  {
    path: "example/gates.ts",
    source: gates,
    what: {
      en: "The two gates. They run the agent's code in a separate process, because nobody has checked that code yet.",
      ja: "2つのゲートです。エージェントのコードはまだだれも確かめていないので、別のプロセスで動かします。",
    },
    marks: [
      { find: "spawnSync(\"node\"", note: { en: "With --permission, Node blocks writing files, starting programs, and using the network.", ja: "--permissionをつけると、Nodeはファイルへの書き込み、ほかのプログラムの起動、ネットワークの利用を止めます。" } },
      { find: "env: { PATH", note: { en: "The code gets no other settings from your machine, such as API keys.", ja: "APIキーなど、あなたのマシンのほかの設定はコードに渡しません。" } },
      { find: "timeout: TIMEOUT_MS", note: { en: "An endless loop is stopped after 2 seconds and counts as a failure.", ja: "無限ループは2秒で止め、失敗として数えます。" } },
    ],
  },
  {
    path: "example/answer.mjs",
    source: answer,
    what: {
      en: "The only file that loads the agent's code. It receives questions and prints answers. The gate keeps the right answers to itself.",
      ja: "エージェントのコードを読み込むのは、このファイルだけです。問題を受け取って答えを出力しますが、正解を持っているのはゲートの側だけです。",
    },
    marks: [{ find: "console.log(JSON.stringify", note: { en: "The agent's code runs here, once per case.", ja: "エージェントのコードは、ここでケースごとに1回ずつ動きます。" } }],
  },
  {
    path: "example/claude.ts",
    source: claude,
    what: {
      en: "The adapter for a real agent. It starts Claude Code once per attempt and passes on the spec and the last feedback.",
      ja: "本物のエージェントとつなぐ部分です。試行のたびにClaude Codeを1回起動し、仕様と直前のフィードバックを渡します。",
    },
    marks: [
      { find: "const TOOLS", note: { en: "Three tools and no shell, so the agent cannot run commands.", ja: "道具は3つだけです。シェルがないので、エージェントはコマンドを実行できません。" } },
      { find: "\"--restricted\"", note: { en: "Keeps the file tools inside the agent's folder, and ignores your personal settings.", ja: "ファイル用の道具をエージェントのフォルダの中に閉じこめ、あなたの個人設定も読み込まないようにします。" } },
      { find: "\"--max-budget-usd\"", note: { en: "Claude Code stops when its own estimate of the cost reaches 30 cents. It can go slightly over.", ja: "Claude Codeは、自分で見積もった費用が30セントに達すると止まります。ただし、少しだけこえることもあります。" } },
    ],
  },
  {
    path: "example/run.ts",
    source: run,
    what: { en: "The command you type. It puts the other files together and prints what happened.", ja: "あなたが実行するコマンドです。ほかのファイルを組み合わせて動かし、何が起きたかを表示します。" },
    marks: [
      { find: "const agent = dryRun", note: { en: "The dry run swaps the agent for a script. Everything after this line stays the same.", ja: "お試し実行では、エージェントを台本に取り替えます。この行より後は、どちらも同じです。" } },
      { find: "const result = await runFactory", note: { en: "The same runFactory that this page uses, with room for three attempts.", ja: "このページで使っているものと同じrunFactoryで、試行は3回までできます。" } },
    ],
  },
  {
    path: "example/real-run.txt",
    source: realRun,
    what: { en: "What one real run printed, and the code that Claude Code wrote.", ja: "本物のエージェントで1回動かしたときの出力と、Claude Codeが書いたコードです。" },
    marks: [
      { find: "4 turns", note: { en: "The agent says that it could not run the tests. The gates did that.", ja: "エージェントは、テストを動かせなかったと報告しています。代わりにテストを動かしたのはゲートです。" } },
      { find: "Every gate", note: { en: "It passed at the first attempt.", ja: "1回目の試行で合格しました。" } },
    ],
  },
];

/** The line number, from 0, where each mark sits. */
export const markLines = (f: SourceFile): readonly number[] => {
  const lines = f.source.split("\n");
  return f.marks.map((m) => lines.findIndex((l) => l.includes(m.find)));
};
