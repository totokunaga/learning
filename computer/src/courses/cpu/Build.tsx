import { lazy, Suspense, useEffect, useReducer, useRef } from "react";
import { MotionConfig, motion } from "motion/react";
import { Callout, Stage } from "../../components/ui";
import { T, useT } from "../../i18n";
import { lessons } from ".";
import { START, STEPS, built, firstTry, options, play, type State, type Step } from "./build/game";
import "./Build.css";

const Workbench = lazy(() => import("./build/Workbench"));

/** Kept outside the component so a student who opens a lesson to review finds the build where they left it. */
let resume: State = START;

function ReviewLink({ step }: { step: Step }) {
  const t = useT();
  const n = lessons.findIndex((l) => l.id === step.lesson);
  const lesson = lessons[n]!;
  return (
    <a className="build-review" href={`#${lesson.id}`}>
      {t({ en: `Review lesson ${n + 1}: ${lesson.title.en}`, ja: `レッスン${n + 1}「${lesson.title.ja}」を復習する` })}
    </a>
  );
}

function Dots({ state }: { state: State }) {
  return (
    <ol className="build-dots" aria-hidden>
      {STEPS.map((s, i) => {
        const missed = state.missed.includes(s.part);
        const done = i < state.step || (i === state.step && state.placed);
        const kind = done ? (missed ? "miss" : "ok") : i === state.step ? (missed ? "now miss" : "now") : "";
        return <li key={s.part} className={`build-dot ${kind}`} />;
      })}
    </ol>
  );
}

export default function BuildPage() {
  const t = useT();
  const [state, dispatch] = useReducer(play, resume);
  const scene = useRef<HTMLDivElement>(null);
  const focus = useRef<HTMLElement | null>(null);
  const focusHere = (el: HTMLElement | null) => {
    focus.current = el;
  };
  const parts = built(state);
  const step = STEPS[state.step];
  const lastWrong = state.wrong.at(-1);

  useEffect(() => {
    resume = state;
  }, [state]);

  const move = (action: { type: "next" } | { type: "restart" }) => {
    dispatch(action);
    const top = scene.current;
    if (top && top.getBoundingClientRect().top < 0) {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      top.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
    requestAnimationFrame(() => focus.current?.focus({ preventScroll: true }));
  };

  const names = STEPS.filter((s) => parts.includes(s.part))
    .map((s) => t(s.name))
    .join(t({ en: ", ", ja: "、" }));
  const label = parts.length
    ? t({ en: `3D workbench with ${parts.length} parts: ${names}`, ja: `3Dの作業台。部品${parts.length}個：${names}` })
    : t({ en: "3D workbench, still empty", ja: "3Dの作業台。まだ何もありません" });

  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="You have now seen every layer of a CPU. Build one from memory. At each step, pick the next move. A right pick adds the part to your workbench. A wrong pick tells you why it fails and which lesson covers it."
          ja="これで、CPUのすべての層を見てきました。今度は、記憶を頼りにCPUを組み立ててみましょう。各ステップで、次にすることを選びます。正しく選ぶと、部品が作業台に加わります。まちがえると、その理由と、復習できるレッスンが表示されます。"
        />
      </p>

      <Stage
        title={{ en: "Build a CPU from sand", ja: "砂からCPUを組み立てる" }}
        hint={{
          en: "Drag the workbench to turn it. The newest part stands on the round stand, and earlier parts move to the shelf.",
          ja: "作業台はドラッグで回せます。いちばん新しい部品が丸い台の上に立ち、それまでの部品は棚に移ります。",
        }}
      >
        <div ref={scene} className="build-scene-wrap">
          <Suspense fallback={<div className="build-scene" />}>
            <Workbench parts={parts} label={label} />
          </Suspense>
        </div>

        {step ? (
          <div className="build-step">
            <div className="build-progress">
              <span className="build-count">
                {t({ en: `Step ${state.step + 1} of ${STEPS.length}`, ja: `ステップ ${state.step + 1} / ${STEPS.length}` })}
              </span>
              <Dots state={state} />
            </div>
            <p className="build-prompt" ref={focusHere} tabIndex={-1}>
              {t(step.prompt)}
            </p>
            <div className="build-options">
              {options(step, state.round).map((c) => {
                const wrong = state.wrong.includes(c);
                const status = state.placed ? (c === step.answer ? "right" : "dim") : wrong ? "wrong" : "";
                return (
                  <motion.button
                    key={c.label.en}
                    type="button"
                    className={`quiz-choice build-option ${status}`}
                    disabled={state.placed || wrong}
                    onClick={() => dispatch({ type: "pick", choice: c })}
                    whileTap={{ scale: 0.97 }}
                    animate={wrong ? { x: [0, -8, 8, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {t(c.label)}
                  </motion.button>
                );
              })}
            </div>
            <div aria-live="polite">
              {state.placed ? (
                <motion.div className="build-feedback right" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p>
                    <strong>{t({ en: "✅ Correct! ", ja: "✅ 正解！ " })}</strong>
                    {t(step.answer.why)}
                  </p>
                  <button type="button" className="btn primary" autoFocus onClick={() => move({ type: "next" })}>
                    {state.step === STEPS.length - 1
                      ? t({ en: "See your score", ja: "結果を見る" })
                      : t({ en: "Next step →", ja: "次のステップへ →" })}
                  </button>
                </motion.div>
              ) : (
                lastWrong && (
                  <motion.div
                    key={lastWrong.label.en}
                    className="build-feedback wrong"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <p>
                      <strong>{t({ en: "Not quite. ", ja: "おしい！ " })}</strong>
                      {t(lastWrong.why)}
                    </p>
                    <ReviewLink step={step} />
                  </motion.div>
                )
              )}
            </div>
          </div>
        ) : (
          <div className="build-finish">
            <h2 ref={focusHere} tabIndex={-1}>
              {t({ en: "Your CPU is built!", ja: "CPUが完成しました！" })}
            </h2>
            <p className="build-score">
              {t({
                en: `You got ${firstTry(state)} of ${STEPS.length} steps right on the first try.`,
                ja: `${STEPS.length}ステップのうち${firstTry(state)}ステップを、1回目で正解しました。`,
              })}
            </p>
            {state.missed.length ? (
              <>
                <p>{t({ en: "These steps took more than one try:", ja: "1回目でまちがえたステップです。" })}</p>
                <ul className="build-missed">
                  {STEPS.filter((s) => state.missed.includes(s.part)).map((s) => (
                    <li key={s.part}>
                      <span className="build-missed-name">{t(s.name)}</span>
                      <ReviewLink step={s} />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p>{t({ en: "A perfect build. You remembered every step.", ja: "完璧です。すべてのステップを覚えていました。" })}</p>
            )}
            <button type="button" className="btn primary" onClick={() => move({ type: "restart" })}>
              {t({ en: "Build again", ja: "もう一度組み立てる" })}
            </button>
          </div>
        )}
      </Stage>

      <Callout kind="idea">
        <p>
          <T
            en="A Review link opens the lesson that covers the step. Come back to this page from the sidebar, and your build is still here."
            ja="「復習する」のリンクを押すと、そのステップを学ぶレッスンが開きます。サイドバーからこのページに戻ると、組み立ての続きから始められます。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
