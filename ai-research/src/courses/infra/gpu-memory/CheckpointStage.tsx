import { useState } from "react";
import { motion } from "motion/react";
import { T, type Bi } from "../../../i18n";
import { Canvas, PlayerControls, Plot, Readout, Slider, Stats, percent, plural, toneColor, usePlayer } from "../../../components/viz";
import { memoryCurve, schedule, summarize, type Phase } from "./checkpoint";

const LAYERS = 16;
const PHASES: Readonly<Record<Phase, Bi>> = {
  forward: { en: "forward", ja: "順伝播" },
  recompute: { en: "forward again", ja: "もう一度順伝播" },
  backward: { en: "backward", ja: "バックワードパス" },
};
const ALL = schedule(LAYERS, 1);
const ALL_SUM = summarize(ALL);
const ALL_CURVE = memoryCurve(ALL);
const slide = { type: "spring", stiffness: 220, damping: 26 } as const;

/** Where the boxes go: one row of 16, or two rows of 8 on a phone. */
function rowLayout(w: number) {
  const perRow = w < 480 ? LAYERS / 2 : LAYERS;
  const gap = w < 480 ? 4 : 5;
  const size = Math.min(40, (w - gap * (perRow - 1)) / perRow);
  const pitch = 18 + size + 16;
  const at = (i: number) => ({ x: ((i - 1) % perRow) * (size + gap), y: 18 + Math.floor((i - 1) / perRow) * pitch });
  return { size, at, height: (LAYERS / perRow) * pitch };
}

/** The inputs of the 16 layers as boxes. A filled box is in memory. A flag marks a checkpoint. */
function LayerRow({ held, checkpoints, layer, phase }: { held: readonly number[]; checkpoints: readonly number[]; layer: number; phase: Phase }) {
  return (
    <div className="gmem-row">
      <p className="ix-cap">
        <T en={`Now: layer ${layer}, ${PHASES[phase].en}`} ja={`いま：${layer}層目、${PHASES[phase].ja}`} />
      </p>
      <Canvas height={(w) => rowLayout(w).height} label={{ en: "The inputs of 16 layers, with the ones in memory filled", ja: "16層の入力。メモリにあるものを塗りつぶしている" }}>
        {({ w }) => {
          const { size, at } = rowLayout(w);
          const here = at(layer);
          return (
            <>
              {Array.from({ length: LAYERS }, (_, k) => k + 1).map((i) => {
                const on = held.includes(i);
                const mark = checkpoints.includes(i);
                const { x, y } = at(i);
                return (
                  <g key={i}>
                    {mark && <path d={`M${x + 2} ${y - 4} v-12 l9 4 l-9 4`} className="gmem-flag" />}
                    <g style={{ fill: on ? toneColor(4) : "transparent", stroke: on ? toneColor(4) : "var(--muted)" }}>
                      <rect x={x} y={y} width={size} height={size} rx={4} strokeWidth={mark ? 2.5 : 1.2} strokeDasharray={on ? undefined : "3 3"} />
                    </g>
                    <text x={x + size / 2} y={y + size / 2 + 4} textAnchor="middle" className={on ? "gmem-num on" : "gmem-num"}>
                      {i}
                    </text>
                  </g>
                );
              })}
              <motion.g initial={false} animate={{ x: here.x + size / 2, y: here.y + size + 3 }} transition={slide}>
                <path d="M0 0 l-6 9 h12 z" className="gmem-arrow" />
              </motion.g>
            </>
          );
        }}
      </Canvas>
      <p className="ix-note">
        <T en="A filled box is a layer input in memory. A flag marks a checkpoint." ja="塗りつぶした箱は、メモリにある層の入力です。旗はチェックポイントを表します。" />
      </p>
    </div>
  );
}

export function CheckpointStage() {
  const [every, setEvery] = useState(4);
  const steps = schedule(LAYERS, every);
  const sum = summarize(steps);
  const player = usePlayer(steps.length, 450);
  const step = steps[player.i]!;
  const extra = (sum.time - ALL_SUM.time) / ALL_SUM.time;

  return (
    <div>
      <Slider
        label={{ en: "A checkpoint every k layers, k =", ja: "k層ごとにチェックポイント、k =" }}
        value={every}
        min={1}
        max={LAYERS}
        step={1}
        onChange={(v) => {
          setEvery(v);
          player.go(0);
        }}
      />
      <LayerRow held={step.held} checkpoints={step.checkpoints} layer={step.layer} phase={step.phase} />
      <Plot
        x={[0, 64]}
        y={[0, 17]}
        height={220}
        xLabel={{ en: "Time, in forward steps of one layer", ja: "時間（1層の順伝播を1とする）" }}
        yLabel={{ en: "Layer inputs in memory", ja: "メモリにある層の入力の数" }}
        label={{ en: "Memory over one training step, with and without checkpoints", ja: "1回の学習ステップの間のメモリ。チェックポイントありとなし" }}
        series={[
          { id: "all", name: { en: "Keep every input", ja: "すべての入力を保持" }, tone: 1, dashed: true, y: ALL_CURVE },
          { id: "some", name: { en: `Checkpoint every ${every}`, ja: `${every}層ごとにチェックポイント` }, tone: 4, y: memoryCurve(steps) },
        ]}
      >
        {(f) => (
          <g className="gmem-cursor">
            <motion.line
              initial={false}
              animate={{ x1: f.x(step.start + step.duration / 2), x2: f.x(step.start + step.duration / 2) }}
              y1={f.top}
              y2={f.bottom}
              transition={slide}
            />
          </g>
        )}
      </Plot>
      <PlayerControls player={player} />
      <Stats
        items={[
          { name: { en: "Most inputs held at once", ja: "同時に持つ入力の最大数" }, value: `${sum.peak} / ${ALL_SUM.peak}` },
          { name: { en: "Layers run forward again", ja: "もう一度順伝播する層" }, value: sum.recomputed },
          { name: { en: "Extra time", ja: "増える時間" }, value: `+${percent(extra)}` },
        ]}
      />
      <Readout>
        {step.phase === "forward" ? (
          <T
            en={`Forward through layer ${step.layer}. ${step.checkpoints.includes(step.layer) ? "Its input is a checkpoint, so it stays." : "Its input is not a checkpoint, so it is dropped once the layer is done."} ${step.held.length} ${plural(step.held.length, "input")} in memory.`}
            ja={`${step.layer}層目の順伝播です。${step.checkpoints.includes(step.layer) ? "この入力はチェックポイントなので保持します。" : "この入力はチェックポイントではないので、層の計算が終わったら捨てます。"}メモリにある入力は${step.held.length}個です。`}
          />
        ) : step.phase === "recompute" ? (
          <T
            en={`The backward pass needs the inputs of this segment, which were dropped. Layer ${step.layer} runs forward again from the checkpoint to rebuild the input of layer ${step.layer + 1}. ${step.held.length} ${plural(step.held.length, "input")} in memory.`}
            ja={`バックワードパスにはこの区間の入力が必要ですが、すでに捨てています。そこで、チェックポイントから${step.layer}層目をもう一度順伝播し、${step.layer + 1}層目の入力を作り直します。メモリにある入力は${step.held.length}個です。`}
          />
        ) : (
          <T
            en={`Backward through layer ${step.layer}, which uses its input. After this, that input is no longer needed and is freed. ${step.held.length} ${plural(step.held.length, "input")} in memory.`}
            ja={`${step.layer}層目のバックワードパスで、この層の入力を使います。終わるとその入力は不要になるので、解放します。メモリにある入力は${step.held.length}個です。`}
          />
        )}
      </Readout>
    </div>
  );
}
