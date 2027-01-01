import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { advise, ITEMS, sameItems, TEAMS, VERDICTS, type Item, type TeamId, type Verdict } from "./readiness";

const TEAM: Record<TeamId, Bi> = {
  weekend: { en: "Weekend project", ja: "週末の個人開発" },
  startup: { en: "New startup", ja: "できたばかりの会社" },
  slow: { en: "Team with slow tests", ja: "テストが遅いチーム" },
  ready: { en: "Team with years of tests", ja: "テストを積み上げてきたチーム" },
};

/** What to tick, and what to do next while it is missing. */
const ITEM: Record<Item, { have: Bi; next: Bi }> = {
  repetitive: {
    have: { en: "The same kind of well-defined task comes back every week.", ja: "内容のはっきりした、同じ種類の作業が毎週ある。" },
    next: {
      en: "Use a coding agent that already exists, and read each change yourself. Write down the tasks that come back every week. If the list stays short, you do not need a factory.",
      ja: "すでにあるコーディングエージェントを使い、変更は1つずつ自分で読みましょう。あわせて、毎週繰り返す作業をリストに書きとめておきます。リストが短いままなら、ファクトリーは必要ありません。",
    },
  },
  tests: {
    have: { en: "When our tests pass, we are willing to release.", ja: "テストに合格したら、そのまま公開してもよいと思える。" },
    next: {
      en: "Pick the feature that would hurt most if it broke. Write tests for it until you would release on a pass alone. Without them, the line cannot tell good work from bad.",
      ja: "壊れたらいちばん困る機能を1つ選び、合格しただけで公開してもよいと思えるまで、テストを書きましょう。テストがないと、ラインは良い仕事と悪い仕事を見分けられません。",
    },
  },
  specs: {
    have: { en: "We write down what to build and how to check it before we start.", ja: "作り始める前に、何を作るかと、どう確かめるかを書いている。" },
    next: {
      en: "Write your next five tasks as work orders. Say what to build, what to leave alone, and how to check the result. See where a teammate has to ask you a question.",
      ja: "次の5つの作業を、作業指示書として書いてみましょう。何を作るか、何に触らないか、結果をどう確かめるかを書きます。そして仲間に読んでもらい、どこで質問が出るかを見ましょう。",
    },
  },
  isolation: {
    have: { en: "An agent can work on a machine that cannot reach customer data or the live system.", ja: "顧客データや本番環境につながらないマシンで、エージェントを動かせる。" },
    next: {
      en: "Set up a machine with a copy of the code, made-up data, and no passwords. Limit its network to the addresses it needs.",
      ja: "コードの写しと架空のデータだけを置き、パスワードは置かないマシンを用意します。ネットワークも、必要なアドレスだけにつながるようにします。",
    },
  },
  review: {
    have: { en: "Somebody has time to read the changes.", ja: "変更を読む時間のある人がいる。" },
    next: {
      en: "Find the reading time first, such as an hour a day for one person. Until then, more changes would only make the queue longer.",
      ja: "まず、「1人が1日1時間」のように、読む時間を確保しましょう。それまでは、変更を増やしても待ち行列が長くなるだけです。",
    },
  },
  fast: {
    have: { en: "The checks finish in minutes, not hours.", ja: "チェックが数時間ではなく、数分で終わる。" },
    next: {
      en: "Build a small factory in which a person merges every change. Meanwhile, run the quick checks first and split the slow ones, because the agent waits for them on every attempt.",
      ja: "小さなファクトリーを作り、マージはすべて人が行います。そのあいだに、速いチェックを先に動かし、遅いチェックは分割するようにしましょう。エージェントは、試行のたびにチェックが終わるのを待つからです。",
    },
  },
  rollback: {
    have: { en: "We can undo a release in minutes, and an alarm tells us when something breaks.", ja: "公開したものを数分で元に戻せる。何か壊れたら、警報で気づける。" },
    next: {
      en: "Build a small factory in which a person merges every change. Meanwhile, practice a rollback and set an alarm on errors. Nothing should merge by itself before both work.",
      ja: "小さなファクトリーを作り、マージはすべて人が行います。そのあいだに、ロールバックを練習し、エラーの警報も用意しましょう。両方がうまく動くまでは、どの変更も自動でマージしてはいけません。",
    },
  },
};

const VERDICT: Record<Verdict, { icon: string; short: Bi; title: Bi }> = {
  "use-tool": { icon: "🧰", short: { en: "Use a tool", ja: "既存の道具" }, title: { en: "Use an existing tool.", ja: "すでにある道具を使いましょう。" } },
  "not-yet": { icon: "🧱", short: { en: "Not yet", ja: "まだ早い" }, title: { en: "Do not build one yet.", ja: "まだ作らないでおきましょう。" } },
  trial: { icon: "🔎", short: { en: "Small trial", ja: "小さく試す" }, title: { en: "Try a small one, and read every change.", ja: "小さく試し、変更はすべて読みましょう。" } },
  build: { icon: "🏭", short: { en: "Build", ja: "作る" }, title: { en: "Build one for one kind of work.", ja: "1種類の作業にしぼって、1つ作りましょう。" } },
};

const READY: Bi = {
  en: "Give it the most repetitive low-risk task you have. For the first month, read every change and record the four numbers below. Then let that one kind merge by itself, if the numbers hold.",
  ja: "リスクの低い作業のうち、いちばん繰り返しの多いものを任せます。最初の1か月は、変更をすべて読み、下の4つの数字を記録しましょう。数字が悪くならなければ、その種類だけを自動でマージします。",
};

export function Checklist() {
  const t = useT();
  const [has, setHas] = useState<ReadonlySet<Item>>(TEAMS[0]!.has);
  const { verdict, next } = advise(has);
  const toggle = (i: Item) => {
    const s = new Set(has);
    if (!s.delete(i)) s.add(i);
    setHas(s);
  };

  return (
    <div className="adopt-check">
      <div className="adopt-teams">
        {TEAMS.map((team) => {
          const on = sameItems(team.has, has);
          return (
            <button key={team.id} type="button" aria-pressed={on} className={on ? "adopt-team on" : "adopt-team"} onClick={() => setHas(team.has)}>
              {t(TEAM[team.id])}
            </button>
          );
        })}
      </div>

      <div className="adopt-items">
        {ITEMS.map((i) => (
          <button key={i} type="button" role="checkbox" aria-checked={has.has(i)} className={`adopt-item${has.has(i) ? " on" : ""}${i === next ? " next" : ""}`} onClick={() => toggle(i)}>
            <span className="adopt-box" aria-hidden>
              {has.has(i) ? "✓" : ""}
            </span>
            <span>{t(ITEM[i].have)}</span>
          </button>
        ))}
      </div>

      <ol className="adopt-path">
        {VERDICTS.map((v) => (
          <li key={v} className={v === verdict ? "adopt-stop on" : "adopt-stop"} aria-current={v === verdict ? "step" : undefined}>
            {v === verdict && <motion.span layoutId="adopt-here" className="adopt-here" transition={{ type: "spring", stiffness: 260, damping: 28 }} />}
            <span className="adopt-stop-icon" aria-hidden>
              {VERDICT[v].icon}
            </span>
            <span className="adopt-stop-name">{t(VERDICT[v].short)}</span>
          </li>
        ))}
      </ol>

      <div className="adopt-advice" aria-live="polite">
        <div className="adopt-advice-title">{t(VERDICT[verdict].title)}</div>
        <p>
          <strong>
            <T en="Next step." ja="次の一歩。" />
          </strong>{" "}
          {t(next ? ITEM[next].next : READY)}
        </p>
      </div>
      <p className="adopt-note">
        <T
          en="The checklist is this course's summary of the practices in the earlier lessons. It has not been tested as a way to predict success."
          ja="このチェックリストは、これまでのレッスンで見たやり方を、このコースがまとめたものです。成功を予測できるかどうかは、確かめられていません。"
        />
      </p>
    </div>
  );
}
