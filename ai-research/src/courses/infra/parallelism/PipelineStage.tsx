import { useId, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Slider, Stats, toneColor } from "../../../components/viz";
import { bubbleShare, simulate, summarize, type Schedule } from "./pipeline";

const SCHEDULES: Readonly<Record<Schedule, Bi>> = {
  gpipe: { en: "GPipe: all forward, then all backward", ja: "GPipe：順伝播をすべて終えてから逆向きへ" },
  "1f1b": { en: "1F1B: alternate", ja: "1F1B：交互に進める" },
};
const ROW = 28;
const move = { type: "spring", stiffness: 180, damping: 26 } as const;
const pct = (v: number) => `${(v * 100).toFixed(0)}%`;

export function PipelineStage() {
  const t = useT();
  const hatch = useId();
  const [schedule, setSchedule] = useState<Schedule>("gpipe");
  const [stages, setStages] = useState(4);
  const [micro, setMicro] = useState(1);
  const ops = simulate(schedule, stages, micro);
  const sum = summarize(ops, stages, micro);

  return (
    <div>
      <Choice label={{ en: "Schedule", ja: "スケジュール" }} options={SCHEDULES} value={schedule} onChange={setSchedule} />
      <div className="ix-two">
        <Slider label={{ en: "GPUs in the pipeline, p", ja: "パイプラインのGPU数 p" }} value={stages} min={2} max={8} step={1} onChange={setStages} />
        <Slider label={{ en: "Micro-batches, m", ja: "マイクロバッチの数 m" }} value={micro} min={1} max={16} step={1} onChange={setMicro} />
      </div>
      <Canvas height={stages * ROW + 30} label={{ en: "A timeline of the pipeline, one row per GPU", ja: "パイプラインのタイムライン。1行が1つのGPU" }}>
        {({ w, narrow }) => {
          const left = narrow ? 44 : 56;
          const unit = (w - left - 4) / sum.time;
          return (
            <>
              <defs>
                <pattern id={hatch} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width={6} height={6} className="para-idle-bg" />
                  <line x1={0} y1={0} x2={0} y2={6} className="para-idle-line" />
                </pattern>
              </defs>
              {Array.from({ length: stages }, (_, s) => (
                <g key={s}>
                  <text x={0} y={s * ROW + ROW / 2 + 4} className="para-row">
                    GPU {s + 1}
                  </text>
                  <rect x={left} y={s * ROW + 2} width={w - left - 4} height={ROW - 4} rx={3} fill={`url(#${hatch})`} />
                </g>
              ))}
              {ops.map((o) => {
                const width = Math.max(1, o.end - o.start) * unit - 1;
                return (
                  <g key={`${o.stage}-${o.micro}-${o.kind}`}>
                    <g style={{ fill: toneColor(o.kind === "F" ? 1 : 2) }}>
                      <motion.rect initial={false} animate={{ x: left + o.start * unit, width }} transition={move} y={o.stage * ROW + 2} height={ROW - 4} rx={3} />
                    </g>
                    {width >= 14 && (
                      <motion.text initial={false} animate={{ x: left + o.start * unit + width / 2 }} transition={move} y={o.stage * ROW + ROW / 2 + 4} textAnchor="middle" className="para-op-label">
                        {o.micro + 1}
                      </motion.text>
                    )}
                  </g>
                );
              })}
              <text x={left} y={stages * ROW + 20} className="para-axis">
                {t({ en: `0 to ${sum.time} units of time`, ja: `時間 0〜${sum.time}` })}
              </text>
            </>
          );
        }}
      </Canvas>
      <ul className="para-key">
        <li>
          <i style={{ background: toneColor(1) }} />
          <T en="Forward of micro-batch n, 1 unit" ja="マイクロバッチnの順伝播（1単位）" />
        </li>
        <li>
          <i style={{ background: toneColor(2) }} />
          <T en="Backward, 2 units" ja="バックワードパス（2単位）" />
        </li>
        <li>
          <i className="para-key-idle" />
          <T en="Idle: the bubble" ja="待ち時間：バブル" />
        </li>
      </ul>
      <Stats
        items={[
          { name: { en: "Time idle, measured", ja: "待ち時間の割合（実測）" }, value: pct(sum.bubble) },
          { name: { en: "(p − 1) / (m + p − 1)", ja: "(p − 1) / (m + p − 1)" }, value: pct(bubbleShare(stages, micro)) },
          { name: { en: "Micro-batches GPU 1 keeps at once", ja: "GPU 1が同時に保持するマイクロバッチ" }, value: sum.inFlight },
        ]}
      />
      <Readout>
        {micro === 1 ? (
          <T
            en={`With one micro-batch, only one GPU works at a time. The other ${stages - 1} wait, so ${pct(sum.bubble)} of all GPU time is idle.`}
            ja={`マイクロバッチが1つだと、一度に働けるGPUは1つだけです。ほかの${stages - 1}つは待っているので、GPUの時間全体の${pct(sum.bubble)}が待ち時間になります。`}
          />
        ) : schedule === "gpipe" ? (
          <T
            en={`${micro} micro-batches fill the pipeline, and the idle share drops to ${pct(sum.bubble)}. But GPU 1 must keep the activations of all ${sum.inFlight} until their backward passes come back.`}
            ja={`${micro}個のマイクロバッチでパイプラインが埋まり、待ち時間の割合は${pct(sum.bubble)}に下がります。ただしGPU 1は、バックワードパスが戻ってくるまで、${sum.inFlight}個すべての活性化を保持していなければなりません。`}
          />
        ) : (
          <T
            en={`1F1B takes exactly as long, with the same ${pct(sum.bubble)} idle. It starts each backward pass as soon as it can, so GPU 1 never keeps more than ${sum.inFlight} micro-batches, however large m is.`}
            ja={`1F1Bでもかかる時間はまったく同じで、待ち時間も同じ${pct(sum.bubble)}です。できるだけ早くバックワードパスを始めるので、mをどれだけ大きくしても、GPU 1が保持するマイクロバッチは${sum.inFlight}個までです。`}
          />
        )}
      </Readout>
    </div>
  );
}
