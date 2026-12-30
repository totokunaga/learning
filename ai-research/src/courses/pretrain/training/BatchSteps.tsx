import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Stats, plural, toneColor, type Tone } from "../../../components/viz";
import { train, type Point } from "../shared/run";
import { accumulationGap, BATCHES, configFor, EXAMPLES, FITS, lowest, type BatchSize } from "./batch";
import "../shared/pretrain.css";

const NAMES = Object.fromEntries(BATCHES.map((b) => [String(b), { en: `${b} examples`, ja: `${b}個` }])) as Readonly<Record<`${BatchSize}`, Bi>>;
const TONES: Readonly<Record<BatchSize, Tone>> = { 8: 1, 32: 2, 128: 3 };
const tiny = (v: number) => (v === 0 ? "0" : v.toExponential(0));
type Done = { steps: number; val: number; curve: readonly (readonly [number, number])[] };

export function BatchSteps() {
  const t = useT();
  const [pick, setPick] = useState<`${BatchSize}`>("32");
  const batch = Number(pick) as BatchSize;
  const [runs, setRuns] = useState<Partial<Record<BatchSize, Done>>>({});
  const gap = useMemo(() => accumulationGap(batch), [batch]);
  const parts = batch / FITS;
  const config = configFor(batch);

  const go = () => {
    const log: readonly Point[] = train(config).log;
    const curve = log.filter((p) => p.val !== null).map((p) => [p.step * batch, p.val!] as const);
    setRuns({ ...runs, [batch]: { steps: config.steps, val: curve.at(-1)![1], curve: [[0, Math.log(32)], ...curve] } });
  };
  const trained = BATCHES.filter((b) => runs[b]);
  const best = lowest(Object.fromEntries(trained.map((b) => [b, runs[b]!.val])));
  const bestLoss = best.length ? runs[best[0]!]!.val.toFixed(3) : "";

  return (
    <div>
      <Choice label={{ en: "Batch size", ja: "バッチサイズ" }} options={NAMES} value={pick} onChange={setPick} />
      <div className="tr-gpu" aria-label={t({ en: `${parts} ${plural(parts, "micro-batch", "micro-batches")} of ${FITS} ${plural(parts, "makes", "make")} one batch`, ja: `例${FITS}個ずつのマイクロバッチ${parts}個で、1つのバッチになります` })} role="img">
        <div className="tr-gpu-label">
          <T en={`The pretend GPU holds ${FITS} examples. One step adds up ${parts} ${plural(parts, "pass", "passes")}:`} ja={`この仮想GPUには、例が${FITS}個しか入りません。1ステップでは、${parts}回分の計算結果を足し合わせます。`} />
        </div>
        <div className="tr-passes">
          {Array.from({ length: parts }, (_, i) => (
            <motion.span key={`${batch}-${i}`} className="tr-pass" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(i * 0.04, 0.6) }}>
              {FITS}
            </motion.span>
          ))}
          <span className="tr-sum">
            → <T en="one update" ja="1回の更新" />
          </span>
        </div>
      </div>
      <Stats
        items={[
          { name: { en: "Optimizer steps for the run", ja: "学習全体のステップ数" }, value: config.steps.toLocaleString("en-US") },
          { name: { en: "Gap to one big batch", ja: "一括で計算した勾配との差" }, value: tiny(gap) },
          { name: { en: "Final validation loss", ja: "最後の検証データの損失" }, value: runs[batch] ? runs[batch]!.val.toFixed(3) : "–" },
        ]}
      />
      <div className="controls">
        <button type="button" className="btn primary" onClick={go}>
          <T en={`Train on ${EXAMPLES.toLocaleString("en-US")} examples with batch ${batch}`} ja={`バッチ${batch}で${EXAMPLES.toLocaleString("en-US")}個の例を学習する`} />
        </button>
      </div>
      <Plot
        x={[0, EXAMPLES]}
        y={[1.9, 3.5]}
        height={240}
        xLabel={{ en: "Examples read", ja: "読んだ例の数" }}
        yLabel={{ en: "Validation loss", ja: "検証データの損失" }}
        label={{ en: "Validation loss against examples read, one line per batch size", ja: "読んだ例の数と検証データの損失。バッチサイズごとに1本の線" }}
        xFormat={(v) => (v === 0 ? "0" : `${v / 1000}k`)}
        series={trained.map((b) => ({ id: String(b), name: { en: `batch ${b}`, ja: `バッチ ${b}` }, tone: TONES[b], y: runs[b]!.curve }))}
      >
        {(f) =>
          trained.map((b) => (
            <g key={b} style={{ fill: toneColor(TONES[b]) }}>
              {runs[b]!.curve.slice(1).map(([x, y]) => (
                <circle key={x} cx={f.x(x)} cy={f.y(y)} r={3.5} />
              ))}
            </g>
          ))
        }
      </Plot>
      <Readout>
        {parts === 1 ? (
          <T en={`Batch ${batch} fits in one pass, so there is nothing to add up. `} ja={`バッチ${batch}は1回で入るので、足し合わせる必要がありません。`} />
        ) : (
          <T
            en={`With batch ${batch}, each update adds up ${parts} passes of ${FITS} examples. The summed gradient differs from one computed on all ${batch} at once by about ${tiny(gap)}, which is only rounding. `}
            ja={`バッチ${batch}では、1回の更新で、例${FITS}個ずつの計算を${parts}回足し合わせます。足し合わせた勾配と、${batch}個を一度に計算した勾配の差は約${tiny(gap)}で、丸め誤差にすぎません。`}
          />
        )}
        {trained.length < 2 ? (
          <T en="Train at least two batch sizes to compare them." ja="比べるために、2つ以上のバッチサイズで学習させてみましょう。" />
        ) : (
          <T
            en={`${best.length === 1 ? `So far batch ${best[0]} reached the lowest loss.` : `So far batches ${best.slice(0, -1).join(", ")} and ${best.at(-1)} tie for the lowest loss, ${bestLoss}.`} Every run read the same number of examples, so a larger batch makes fewer, steadier steps, and a smaller one makes many noisy ones.`}
            ja={`${best.length === 1 ? `これまでのところ、もっとも損失が低いのはバッチ${best[0]}です。` : `これまでのところ、もっとも損失が低いのは${best.map((b) => `バッチ${b}`).join("と")}で、${best.length === 2 ? "どちらも" : "どれも"}${bestLoss}です。`}どの学習も同じ数の例を読んでいるので、バッチが大きいほどステップは少なく安定し、小さいほどステップは多くノイズが大きくなります。`}
          />
        )}
      </Readout>
    </div>
  );
}
