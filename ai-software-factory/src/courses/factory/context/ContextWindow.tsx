import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { DOCS, session, STEPS, TASKS, type DocId, type Mode, type Session, type StepId, type TaskId } from "./window";

const MODES: Readonly<Record<Mode, Bi>> = {
  manual: { en: "One huge AGENTS.md", ja: "巨大なAGENTS.mdを1つ" },
  map: { en: "A short map", ja: "短い地図" },
};

const TASK_LABEL: Readonly<Record<TaskId, Bi>> = {
  rule: { en: "Fix the booking rule", ja: "予約のルールを直す" },
  mail: { en: "Reword the confirmation email", ja: "確認メールの文面を変える" },
  search: { en: "Speed up a slow search", ja: "遅い検索を速くする" },
};

const DOC_LABEL: Readonly<Record<DocId, Bi>> = {
  booking: { en: "Booking rules", ja: "予約のルール" },
  style: { en: "Code style", ja: "コードの書き方" },
  database: { en: "Database", ja: "データベース" },
  payments: { en: "Payments", ja: "支払い" },
  email: { en: "Email", ja: "メール" },
  release: { en: "Releases", ja: "リリース手順" },
  "on-call": { en: "On-call duty", ja: "障害対応の当番" },
  history: { en: "Past decisions", ja: "過去の決定" },
};

const STEP_LABEL: Readonly<Record<StepId, Bi>> = {
  spec: { en: "Read the spec", ja: "仕様を読む" },
  code: { en: "Read the code", ja: "コードを読む" },
  write: { en: "Write a first version", ja: "最初の版を書く" },
  test: { en: "Run the tests", ja: "テストを動かす" },
  failure: { en: "Read the failures", ja: "失敗の内容を読む" },
  fix: { en: "Fix the code", ja: "コードを直す" },
  retest: { en: "Run the tests again", ja: "もう一度テストを動かす" },
  summary: { en: "Write the pull request", ja: "プルリクエストを書く" },
};

type Part = "map" | "needed" | "unneeded" | "work" | "free";
const PARTS: readonly { id: Part; label: Bi }[] = [
  { id: "map", label: { en: "the map", ja: "地図" } },
  { id: "needed", label: { en: "docs for this task", ja: "この作業に必要な文書" } },
  { id: "unneeded", label: { en: "docs for other tasks", ja: "ほかの作業の文書" } },
  { id: "work", label: { en: "the agent's work", ja: "エージェントの作業" } },
  { id: "free", label: { en: "free", ja: "空き" } },
];

function story(mode: Mode, done: number, s: Session): Bi {
  if (s.lost.length > 0)
    return {
      en: `The window is full. The text from the first ${s.lost.length} steps is gone, and that includes the spec. The agent has to read it again, or carry on without it.`,
      ja: `コンテキストがいっぱいになり、仕様を含む最初の${s.lost.length}ステップの内容が消えました。そのため、エージェントは仕様を読み直すか、仕様なしで作業を続けることになります。`,
    };
  if (done === STEPS.length)
    return {
      en: `The task is done and nothing was lost. ${s.free} thousand tokens are still free.`,
      ja: `何も失わずに作業が終わりました。しかも、まだ${s.free}千トークン空いています。`,
    };
  return mode === "manual"
    ? {
        en: `${s.unneeded} thousand tokens went to subjects this task does not touch, before any work began.`,
        ja: `作業を始める前から、この作業に関係のない話題に${s.unneeded}千トークンを使っています。`,
      }
    : {
        en: "The agent read the map, then opened the one doc that this task needs.",
        ja: "エージェントはまず地図を読み、それから、この作業に必要な文書を1つだけ開きました。",
      };
}

export function ContextWindow() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("manual");
  const [task, setTask] = useState<TaskId>("rule");
  const [done, setDone] = useState(0);
  const s = session(mode, task, done);

  return (
    <div>
      <div className="ctx-pills" role="radiogroup" aria-label={t({ en: "Instructions", ja: "指示の書き方" })}>
        <span className="ctx-pills-label">
          <T en="Instructions" ja="指示の書き方" />
        </span>
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={m === mode} className={m === mode ? "ctx-pill on" : "ctx-pill"} onClick={() => setMode(m)}>
            {t(MODES[m])}
          </button>
        ))}
      </div>
      <div className="ctx-pills" role="radiogroup" aria-label={t({ en: "Task", ja: "作業" })}>
        <span className="ctx-pills-label">
          <T en="Task" ja="作業" />
        </span>
        {(Object.keys(TASK_LABEL) as TaskId[]).map((id) => (
          <button key={id} type="button" role="radio" aria-checked={id === task} className={id === task ? "ctx-pill on" : "ctx-pill"} onClick={() => setTask(id)}>
            {t(TASK_LABEL[id])}
          </button>
        ))}
      </div>

      <div className="ctx-window-title">
        <T en="What fills the context window, 100 thousand tokens" ja="10万トークンのコンテキストウィンドウの中身" />
      </div>
      <div className="ctx-window" role="img" aria-label={t(story(mode, done, s))}>
        {PARTS.map((p) => (
          <motion.div key={p.id} className={`ctx-part ${p.id}`} initial={false} animate={{ width: `${s[p.id]}%` }} transition={{ type: "spring", stiffness: 200, damping: 30 }}>
            {s[p.id] >= 6 && <span>{s[p.id]}</span>}
          </motion.div>
        ))}
      </div>
      <div className="ctx-legend">
        {PARTS.map((p) => (
          <span key={p.id} className={s[p.id] > 0 ? undefined : "none"}>
            <i className={`ctx-part ${p.id}`} />
            {t(p.label)}
          </span>
        ))}
      </div>

      <div className="ctx-lists">
        <div>
          <div className="ctx-list-title">
            <T en="Docs" ja="文書" />
          </div>
          <ul className="ctx-chips">
            {DOCS.map((d) => {
              const state = d.id === TASKS[task] ? "needed" : mode === "manual" ? "unneeded" : "unread";
              return (
                <li key={d.id} className={`ctx-chip ${state}`}>
                  {t(DOC_LABEL[d.id])}
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <div className="ctx-list-title">
            <T en="Steps" ja="ステップ" />
          </div>
          <ol className="ctx-chips">
            {STEPS.map((step, i) => {
              const state = s.lost.includes(step.id) ? "lost" : i < done ? "kept" : "ahead";
              return (
                <li key={step.id} className={`ctx-chip ${state}`}>
                  {t(STEP_LABEL[step.id])}
                  {state === "lost" && <span className="ctx-chip-lost">{t({ en: "lost", ja: "消えた" })}</span>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <p className="ctx-story" aria-live="polite">
        {t(story(mode, done, s))}
      </p>
      <div className="controls">
        <button type="button" className="btn primary" disabled={done === STEPS.length} onClick={() => setDone(done + 1)}>
          <T en="Next step" ja="次のステップ" /> ▶
        </button>
        <button type="button" className="btn" disabled={done === 0} onClick={() => setDone(0)}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <p className="ctx-note">
        <T
          en="All sizes are made up, and real windows are often larger. This demo deletes the oldest steps. Real tools usually replace them with a short summary, which leaves out details."
          ja="大きさはどれも架空の数字で、実際のコンテキストウィンドウはもっと大きいことがよくあります。また、このデモでは古いステップをそのまま消しますが、実際のツールはたいてい、短い要約に置き換えます。ただし、要約すると細かい内容は抜け落ちます。"
        />
      </p>
    </div>
  );
}
