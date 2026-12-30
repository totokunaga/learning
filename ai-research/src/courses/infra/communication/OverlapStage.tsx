import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Stats, toneColor, ticks } from "../../../components/viz";
import { ASSUMED, timeline } from "./overlap";

type When = "overlap" | "after";
const WHEN: Readonly<Record<When, Bi>> = {
  overlap: { en: "During the backward pass", ja: "バックワードパスの途中で" },
  after: { en: "After the backward pass", ja: "バックワードパスのあとで" },
};
type Bucket = "mb1" | "mb6" | "mb25" | "mb100" | "mb400" | "all";
const BUCKETS: Readonly<Record<Bucket, Bi>> = {
  mb1: { en: "1 MB", ja: "1MB" },
  mb6: { en: "6.25 MB", ja: "6.25MB" },
  mb25: { en: "25 MB", ja: "25MB" },
  mb100: { en: "100 MB", ja: "100MB" },
  mb400: { en: "400 MB", ja: "400MB" },
  all: { en: "All 2.4 GB", ja: "2.4GB全部" },
};
const BUCKET_MB: Readonly<Record<Bucket, number>> = { mb1: 1, mb6: 6.25, mb25: 25, mb100: 100, mb400: 400, all: 2400 };
type Net = "fast" | "slow";
const NETS: Readonly<Record<Net, Bi>> = {
  fast: { en: "400 Gb/s", ja: "400Gb/s" },
  slow: { en: "100 Gb/s", ja: "100Gb/s" },
};
const LANE = 34;
const move = { type: "spring", stiffness: 170, damping: 26 } as const;
const ms = (s: number) => `${(s * 1000).toFixed(0)} ms`;

export function OverlapStage() {
  const t = useT();
  const [when, setWhen] = useState<When>("overlap");
  const [bucket, setBucket] = useState<Bucket>("mb25");
  const [net, setNet] = useState<Net>("fast");
  const setup = { ...ASSUMED, overlap: when === "overlap", bucketBytes: BUCKET_MB[bucket] * 1e6, bandwidth: net === "fast" ? 50e9 : 12.5e9 };
  const tl = timeline(setup);
  const hidden = (tl.backward + tl.comm - tl.step) / tl.comm;
  const span = Math.max(tl.step, 0.4);

  return (
    <div>
      <div className="ix-two">
        <Choice label={{ en: "Start the all-reduce", ja: "All-Reduceを始める" }} options={WHEN} value={when} onChange={setWhen} />
        <Choice label={{ en: "Network per GPU", ja: "GPUごとのネットワーク" }} options={NETS} value={net} onChange={setNet} />
      </div>
      <Choice label={{ en: "Bucket size", ja: "バケットの大きさ" }} options={BUCKETS} value={bucket} onChange={setBucket} />
      <Canvas height={2 * LANE + 64} label={{ en: "A timeline with the backward pass on one lane and the all-reduces on the other", ja: "バックワードパスと、All-Reduceを別々の列に描いたタイムライン" }}>
        {({ w, narrow }) => {
          const left = narrow ? 64 : 104;
          const right = w - 8;
          const x = (s: number) => left + (s / span) * (right - left);
          const lanes = [
            { y: 8, name: { en: "Compute", ja: "計算" } },
            { y: 8 + LANE + 8, name: { en: "Network", ja: "通信" } },
          ];
          const axis = 8 + 2 * LANE + 22;
          return (
            <>
              {lanes.map((l) => (
                <g key={l.y}>
                  <text x={0} y={l.y + LANE / 2 + 4} className="comm-gpu">
                    {t(l.name)}
                  </text>
                  <rect x={left} y={l.y} width={right - left} height={LANE} rx={4} className="comm-lane" />
                </g>
              ))}
              {tl.blocks.map((b) => {
                const y = b.lane === "compute" ? lanes[0]!.y : lanes[1]!.y;
                const width = Math.max(1, x(b.end) - x(b.start) - (b.lane === "compute" ? 1 : 0.5));
                return (
                  <g key={`${b.lane}-${b.index}`} style={{ fill: toneColor(b.lane === "compute" ? 1 : 3) }}>
                    <motion.rect initial={false} animate={{ x: x(b.start), width }} transition={move} y={y + 3} height={LANE - 6} rx={3} />
                  </g>
                );
              })}
              <g className="comm-step">
                <motion.line initial={false} animate={{ x1: x(tl.step), x2: x(tl.step) }} transition={move} y1={2} y2={axis - 12} />
              </g>
              {ticks([0, span], narrow ? 4 : 7).map((v) => (
                <text key={v} x={x(v)} y={axis + 4} textAnchor={x(v) > right - 16 ? "end" : "middle"} className="comm-tick">
                  {Math.round(v * 1000)}
                </text>
              ))}
              <text x={right} y={axis + 20} textAnchor="end" className="comm-tick">
                {t({ en: "milliseconds", ja: "ミリ秒" })}
              </text>
            </>
          );
        }}
      </Canvas>
      <ul className="comm-key">
        <li>
          <i style={{ background: toneColor(1) }} />
          <T en="Backward step of one layer, last layer first" ja="1層分のバックワードパス（最後の層から）" />
        </li>
        <li>
          <i style={{ background: toneColor(3) }} />
          <T en="All-reduce of one bucket" ja="1つのバケットのAll-Reduce" />
        </li>
        <li>
          <i className="comm-key-line" />
          <T en="End of the step" ja="ステップの終わり" />
        </li>
      </ul>
      <p className="ix-note">
        <T
          en="Assumed round numbers, not a measurement: 24 layers, each with 100 MB of gradients and 10 ms of backward compute, 64 GPUs in a ring, and 5 µs of latency per step of the ring."
          ja="計測値ではなく、仮に置いたきりのよい数です。24層で、各層の勾配は100MB、バックワードパスの計算は10ミリ秒です。GPUは64台でリングを作り、リングの1ステップのレイテンシは5マイクロ秒とします。"
        />
      </p>
      <Stats
        items={[
          { name: { en: "Backward pass", ja: "バックワードパス" }, value: ms(tl.backward) },
          { name: { en: `All-reduces (${tl.buckets})`, ja: `All-Reduce（${tl.buckets}回）` }, value: ms(tl.comm) },
          { name: { en: "Whole step", ja: "ステップ全体" }, value: ms(tl.step) },
          { name: { en: "Communication hidden", ja: "隠せた通信" }, value: `${Math.max(0, hidden * 100).toFixed(0)}%` },
        ]}
      />
      <Readout>
        {when === "after" ? (
          <T
            en={`The network sits idle for ${ms(tl.backward)} while the GPUs compute, and then the GPUs sit idle for ${ms(tl.comm)} while the network works. The step takes the sum.`}
            ja={`GPUが計算している${ms(tl.backward)}の間はネットワークが休み、そのあと、ネットワークが働く${ms(tl.comm)}の間はGPUが休みます。ステップには、その合計の時間がかかります。`}
          />
        ) : tl.comm > tl.backward ? (
          <T
            en={`The all-reduces need ${ms(tl.comm)}, more than the ${ms(tl.backward)} of backward compute, so no schedule can hide them. ${tl.buckets > 96 ? "Each bucket also pays the ring's latency, so tiny buckets add up." : "The network is the bottleneck: it needs more bandwidth, or fewer bytes."}`}
            ja={`All-Reduceには${ms(tl.comm)}かかり、バックワードパスの計算の${ms(tl.backward)}より長いので、どう並べても隠しきれません。${tl.buckets > 96 ? "しかも、バケットごとにリングのレイテンシがかかるので、小さすぎるバケットではそれが積み重なります。" : "ネットワークがボトルネックです。帯域幅を増やすか、送るバイトを減らす必要があります。"}`}
          />
        ) : tl.buckets === 1 ? (
          <T
            en="With one bucket for everything, the all-reduce can start only when the last gradient is ready, so nothing overlaps. Make the buckets smaller."
            ja="全部を1つのバケットにすると、最後の勾配ができるまでAll-Reduceを始められないので、何も重なりません。バケットを小さくしてみましょう。"
          />
        ) : (
          <T
            en={`Each bucket's all-reduce runs while the backward pass works on earlier layers. ${Math.max(0, hidden * 100).toFixed(0)}% of the communication is hidden. Only the all-reduces of the first layers, which finish last, still run after the backward pass.`}
            ja={`各バケットのAll-Reduceは、バックワードパスが前のほうの層を計算している間に進みます。通信の${Math.max(0, hidden * 100).toFixed(0)}%が隠れています。バックワードパスのあとまで残るのは、最後に終わる最初のほうの層のAll-Reduceだけです。`}
          />
        )}
      </Readout>
    </div>
  );
}
