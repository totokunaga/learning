import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { SHAPES } from "../../../components/scene/shapes";
import { useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { CASE_LABEL } from "../context/CasePicture";
import type { CaseId } from "../example/booking";
import type { FactoryEvent, HandoffReason } from "../example/pipeline";
import { LIMITS, replay, SCRIPTS, type Frame, type RunId } from "./replay";

const RUN_LABEL: Readonly<Record<RunId, Bi>> = {
  "first-time": { en: "Right the first time", ja: "1回で合格" },
  "fixes-itself": { en: "Fixes itself", ja: "自分で直す" },
  stuck: { en: "Runs out of attempts", ja: "試行を使い切る" },
  "high-risk": { en: "High risk", ja: "高リスク" },
};
const RUNS = Object.keys(SCRIPTS) as RunId[];

const GATE_LABEL: Readonly<Record<string, Bi>> = {
  tests: { en: "Visible tests", ja: "見えるテスト" },
  holdout: { en: "Holdout", ja: "隠しシナリオ" },
};
const AGENT: Bi = { en: "Agent", ja: "エージェント" };

const REASON: Readonly<Record<HandoffReason, Bi>> = {
  "out-of-attempts": {
    en: "Three attempts failed, so the factory stops and calls a person. The spec may be unclear, or the task may be too hard for this agent.",
    ja: "3回の試行がすべて失敗したので、ファクトリーは止まり、人を呼びます。仕様があいまいなのかもしれませんし、このエージェントには難しすぎる作業なのかもしれません。",
  },
  "out-of-tokens": { en: "The token limit is used up, so the factory stops and calls a person.", ja: "トークンの上限に達したので、ファクトリーは止まり、人を呼びます。" },
  "high-risk": {
    en: "Every gate passed. The spec says that the risk is high, so a person makes the last decision.",
    ja: "すべてのゲートに合格しました。ただし、仕様に高リスクと書いてあるので、最後は人が決めます。",
  },
};

function headline(e: FactoryEvent): Bi {
  switch (e.kind) {
    case "built":
      return { en: `Attempt ${e.attempt}: code handed in`, ja: `試行${e.attempt}：コードを提出` };
    case "gate": {
      const gate = GATE_LABEL[e.gate]!;
      return e.failures.length ? { en: `${gate.en}: failed`, ja: `${gate.ja}：不合格` } : { en: `${gate.en}: passed`, ja: `${gate.ja}：合格` };
    }
    case "handoff":
      return { en: "Handed over to a person", ja: "人に引き継ぎ" };
    case "merged":
      return { en: "Merged", ja: "マージ" };
  }
}

function story(e: FactoryEvent): Bi {
  switch (e.kind) {
    case "built":
      return e.attempt === 1
        ? { en: "The agent read the spec and handed in its first version. Nobody has checked it yet.", ja: "エージェントが仕様を読み、最初のバージョンを提出しました。このコードは、まだだれも確かめていません。" }
        : { en: "The agent read the feedback and handed in a new version.", ja: "エージェントがフィードバックを読み、新しいバージョンを提出しました。" };
    case "gate":
      if (e.failures.length === 0) return { en: "Every case came out right, so the code moves on to the next station.", ja: "すべてのケースで正解だったので、コードは次の工程へ進みます。" };
      return e.gate === "holdout"
        ? {
            en: "You can see which scenario failed. The agent cannot. It hears two words, \"holdout failed\", and has to read the spec again.",
            ja: "どのシナリオで失敗したかは、あなたには見えますが、エージェントには見えません。伝わるのは「holdout failed」の2語だけなので、エージェントは仕様を読み直すことになります。",
          }
        : {
            en: "The agent may read these tests, so the factory tells it exactly which ones failed. The holdout does not run.",
            ja: "エージェントも読めるテストなので、どれに落ちたかをそのまま伝えます。なお、このとき隠しシナリオは動かしません。",
          };
    case "handoff":
      return REASON[e.reason];
    case "merged":
      return { en: "Every gate passed and the risk is low, so the change goes in with no person involved.", ja: "すべてのゲートに合格し、リスクも低いので、人の手を通さずにマージされます。" };
  }
}

type Station = "agent" | "tests" | "holdout" | "end";
const stationOf = (e: FactoryEvent): Station => (e.kind === "built" ? "agent" : e.kind === "gate" ? (e.gate as Station) : "end");
const toneOf = (e: FactoryEvent) => (e.kind === "gate" ? (e.failures.length ? "bad" : "good") : e.kind === "merged" ? "good" : e.kind === "handoff" ? "warn" : "busy");

const caseName = (id: string): Bi => CASE_LABEL[id as CaseId];

/** The code, or the feedback on it, gliding from station to station. */
function Moving({ id, shape, tone }: { id: string; shape: "box" | "mail" | "lock"; tone: string }) {
  return (
    <motion.span layoutId={id} className={`bld-moving ${tone}`} transition={{ duration: 0.7, ease: "easeInOut" }} aria-hidden>
      <svg viewBox="0 0 24 24">
        <path d={SHAPES[shape]} fill="currentColor" fillRule="evenodd" />
      </svg>
    </motion.span>
  );
}

export function Walkthrough() {
  const t = useT();
  const [replays, setReplays] = useState<ReadonlyMap<RunId, readonly Frame[]> | null>(null);
  const [run, setRun] = useState<RunId>("fixes-itself");
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    void Promise.all(RUNS.map(async (id) => [id, await replay(id)] as const)).then((all) => setReplays(new Map(all)));
  }, []);

  const frames = replays?.get(run);
  const frame = frames?.[at];
  const last = (frames?.length ?? 1) - 1;
  useTicker(playing && at < last, 3500, () => setAt(at + 1));
  const go = (to: number) => {
    setPlaying(false);
    setAt(to);
  };
  if (!frames || !frame) return null;

  const { event, failures } = frame;
  const here = stationOf(event);
  const end = event.kind === "handoff" ? { en: "A person", ja: "人" } : event.kind === "merged" ? { en: "Merged", ja: "マージ" } : { en: "Merge or a person", ja: "マージか人" };
  const stations: readonly (readonly [Station, Bi])[] = [["agent", AGENT], ["tests", GATE_LABEL.tests!], ["holdout", GATE_LABEL.holdout!], ["end", end]];

  return (
    <div>
      <div className="bld-pills" role="radiogroup" aria-label={t({ en: "Story", ja: "筋書き" })}>
        {RUNS.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === run}
            className={id === run ? "bld-pill on" : "bld-pill"}
            onClick={() => {
              setRun(id);
              go(0);
            }}
          >
            {t(RUN_LABEL[id])}
          </button>
        ))}
      </div>

      <ol className="bld-line-map">
        {stations.map(([id, label]) => (
          <li key={id}>
            <span className="bld-slot">
              {id === here && <Moving id="bld-code" shape="box" tone={toneOf(event)} />}
              {id === here && frame.told.length > 0 && <Moving id="bld-news" shape={frame.told.some((h) => CASE_LABEL[h as CaseId]) ? "mail" : "lock"} tone="warn" />}
            </span>
            <span className={id === here ? `bld-station here ${toneOf(event)}` : "bld-station"}>{t(label)}</span>
          </li>
        ))}
      </ol>

      <p className="bld-note bld-legend">
        <T
          en="The box is the code. The envelope is feedback that the agent can read in full. The lock is feedback that says only that the holdout failed."
          ja="箱はコードです。封筒は、エージェントが内容をすべて読めるフィードバックで、錠前は、隠しシナリオで不合格だったことだけを伝えるフィードバックです。"
        />
      </p>

      <div className="bld-meters mono">
        <span>
          <T en={`attempt ${frame.attempt} of ${LIMITS.attempts}`} ja={`試行 ${frame.attempt} / ${LIMITS.attempts}`} />
        </span>
        <span>
          <T
            en={`${frame.tokens.toLocaleString("en")} of ${LIMITS.tokens.toLocaleString("en")} tokens`}
            ja={`${frame.tokens.toLocaleString("en")} / ${LIMITS.tokens.toLocaleString("en")} トークン`}
          />
        </span>
        <span className="bld-meter" aria-hidden>
          <motion.span initial={false} animate={{ width: `${(frame.tokens / LIMITS.tokens) * 100}%` }} />
        </span>
      </div>

      <p className="bld-story" aria-live="polite">
        <strong>{t(headline(event))}</strong>
        <br />
        {t(story(event))}
      </p>

      <div className="bld-panels">
        <section>
          <div className="bld-panel-title">
            <T en="What the agent is told" ja="エージェントに伝わること" />
          </div>
          <ul>
            {event.kind === "built" && <li>{"spec.md"}</li>}
            {event.kind !== "built" && frame.told.length === 0 && (
              <li className="bld-none">
                <T en="Nothing new" ja="新しいことはなし" />
              </li>
            )}
            {frame.told.map((h) => (
              <li key={h} className="bld-heard">
                {CASE_LABEL[h as CaseId] ? t({ en: `Failed: ${caseName(h).en}`, ja: `不合格：${caseName(h).ja}` }) : <code>{h}</code>}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <div className="bld-panel-title">
            <T en="What a person can see" ja="人には見えること" />
          </div>
          {failures.length ? (
            <ul>
              {failures.map((f) => (
                <li key={f} className="bld-failure">
                  {t({ en: `Failed: ${caseName(f).en}`, ja: `不合格：${caseName(f).ja}` })}
                </li>
              ))}
            </ul>
          ) : (
            <p className="bld-none">
              <T en="No failures" ja="失敗はなし" />
            </p>
          )}
        </section>
      </div>
      <div className="bld-panel-title">
        <T en={`The code from attempt ${frame.attempt}`} ja={`試行${frame.attempt}のコード`} />
      </div>
      <pre className="bld-draft mono">{`canBook = ${frame.source}`}</pre>

      <div className="controls">
        <button type="button" className="btn" disabled={at === 0} onClick={() => go(at - 1)}>
          ◀ <T en="Back" ja="もどる" />
        </button>
        <button type="button" className="btn primary" disabled={at === last} onClick={() => go(at + 1)}>
          <T en="Next event" ja="次の出来事" /> ▶
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (at === last) setAt(0);
            setPlaying(at === last || !playing);
          }}
        >
          {playing && at < last ? <T en="Pause" ja="一時停止" /> : at === last ? <T en="Play again" ja="もう一度見る" /> : <T en="Play all" ja="続けて再生" />}
        </button>
        <span className="bld-steps mono">
          {at + 1} / {frames.length}
        </span>
      </div>
      <p className="bld-note">
        <T
          en="The agent here is a script that hands in prepared versions, and its token counts are made up. The loop, the gates, and the feedback are real. This page calls the same runFactory as the command line."
          ja="ここのエージェントは、用意しておいたバージョンを順に出すだけの台本で、トークン数も架空の数字です。一方、ループ、ゲート、フィードバックは本物で、このページはコマンドラインと同じrunFactoryを呼び出しています。"
        />
      </p>
    </div>
  );
}
