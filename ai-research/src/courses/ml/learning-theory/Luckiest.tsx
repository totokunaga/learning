import { useMemo, useState } from "react";
import { clamp, rng } from "../../../lib/math";
import { T, useT } from "../../../i18n";
import { Plot, Readout, Slider, Stats, percent, toneColor } from "../../../components/viz";
import { BINS, examplesFor, histogram, play, widestGap } from "./guessers";

const COUNTS = [1, 3, 10, 30, 100, 300, 1000, 3000] as const;
const SIZES = [10, 20, 50, 100, 200, 500, 1000] as const;
const big = (v: number) => v.toLocaleString("en-US");

export function Luckiest() {
  const t = useT();
  const [m, setM] = useState(0);
  const [n, setN] = useState(2);
  const [round, setRound] = useState(1);
  const [checked, setChecked] = useState(false);

  const [guessers, examples] = [COUNTS[m]!, SIZES[n]!];
  const wrong = useMemo(() => play(guessers, examples, rng(round * 1000 + 7)), [guessers, examples, round]);
  const best = Math.min(...wrong) / examples;
  const bars = histogram(wrong, examples);
  const tallest = Math.max(...bars);
  const gap = widestGap(guessers, examples);
  /** The winner answers 20,000 new questions. It still tosses a coin. */
  const fresh = useMemo(() => play(1, 20000, rng(round + 50))[0]! / 20000, [round]);

  const change = (f: () => void) => {
    f();
    setChecked(false);
  };

  return (
    <div>
      <div className="controls">
        <Slider label={{ en: "Guessers", ja: "当てずっぽうの人数" }} min={0} max={COUNTS.length - 1} step={1} value={m} format={(v) => big(COUNTS[v]!)} onChange={(v) => change(() => setM(v))} />
        <Slider label={{ en: "Examples in the sample", ja: "サンプルの例の数" }} min={0} max={SIZES.length - 1} step={1} value={n} format={(v) => big(SIZES[v]!)} onChange={(v) => change(() => setN(v))} />
      </div>
      <Plot
        x={[0, 1.04]}
        y={[0, tallest * 1.25]}
        height={270}
        xFormat={percent}
        yFormat={(v) => (Number.isInteger(v) ? big(v) : "")}
        xLabel={{ en: "Error on the sample", ja: "サンプルでの誤り率" }}
        yLabel={{ en: "Guessers", ja: "人数" }}
        label={{ en: "How many guessers got each error on the sample", ja: "サンプルでの誤り率ごとの人数" }}
      >
        {(f) => {
          const [lo, hi] = [clamp(0.5 - gap, 0, 1), clamp(0.5 + gap, 0, 1)];
          return (
            <>
              <rect x={f.x(lo)} y={f.top} width={f.x(hi) - f.x(lo)} height={f.bottom - f.top} style={{ fill: "var(--muted)", fillOpacity: 0.13 }} />
              {bars.map((count, i) => count > 0 && <rect key={i} x={f.x(i / BINS) + 1} y={f.y(count)} width={f.x(1 / BINS) - f.x(0) - 2} height={f.bottom - f.y(count)} rx={2} style={{ fill: toneColor(1) }} />)}
              <line x1={f.x(0.5)} x2={f.x(0.5)} y1={f.top} y2={f.bottom} style={{ stroke: "var(--text)" }} strokeWidth={2} strokeDasharray="5 4" />
              <text x={f.x(0.5) + 6} y={f.top + 13}>
                {t({ en: "true error", ja: "真の誤り率" })}
              </text>
              <path d="M0 0L6 -11H-6Z" transform={`translate(${f.x(best)} ${f.y(bars[Math.min(BINS - 1, Math.floor(best * BINS + 1e-9))]!) - 3})`} style={{ fill: toneColor(2) }} />
              <text x={clamp(f.x(best), f.left + 24, f.x(0.5) - 26)} y={f.y(bars[Math.min(BINS - 1, Math.floor(best * BINS + 1e-9))]!) - 19} textAnchor="middle" fontWeight={700}>
                {best < 0.44 ? t({ en: "luckiest", ja: "最も幸運" }) : ""}
              </text>
            </>
          );
        }}
      </Plot>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setChecked(true)} disabled={checked}>
          <T en="Test the luckiest on 20,000 new examples" ja="いちばん運のよい人を、新しい20,000問で試す" />
        </button>
        <button type="button" className="btn" onClick={() => change(() => setRound(round + 1))}>
          <T en="Draw a new sample" ja="サンプルを取り直す" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Luckiest guesser, error on the sample", ja: "いちばん運のよい人の、サンプルでの誤り率" }, value: percent(best) },
          { name: { en: "Same guesser, error on new examples", ja: "同じ人の、新しい例での誤り率" }, value: checked ? percent(fresh) : "?" },
          { name: { en: "Largest gap the bound allows", ja: "上限の式が許す最大のずれ" }, value: gap >= 0.5 ? t({ en: "any", ja: "制限なし" }) : `±${percent(gap)}` },
        ]}
      />
      <Readout>
        <T
          en={
            guessers === 1
              ? `One guesser tosses a coin ${big(examples)} times. Its error on the sample is ${percent(best)}, and its true error is 50%. `
              : best < 0.44
                ? `The luckiest of ${big(guessers)} coin tossers is ${best === 0 ? "right on every one" : `wrong on only ${percent(best)}`} of the ${big(examples)} examples. It looks like skill, but its true error is 50%, like everyone else's. `
                : `The luckiest of ${big(guessers)} coin tossers is wrong on ${percent(best)} of the ${big(examples)} examples, close to its true error of 50%. `
          }
          ja={
            guessers === 1
              ? `1人がコインを${big(examples)}回投げて答えます。サンプルでの誤り率は${percent(best)}で、真の誤り率は50%です。`
              : best < 0.44
                ? `コインを投げて答える${big(guessers)}人のうち、いちばん運のよい人は、${best === 0 ? `${big(examples)}問すべてに正解しています` : `${big(examples)}問のうち${percent(best)}しか間違えていません`}。実力のように見えますが、真の誤り率は、ほかの人と同じ50%です。`
                : `コインを投げて答える${big(guessers)}人のうち、いちばん運のよい人でも、${big(examples)}問での誤り率は${percent(best)}です。真の誤り率の50%に近い値です。`
          }
        />
        <T
          en={`To keep ${guessers === 1 ? "this guesser's gap" : `the gap of all ${big(guessers)} guessers`} under 5 points, the bound asks for ${big(examplesFor(guessers, 0.05))} examples.`}
          ja={`${guessers === 1 ? "この1人" : `${big(guessers)}人全員`}のずれを5ポイント未満に抑えるには、上限の式によると${big(examplesFor(guessers, 0.05))}個の例が必要です。`}
        />
      </Readout>
    </div>
  );
}
