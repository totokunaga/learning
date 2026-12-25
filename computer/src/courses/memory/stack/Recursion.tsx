import { useMemo, useState } from "react";
import { Stage, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { CodeListing } from "../layout/CodeListing";
import { describe } from "./describe";
import { FACT_LINES, factSource, factTrace, replay } from "./machine";
import { StackView } from "./StackView";

export const CAPACITY = 16;
const NO_LINES: ReadonlySet<number> = new Set();
const BASE_LINE: ReadonlySet<number> = new Set([FACT_LINES.base]);

export function Recursion() {
  const t = useT();
  const [n, setN] = useState(4);
  const [baseCase, setBaseCase] = useState(true);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const snaps = useMemo(() => replay(factTrace(n, baseCase), CAPACITY), [n, baseCase]);
  const last = snaps.length - 1;
  const snap = snaps[at]!;
  const crashed = snap.event?.kind === "overflow";

  useTicker(playing, 650, () => {
    const next = Math.min(at + 1, last);
    setAt(next);
    if (next === last) setPlaying(false);
  });

  const restart = () => {
    setPlaying(false);
    setAt(0);
  };

  const start: Bi = {
    en: `Press Run to call fact(${n}). Our toy stack has ${CAPACITY} slots, one value each. Every frame takes 2 slots: its return address and one variable, r in main or n in fact. So ${CAPACITY / 2} frames fit.`,
    ja: `「実行」を押して fact(${n}) を呼びましょう。このおもちゃのスタックには、値を1つずつ入れる枠が${CAPACITY}個あります。フレームは1つにつき2枠使います。戻りアドレスと、変数1つ（main なら r、fact なら n）です。だから、フレームは${CAPACITY / 2}個まで入ります。`,
    fr: `Appuyez sur Lancer pour appeler fact(${n}). Notre pile jouet a ${CAPACITY} cases, une valeur par case. Chaque cadre prend 2 cases : son adresse de retour et une variable, r dans main ou n dans fact. ${CAPACITY / 2} cadres y tiennent donc.`,
  };

  return (
    <Stage
      title={{ en: "Recursion and stack overflow", ja: "再帰とスタックオーバーフロー", fr: "Récursivité et débordement de pile" }}
      hint={{
        en: "Run it for a small n, then try n = 8, which needs one more frame than the toy stack holds. Then delete the base case and run it again.",
        ja: "小さい n で実行してから、n = 8 を試しましょう。n = 8 では、おもちゃのスタックに入る数より、フレームが1つ多く必要です。次に、終了条件を消してもう一度実行してみましょう。",
        fr: "Lancez le programme avec un petit n, puis essayez n = 8, qui demande un cadre de plus que ce que la pile jouet peut contenir. Supprimez ensuite le cas de base et relancez.",
      }}
    >
      <div className="stack-split">
        <div className="stack-code">
          <CodeListing
            lines={factSource(n)}
            label={{ en: "A recursive factorial function in C", ja: "C言語で書いた、再帰で階乗を求める関数", fr: "Une fonction factorielle récursive en C" }}
            active={snap.line}
            struck={baseCase ? NO_LINES : BASE_LINE}
          />
          <div className="stack-knobs">
            <label className="stack-slider">
              <span className="mono">n = {n}</span>
              <input
                type="range"
                min={1}
                max={10}
                value={n}
                onChange={(e) => {
                  setN(Number(e.target.value));
                  restart();
                }}
                aria-label={t({ en: "The value of n", ja: "n の値", fr: "La valeur de n" })}
              />
            </label>
            <label className="stack-check">
              <input
                type="checkbox"
                checked={!baseCase}
                onChange={(e) => {
                  setBaseCase(!e.target.checked);
                  restart();
                }}
              />
              <T en={<>Delete the base case</>} ja={<>終了条件を消す</>} fr={<>Supprimer le cas de base</>} />
            </label>
          </div>
        </div>
        <StackView
          m={snap.m}
          event={snap.event}
          stepKey={at}
          rowH={20}
          guard
          label={{
            en: `The stack, with ${snap.m.frames.length} frames${crashed ? ", overflowed" : ""}`,
            ja: `フレームが${snap.m.frames.length}個あるスタック${crashed ? "。オーバーフローしています" : ""}`,
            fr: `La pile, avec ${snap.m.frames.length} cadres${crashed ? ", débordée" : ""}`,
          }}
        />
      </div>
      <p className={crashed ? "stack-say bad" : "stack-say"} aria-live="polite">
        <span className="stack-step">
          {t({ en: `${snap.m.sp} of ${CAPACITY} slots`, ja: `${CAPACITY}枠中${snap.m.sp}枠`, fr: `${snap.m.sp} cases sur ${CAPACITY}` })}
        </span>
        {t(snap.event ? describe(snap.event, true) : start)}
      </p>
      <div className="controls">
        <button
          className="btn primary"
          onClick={() => {
            if (at === last) setAt(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? t({ en: "⏸ Pause", ja: "⏸ 一時停止", fr: "⏸ Pause" }) : t({ en: "⏵ Run", ja: "⏵ 実行", fr: "⏵ Lancer" })}
        </button>
        <button
          className="btn"
          onClick={() => {
            setPlaying(false);
            setAt(Math.min(at + 1, last));
          }}
          disabled={at === last}
        >
          {t({ en: "Step", ja: "1手進める", fr: "Étape" })}
        </button>
        <button className="btn" onClick={restart} disabled={at === 0}>
          {t({ en: "Start over", ja: "最初から", fr: "Recommencer" })}
        </button>
      </div>
    </Stage>
  );
}
