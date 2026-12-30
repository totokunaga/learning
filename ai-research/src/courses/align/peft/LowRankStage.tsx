import { useMemo, useState } from "react";
import { Canvas, Choice, Readout, Slider, Stats } from "../../../components/viz";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Training } from "../../nlp/shared/Training";
import { useTuned } from "../shared/useBase";
import { fullRun, randomLike, STEPS, updateOf } from "./adapters";
import { fullCount, loraCount, lowRank, type Mat } from "./lowRank";

type Source = "update" | "random";
const SOURCES: Readonly<Record<Source, Bi>> = { update: { en: "the real update", ja: "本物の更新" }, random: { en: "random numbers", ja: "ランダムな数" } };
const big = (n: number) => n.toLocaleString("en-US");

/** A matrix as a grid of small squares. Blue is positive and orange negative, and stronger means larger. */
function Heat({ m, x, y, cell, max }: { m: Mat; x: number; y: number; cell: number; max: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {m.map((row, r) =>
        row.map((v, c) => (
          <rect
            key={`${r}-${c}`}
            x={c * cell}
            y={r * cell}
            width={cell - 0.5}
            height={cell - 0.5}
            style={{ fill: `color-mix(in srgb, var(--s${v < 0 ? 2 : 1}) ${Math.min(100, (Math.abs(v) / max) * 100).toFixed(0)}%, var(--panel-2))` }}
          />
        )),
      )}
      <rect x={-1} y={-1} width={m[0]!.length * cell + 1.5} height={m.length * cell + 1.5} fill="none" stroke="var(--line)" />
    </g>
  );
}

/**
 * Where each matrix goes. Wide: ΔW ≈ B × A = B·A in one row. Narrow: ΔW, then B × A, then B·A, one under another.
 * A is drawn with smaller squares, so that a wide A fits next to a tall B.
 */
function layout(w: number, d: number, k: number, rank: number) {
  if (w < 560) {
    const cell = Math.floor((w - 6) / k);
    const cellA = Math.min(cell * 0.6, (w - 4 - (rank * cell + 34)) / k);
    const rows = [26, 26 + d * cell + 34, 26 + 2 * (d * cell + 34)];
    const aX = 2 + rank * cell + 32;
    return {
      cell,
      cellA,
      dw: [2, rows[0]!] as const,
      b: [2, rows[1]!] as const,
      a: [aX, rows[1]!] as const,
      p: [2, rows[2]!] as const,
      ops: [[aX - 16, rows[1]! + 4 + (d * cell) / 2, "×"]] as (readonly [number, number, string])[],
      height: rows[2]! + d * cell + 6,
    };
  }
  const cell = Math.floor((w - 150) / (2 * k + d + 16));
  const cellA = cell / 2;
  const top = 30;
  const bX = k * cell + 44;
  const aX = bX + rank * cell + 30;
  const pX = Math.max(aX + k * cellA + 44, w - k * cell - 4);
  const mid = top + (d * cell) / 2 + 6;
  return {
    cell,
    cellA,
    dw: [2, top] as const,
    b: [bX, top] as const,
    a: [aX, top] as const,
    p: [pX, top] as const,
    ops: [[bX - 22, mid, "≈"], [aX - 15, mid, "×"], [pX - 22, mid, "="]] as (readonly [number, number, string])[],
    height: top + d * cell + 8,
  };
}

export function LowRankStage() {
  const lang = useLang();
  const t = useT();
  const [rank, setRank] = useState(1);
  const [source, setSource] = useState<Source>("update");
  const { base, model: full, progress } = useTuned(lang, "align-peft-full", fullRun, STEPS);
  const update = useMemo(() => (base && full ? updateOf(base.model.blocks[1]!.up, full.model.blocks[1]!.up) : null), [base, full]);
  const matrix = useMemo(() => (update ? (source === "update" ? update : randomLike(update, 3)) : null), [update, source]);
  const approx = useMemo(() => (matrix ? lowRank(matrix, rank) : null), [matrix, rank]);
  if (!matrix || !approx) return <Training progress={progress} />;

  const [d, k] = [matrix.length, matrix[0]!.length];
  const max = Math.max(...matrix.flat().map(Math.abs)) * 0.8;
  const factorMax = Math.max(...approx.B.flat().map(Math.abs), ...approx.A.flat().map(Math.abs)) * 0.8;
  const kept = Math.round(approx.kept * 100);
  const sigmaMax = approx.sigma[0]!;

  return (
    <div>
      <Choice label={{ en: "Matrix", ja: "行列" }} options={SOURCES} value={source} onChange={setSource} />
      <Slider label={{ en: "Rank r", ja: "ランク r" }} value={rank} min={1} max={d} step={1} onChange={setRank} />
      <Canvas height={(w) => layout(w, d, k, rank).height} label={{ en: `The update, its rank ${rank} factors B and A, and their product`, ja: `更新、ランク${rank}の因子BとA、その積` }}>
        {({ w }) => {
          const L = layout(w, d, k, rank);
          const labels = {
            dw: t({ en: `ΔW, the update (${d} × ${k})`, ja: `ΔW：更新（${d} × ${k}）` }),
            ba: t({ en: `B·A, holds ${kept}% of ΔW`, ja: `B·A：ΔWの${kept}%を保持` }),
          };
          return (
            <>
              <text className="viz-tick" x={L.dw[0]} y={L.dw[1] - 10}>
                {labels.dw}
              </text>
              <Heat m={matrix} x={L.dw[0]} y={L.dw[1]} cell={L.cell} max={max} />
              <text className="viz-tick" x={L.b[0]} y={L.b[1] - 10}>
                B
              </text>
              <Heat m={approx.B} x={L.b[0]} y={L.b[1]} cell={L.cell} max={factorMax} />
              <text className="viz-tick" x={L.a[0]} y={L.a[1] - 10}>
                A
              </text>
              <Heat m={approx.A} x={L.a[0]} y={L.a[1]} cell={L.cellA} max={factorMax} />
              <text className="viz-tick" x={L.p[0]} y={L.p[1] - 10}>
                {labels.ba}
              </text>
              <Heat m={approx.product} x={L.p[0]} y={L.p[1]} cell={L.cell} max={max} />
              {L.ops.map(([x, y, op]) => (
                <text key={op} className="pf-op" x={x} y={y} textAnchor="middle">
                  {op}
                </text>
              ))}
            </>
          );
        }}
      </Canvas>
      <p className="pf-cap">
        <T en={`B has ${d} rows and ${rank} ${rank === 1 ? "column" : "columns"}, and A has ${rank} ${rank === 1 ? "row" : "rows"} and ${k} columns. Blue is positive, orange negative.`} ja={`Bは${d}行${rank}列、Aは${rank}行${k}列です。青はプラス、オレンジはマイナスを表します。`} />
      </p>
      <p className="pf-cap">
        <T en="The size of each part of ΔW, largest first. The first r are kept." ja="ΔWの各成分の大きさ（大きい順）。最初のr個が保持されます。" />
      </p>
      <div className="pf-sigmas" aria-hidden>
        {approx.sigma.map((s, i) => (
          <span key={i} className={i < rank ? "on" : ""} style={{ height: `${Math.max(3, (s / sigmaMax) * 100)}%` }} />
        ))}
      </div>
      <Stats
        items={[
          { name: { en: "numbers in ΔW", ja: "ΔWの数の個数" }, value: big(fullCount(d, k)) },
          { name: { en: "numbers in B and A", ja: "BとAの数の個数" }, value: big(loraCount(d, k, rank)) },
          { name: { en: "share of ΔW kept", ja: "保持されるΔWの割合" }, value: `${kept}%` },
          { name: { en: "for a 4,096 × 4,096 matrix", ja: "4,096 × 4,096の行列なら" }, value: `${big(loraCount(4096, 4096, rank))} / ${big(fullCount(4096, 4096))}` },
        ]}
      />
      <Readout>
        {loraCount(d, k, rank) >= fullCount(d, k) ? (
          <T
            en={`At rank ${rank}, B and A hold ${big(loraCount(d, k, rank))} numbers, more than the ${big(fullCount(d, k))} of ΔW itself, so they save nothing even though they keep ${kept}%. LoRA pays off only when r is much smaller than the matrix.`}
            ja={`ランク${rank}では、BとAの数は${big(loraCount(d, k, rank))}個で、ΔWそのものの${big(fullCount(d, k))}個より多くなります。${kept}%を保持しても、何も節約できていません。LoRAが得をするのは、rが行列よりずっと小さいときだけです。`}
          />
        ) : source === "update" ? (
          <T
            en={`With rank ${rank}, B and A hold ${big(loraCount(d, k, rank))} numbers instead of ${big(fullCount(d, k))}, and their product keeps ${kept}% of the real update. A few directions carry most of the change, so the first bars are much taller than the rest.`}
            ja={`ランク${rank}では、BとAの数は${big(fullCount(d, k))}個ではなく${big(loraCount(d, k, rank))}個ですみ、その積は本物の更新の${kept}%を保持します。変化の大部分を少数の方向が担っているので、最初の数本の棒がほかよりずっと高くなっています。`}
          />
        ) : (
          <T
            en={`Random numbers have no such structure. Rank ${rank} keeps only ${kept}% of them, and the bars shrink slowly. LoRA works because real updates are not random.`}
            ja={`ランダムな数には、そのような構造がありません。ランク${rank}で保持されるのは${kept}%だけで、棒もゆっくりとしか低くなりません。LoRAがうまくいくのは、本物の更新がランダムではないからです。`}
          />
        )}
      </Readout>
    </div>
  );
}
