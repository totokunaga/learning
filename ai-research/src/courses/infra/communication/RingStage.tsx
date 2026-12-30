import { useState } from "react";
import { motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, PlayerControls, Readout, Stats, percent, toneColor, usePlayer } from "../../../components/viz";
import { gradients, ringAllReduce } from "./ring";

type Count = "3" | "4" | "5";
const COUNTS: Readonly<Record<Count, Bi>> = { "3": { en: "3", ja: "3" }, "4": { en: "4", ja: "4" }, "5": { en: "5", ja: "5" } };
const PHASES = {
  start: { en: "Start", ja: "開始" },
  "reduce-scatter": { en: "Reduce-scatter", ja: "Reduce-Scatter" },
  "all-gather": { en: "All-gather", ja: "All-Gather" },
} as const satisfies Record<string, Bi>;

export function RingStage() {
  const t = useT();
  const [count, setCount] = useState<Count>("4");
  const n = Number(count);
  const data = gradients(n);
  const frames = ringAllReduce(data);
  const player = usePlayer(frames.length, 1400);
  const frame = frames[player.i]!;
  const sent = player.i;
  const sums = data[0]!.map((_, c) => data.reduce((s, r) => s + r[c]!, 0));

  return (
    <div>
      <Choice
        label={{ en: "GPUs in the ring", ja: "リングのGPU数" }}
        options={COUNTS}
        value={count}
        onChange={(v) => {
          setCount(v);
          player.go(0);
        }}
      />
      <p className="ix-cap">
        {t(PHASES[frame.phase])}
        {frame.step > 0 && ` ${frame.step} / ${n - 1}`}
      </p>
      <Canvas height={n * 58 + 56} label={{ en: "Each GPU's array, cut into one chunk per GPU", ja: "各GPUの配列。GPUの数だけのチャンクに切ってある" }} maxWidth={620}>
        {({ w, narrow }) => {
          const left = narrow ? 70 : 92;
          const cw = Math.min(64, (w - left - 8) / n - 6);
          const ch = 40;
          const x = (c: number) => left + c * (cw + 6);
          const y = (g: number) => 34 + g * 58;
          return (
            <>
              {/* "chunk 1" is too wide for a narrow column, so a narrow screen names the row once and numbers the columns. */}
              {narrow && (
                <text x={28} y={14} textAnchor="middle" className="comm-chunk">
                  {t({ en: "chunk", ja: "チャンク" })}
                </text>
              )}
              {range(n).map((c) => (
                <text key={c} x={x(c) + cw / 2} y={14} textAnchor="middle" className="comm-chunk">
                  {narrow ? c + 1 : t({ en: `chunk ${c + 1}`, ja: `チャンク${c + 1}` })}
                </text>
              ))}
              {range(n).map((g) => (
                <g key={g}>
                  <text x={narrow ? 28 : 40} y={y(g) + ch / 2 + 4} textAnchor="middle" className="comm-gpu">
                    GPU {g + 1}
                  </text>
                  {range(n).map((c) => {
                    const k = frame.counts[g]![c]!;
                    const done = k === n;
                    const sending = frame.sends.some((s) => s.to === g && s.chunk === c);
                    return (
                      <g key={c}>
                        <g style={{ fill: `color-mix(in srgb, ${toneColor(1)} ${Math.round((k / n) * 70)}%, var(--panel-2))`, stroke: sending ? "var(--accent-2)" : done ? "var(--text)" : "var(--line)" }}>
                          <rect x={x(c)} y={y(g)} width={cw} height={ch} rx={5} strokeWidth={sending ? 2.5 : done ? 1.6 : 1} />
                        </g>
                        <text x={x(c) + cw / 2} y={y(g) + 18} textAnchor="middle" className={done ? "comm-val done" : "comm-val"}>
                          {frame.values[g]![c]}
                        </text>
                        {range(n).map((d) => (
                          <circle key={d} cx={x(c) + cw / 2 + (d - (n - 1) / 2) * 7} cy={y(g) + 31} r={2.4} className={d < k ? "comm-dot on" : "comm-dot"} />
                        ))}
                      </g>
                    );
                  })}
                </g>
              ))}
              {frame.sends.map((s) => {
                const cx = x(s.chunk) + cw / 2;
                const draw = { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.6 } } as const;
                if (s.to !== 0)
                  return (
                    <g key={`${player.i}-${s.from}`} className="comm-send">
                      <motion.path d={`M${cx} ${y(s.from) + ch} L ${cx} ${y(s.to) - 2}`} {...draw} markerEnd="url(#comm-head)" />
                    </g>
                  );
                /** The last GPU sends to the first: an arrow leaves the bottom row and another enters the top row. */
                return (
                  <g key={`${player.i}-${s.from}`}>
                    <g className="comm-send">
                      <motion.path d={`M${cx} ${y(s.from) + ch} L ${cx} ${y(s.from) + ch + 14}`} {...draw} markerEnd="url(#comm-head)" />
                      <motion.path d={`M${cx} ${y(0) - 13} L ${cx} ${y(0) - 2}`} {...draw} markerEnd="url(#comm-head)" />
                    </g>
                    <text x={cx} y={y(s.from) + ch + 28} textAnchor="middle" className="comm-chunk">
                      {t({ en: "to GPU 1", ja: "GPU 1へ" })}
                    </text>
                  </g>
                );
              })}
              <defs>
                <marker id="comm-head" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 z" className="comm-head-mark" />
                </marker>
              </defs>
            </>
          );
        }}
      </Canvas>
      <p className="ix-note">
        <T
          en="The dots in a chunk count how many GPUs' numbers it already includes. An outlined chunk has just been received. Arrows run to the next GPU in the ring, and the last GPU sends to the first."
          ja="チャンクの中の点は、そのチャンクにすでに何台分のGPUの数が入っているかを表します。枠が光っているチャンクは、いま受け取ったものです。矢印はリングの次のGPUへ向かい、最後のGPUは最初のGPUへ送ります。"
        />
      </p>
      <PlayerControls player={player} />
      <Stats
        items={[
          { name: { en: "Chunks each GPU has sent", ja: "各GPUが送ったチャンク" }, value: `${sent} / ${2 * (n - 1)}` },
          { name: { en: "As a share of its array", ja: "自分の配列に対する割合" }, value: percent(sent / n) },
          { name: { en: "If every GPU sent everything to every other", ja: "全GPUが全部を互いに送ると" }, value: percent(n - 1) },
        ]}
      />
      <Readout>
        {frame.phase === "start" ? (
          <T
            en={`Each of ${n} GPUs has its own gradient, cut into ${n} chunks. Every GPU needs the sums: ${sums.join(", ")}.`}
            ja={`${n}台のGPUがそれぞれ自分の勾配を持ち、それを${n}個のチャンクに切ってあります。すべてのGPUが必要とするのは、その合計 ${sums.join("、")} です。`}
          />
        ) : frame.phase === "reduce-scatter" ? (
          <T
            en={`Every GPU sends one chunk to its neighbor, which adds it to its own. All ${n} links work at once, each carrying one chunk.${frame.step === n - 1 ? " Now each GPU holds one chunk that includes all GPUs." : ""}`}
            ja={`どのGPUも、チャンクを1つ隣のGPUへ送り、受け取った側はそれを自分のチャンクに足します。${n}本のリンクが同時に、それぞれ1チャンクずつ運びます。${frame.step === n - 1 ? "これで、どのGPUも、全GPUの数が入ったチャンクを1つずつ持ちました。" : ""}`}
          />
        ) : (
          <T
            en={`The finished chunks travel around the ring, and each GPU copies what it receives.${player.i === frames.length - 1 ? ` Done: every GPU has ${sums.join(", ")}, after sending ${2 * (n - 1)} chunks, which is ${((2 * (n - 1)) / n).toFixed(2)} times its array.` : ""}`}
            ja={`完成したチャンクがリングを回り、各GPUは受け取ったものをそのままコピーします。${player.i === frames.length - 1 ? `完了です。どのGPUも ${sums.join("、")} を持っています。各GPUが送ったのは${2 * (n - 1)}チャンクで、自分の配列の${((2 * (n - 1)) / n).toFixed(2)}倍です。` : ""}`}
          />
        )}
      </Readout>
    </div>
  );
}
