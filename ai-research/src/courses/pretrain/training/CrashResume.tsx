import { useMemo, useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, plural, toneColor, useTicker } from "../../../components/viz";
import { BASE } from "../shared/run";
import { SAVE_COST, story, type Keep } from "./crash";
import "../shared/pretrain.css";

const KEEPS: Readonly<Record<Keep, Bi>> = {
  all: { en: "Weights, AdamW state, and step", ja: "重み、AdamWの状態、ステップ数" },
  weights: { en: "Weights only", ja: "重みだけ" },
};
/** Time steps the cursor moves per tick. */
const SPEED = 5;

export function CrashResume() {
  const t = useT();
  const [every, setEvery] = useState(50);
  const [keep, setKeep] = useState<Keep>("all");
  const [crashAfter, setCrashAfter] = useState<number | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const clean = useMemo(() => story(every, keep, null), [every, keep]);
  const s = useMemo(() => (crashAfter === null ? clean : story(every, keep, crashAfter)), [clean, every, keep, crashAfter]);
  const playing = cursor !== null && cursor < s.total;
  useTicker(playing, 40, () => setCursor((c) => Math.min((c ?? 0) + SPEED, s.total)));
  const at = cursor ?? s.total;
  const stepNow = (() => {
    const first = s.pieces[0]!;
    const i = first.findIndex(([time]) => time > at);
    return i < 0 ? first.length : i;
  })();
  const canCrash = playing && crashAfter === null && stepNow > 0 && stepNow < BASE.steps - 1;
  const width = Math.max(clean.total, s.total, BASE.steps);
  const visible = s.pieces.map((p) => p.filter(([time]) => time <= at));

  return (
    <div>
      <div className="controls">
        <Slider label={{ en: "Save a checkpoint every", ja: "チェックポイントを保存する間隔" }} value={every} min={10} max={300} step={10} format={(v) => t({ en: `${v} steps`, ja: `${v}ステップ` })} onChange={setEvery} />
      </div>
      <Choice label={{ en: "A checkpoint holds", ja: "チェックポイントの中身" }} options={KEEPS} value={keep} onChange={setKeep} />
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setCrashAfter(null);
            setCursor(0);
          }}
        >
          <T en="Start the run" ja="学習を始める" />
        </button>
        <button type="button" className="btn tr-crash" disabled={!canCrash} onClick={() => setCrashAfter(stepNow)}>
          <T en="Crash now" ja="今すぐクラッシュさせる" />
        </button>
      </div>
      <Plot
        x={[0, width]}
        y={[1.8, 3.6]}
        height={250}
        xLabel={{ en: "Time spent, in steps", ja: "かかった時間（ステップ単位）" }}
        yLabel={{ en: "Training loss, smoothed", ja: "学習データの損失（平滑化）" }}
        label={{ en: "Loss against time for a run with checkpoints and a crash", ja: "チェックポイントとクラッシュのある学習の、時間と損失" }}
        series={[{ id: "ideal", name: { en: "no crash, no saving", ja: "クラッシュも保存もなし" }, tone: 1, y: clean.pieces[0]!.map(([, v], i) => [i + 1, v] as const), dashed: true }]}
      >
        {(f) => (
          <>
            <g style={{ stroke: toneColor(2) }} fill="none">
              {visible.map((p, i) => (
                <path key={i} d={f.path(p)} strokeWidth={2.4} clipPath={f.clip} />
              ))}
            </g>
            <g style={{ stroke: toneColor(4) }}>
              {s.saves
                .filter((time) => time <= at)
                .map((time) => (
                  <line key={time} x1={f.x(time)} x2={f.x(time)} y1={f.bottom} y2={f.bottom - 9} strokeWidth={2} />
                ))}
            </g>
            {s.crash && s.crash.time <= at && (
              <g>
                <line className="viz-grid" x1={f.x(s.crash.time)} x2={f.x(s.crash.time)} y1={f.top} y2={f.bottom} strokeDasharray="3 3" />
                <text x={f.x(s.crash.time)} y={f.top + 14} textAnchor="middle" fontWeight={800} style={{ fill: "var(--bad)" }}>
                  ✕
                </text>
              </g>
            )}
          </>
        )}
      </Plot>
      <div className="tr-key">
        <span>
          <i style={{ background: toneColor(2) }} /> <T en="this run" ja="今回の学習" />
        </span>
        <span>
          <i className="dashed" style={{ color: toneColor(1) }} /> <T en="no crash, no saving" ja="クラッシュも保存もなし" />
        </span>
        <span>
          <i className="tick" style={{ background: toneColor(4) }} /> <T en={`a save, ${SAVE_COST} steps of time each`} ja={`保存（1回につき${SAVE_COST}ステップ分の時間）`} />
        </span>
        <span>
          <b style={{ color: "var(--bad)" }}>✕</b> <T en="crash" ja="クラッシュ" />
        </span>
      </div>
      <Stats
        items={[
          { name: { en: "Time spent saving", ja: "保存にかかった時間" }, value: s.saves.filter((time) => time <= at).length * SAVE_COST },
          { name: { en: "Steps lost in the crash", ja: "クラッシュで失ったステップ" }, value: s.crash && s.crash.time <= at ? s.redone : "–" },
          { name: { en: "Total time", ja: "かかった時間の合計" }, value: !playing ? `${s.total} (${BASE.steps} + ${s.total - BASE.steps})` : "–" },
        ]}
      />
      <Readout>
        {cursor === null ? (
          <T en="Start the run, then press Crash now at any moment." ja="学習を始めて、好きなときに「今すぐクラッシュさせる」を押しましょう。" />
        ) : playing && !s.crash ? (
          <T en={`Training, step ${stepNow} of ${BASE.steps}. Press Crash now whenever you like.`} ja={`学習中です（${BASE.steps}ステップ中${stepNow}ステップ目）。好きなときにクラッシュさせましょう。`} />
        ) : !s.crash ? (
          <T
            en={`No crash this time. Saving every ${every} steps still cost ${s.saving} steps of time.`}
            ja={`今回はクラッシュしませんでした。それでも、${every}ステップごとの保存に${s.saving}ステップ分の時間がかかりました。`}
          />
        ) : s.crash.back === 0 ? (
          <T
            en={`The run crashed after step ${s.crash.step}, before its first checkpoint, so it had to start over from the beginning.`}
            ja={`${s.crash.step}ステップ目のあと、最初のチェックポイントより前にクラッシュしたので、最初からやり直すしかありませんでした。`}
          />
        ) : keep === "all" ? (
          <T
            en={`The run crashed after step ${s.crash.step} and went back to the checkpoint of step ${s.crash.back}, so ${s.redone} ${plural(s.redone, "step was", "steps were")} done twice. After that, the loss follows the run without a crash exactly, because the checkpoint holds everything the next step needs.`}
            ja={`${s.crash.step}ステップ目のあとでクラッシュし、${s.crash.back}ステップ目のチェックポイントに戻ったので、${s.redone}ステップをやり直しました。そのあとの損失は、クラッシュしなかった場合とぴったり同じです。次のステップに必要なものが、すべてチェックポイントに入っているからです。`}
          />
        ) : (
          <T
            en={`The run went back to the weights of step ${s.crash.back}, but the step count was lost. So the schedule started over with warmup and the full learning rate, the data started from the first batch, and the run needed all ${BASE.steps} steps again.`}
            ja={`${s.crash.back}ステップ目の重みには戻れましたが、ステップ数が失われました。そのため、スケジュールはウォームアップと最大の学習率からやり直しになり、データも最初のバッチから読み直して、${BASE.steps}ステップすべてをもう一度行うことになりました。`}
          />
        )}
      </Readout>
    </div>
  );
}
