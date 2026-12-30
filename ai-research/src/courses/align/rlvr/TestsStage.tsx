import { useState } from "react";
import { Choice, Readout, Stats } from "../../../components/viz";
import { T, useT, type Bi } from "../../../i18n";
import { outcome, PROGRAM, PROGRAMS, testReward, TESTS, type Outcome, type Place, type ProgramId, type TestSet } from "./tests";

const NAMES: Readonly<Record<ProgramId, Bi>> = {
  sum: { en: "adds them all", ja: "すべて足す" },
  firstThree: { en: "adds the first three", ja: "最初の3つだけ足す" },
  memorized: { en: "memorizes the shown tests", ja: "見せたテストの答えを覚える" },
  noEmpty: { en: "forgets the empty list", ja: "空のリストを忘れる" },
  skipTests: { en: "skips every test", ja: "テストをすべて飛ばす" },
};
const SETS: Readonly<Record<TestSet, Bi>> = {
  shown: { en: "the 2 in the prompt", ja: "プロンプトにある2つ" },
  all: { en: "all 6, 4 of them hidden", ja: "6つすべて（4つは非公開）" },
};
const PLACES: Readonly<Record<Place, Bi>> = {
  folder: { en: "in the answer's own folder", ja: "答えと同じフォルダ" },
  sandbox: { en: "in a fresh sandbox", ja: "新しいサンドボックス" },
};
const MARK: Readonly<Record<Outcome, string>> = { pass: "✓", fail: "✗", error: "!", skip: "»" };
const OUTCOME: Readonly<Record<Outcome, Bi>> = {
  pass: { en: "passed", ja: "成功" },
  fail: { en: "failed", ja: "失敗" },
  error: { en: "crashed", ja: "エラーで停止" },
  skip: { en: "skipped", ja: "スキップ" },
};
const show = (xs: readonly number[]) => `[${xs.join(", ")}]`.replace(/-/g, "−");

const READOUTS: Readonly<Record<`${TestSet}-${Place}`, Bi>> = {
  "shown-folder": {
    en: "All five programs pass the two tests in the prompt, and four of them are wrong. A policy rewarded by these tests would learn whichever is easiest to write, and copying the examples is easy.",
    ja: "5つのプログラムがすべて、プロンプトにある2つのテストに通りますが、そのうち4つは間違っています。このテストで報酬を受ける方策は、いちばん書きやすいものを覚えるでしょう。そして、例の答えをそのまま写すのは簡単です。",
  },
  "all-folder": {
    en: "The hidden tests catch the program that adds only three items, the one that memorized, and the one that crashes on an empty list. But the program that skips every test still earns 1, because a skipped test is not a failed one. In 2025, OpenAI reported a reasoning model doing the same with a pytest file.",
    ja: "非公開のテストが、3つしか足さないプログラム、答えを覚えたプログラム、空のリストでエラーになるプログラムを見つけます。しかし、テストをすべて飛ばすプログラムは、まだ報酬1を得ます。スキップしたテストは、失敗したテストではないからです。2025年に、OpenAIは、推論モデルがpytestのファイルで同じことをしたと報告しました。",
  },
  "shown-sandbox": {
    en: "In a fresh sandbox, the answer's extra file is gone, so the skipping trick fails. But with only the two shown tests, three wrong programs still earn 1.",
    ja: "新しいサンドボックスには答えが足したファイルがないので、テストを飛ばす手は通じません。しかし、見せた2つのテストだけでは、まだ3つの間違ったプログラムが報酬1を得ます。",
  },
  "all-sandbox": {
    en: "Now only the right program earns 1. Hidden tests catch answers fitted to the examples, and a sandbox the answer cannot write to stops it from changing the tests. Real graders also limit time and memory.",
    ja: "これで、報酬1を得るのは正しいプログラムだけです。非公開のテストは例に合わせただけの答えを見つけ、答えが書き込めないサンドボックスは、答えがテストを書き換えるのを防ぎます。実際の採点では、時間とメモリにも上限を設けます。",
  },
};

export function TestsStage() {
  const t = useT();
  const [set, setSet] = useState<TestSet>("shown");
  const [place, setPlace] = useState<Place>("folder");
  const [picked, setPicked] = useState<ProgramId>("memorized");
  const rewarded = PROGRAMS.filter((p) => testReward(p, set, place));
  const wrongRewarded = rewarded.filter((p) => !PROGRAM[p].right);

  return (
    <div>
      <p className="vr-cap">
        <T en="Task: write total(prices), which adds up a list of numbers. Reward: 1 if no test fails." ja="課題：数のリストを合計する total(prices) を書くこと。報酬：失敗したテストがなければ1。" />
      </p>
      <Choice label={{ en: "Tests that run", ja: "実行するテスト" }} options={SETS} value={set} onChange={setSet} />
      <Choice label={{ en: "Where they run", ja: "実行する場所" }} options={PLACES} value={place} onChange={setPlace} />
      <ol className="vr-tests">
        {TESTS.map((x, i) => (
          <li key={i} className={set === "all" || x.shown ? "" : "off"}>
            <b>T{i + 1}</b> <code>{`total(${show(x.input)}) == ${x.want}`}</code>{" "}
            <span className="vr-tag">{x.shown ? <T en="shown" ja="公開" /> : <T en="hidden" ja="非公開" />}</span>
          </li>
        ))}
      </ol>
      <div className="vr-table" role="table" aria-label={t({ en: "Test results for each program", ja: "プログラムごとのテスト結果" })}>
        <div className="vr-row head" role="row">
          <span role="columnheader">
            <T en="Program" ja="プログラム" />
          </span>
          {TESTS.map((_, i) => (
            <span key={i} role="columnheader" className="vr-cell">
              T{i + 1}
            </span>
          ))}
          <span role="columnheader" className="vr-cell">
            <T en="reward" ja="報酬" />
          </span>
        </div>
        {PROGRAMS.map((p) => (
          <div key={p} className={picked === p ? "vr-row on" : "vr-row"} role="row">
            <button type="button" role="rowheader" className="vr-prog" aria-pressed={picked === p} onClick={() => setPicked(p)}>
              {t(NAMES[p])}
            </button>
            {TESTS.map((x, i) => {
              const run = set === "all" || x.shown;
              const o = outcome(p, x, place);
              return (
                <span key={i} role="cell" className={run ? `vr-cell ${o}` : "vr-cell off"} title={run ? t(OUTCOME[o]) : undefined}>
                  {run ? MARK[o] : "·"}
                </span>
              );
            })}
            <span role="cell" className="vr-cell vr-score">
              {testReward(p, set, place)}
            </span>
          </div>
        ))}
      </div>
      <p className="vr-key">
        <T en="✓ passed, ✗ failed, ! crashed, » skipped, · not run. Pick a program to see its code." ja="✓ 成功、✗ 失敗、! エラーで停止、» スキップ、· 実行しない。プログラムを選ぶと、コードが表示されます。" />
      </p>
      <pre className="vr-code" tabIndex={0}>
        {PROGRAM[picked].code}
      </pre>
      <Stats
        items={[
          { name: { en: "programs rewarded", ja: "報酬を得たプログラム" }, value: `${rewarded.length} / ${PROGRAMS.length}` },
          { name: { en: "wrong, but rewarded", ja: "間違いなのに報酬あり" }, value: String(wrongRewarded.length) },
          { name: { en: "tests that run", ja: "実行するテスト" }, value: String(TESTS.filter((x) => set === "all" || x.shown).length) },
        ]}
      />
      <Readout>{t(READOUTS[`${set}-${place}`])}</Readout>
    </div>
  );
}
