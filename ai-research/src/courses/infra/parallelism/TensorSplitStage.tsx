import { useState } from "react";
import { motion } from "motion/react";
import { matmul, type Mat } from "../../../lib/math";
import { T, type Bi } from "../../../i18n";
import { Choice, Readout, Stats, toneColor, type Tone } from "../../../components/viz";
import { W, X, split, type Split } from "./tensorSplit";

const SPLITS: Readonly<Record<Split, Bi>> = {
  columns: { en: "By columns", ja: "列で分ける" },
  rows: { en: "By rows", ja: "行で分ける" },
};
type Count = "1" | "2" | "4";
const COUNTS: Readonly<Record<Count, Bi>> = { "1": { en: "1", ja: "1" }, "2": { en: "2", ja: "2" }, "4": { en: "4", ja: "4" } };
const tone = (gpu: number) => (gpu + 1) as Tone;
const tint = (gpu: number | null) => (gpu === null ? "var(--panel-2)" : `color-mix(in srgb, ${toneColor(tone(gpu))} 34%, var(--panel-2))`);

/** A matrix as a grid of cells. `owner(r, c)` gives the GPU whose color a cell takes, or null for no color. */
function Grid({ m, owner, name }: { m: Mat; owner: (r: number, c: number) => number | null; name: string }) {
  return (
    <span className="para-matwrap">
      <span className="para-matname">{name}</span>
      <span className="para-mat" style={{ gridTemplateColumns: `repeat(${m[0]!.length}, var(--para-cell))` }}>
        {m.map((row, r) =>
          row.map((v, c) => (
            <span key={`${r}-${c}`} className="para-cell" style={{ background: tint(owner(r, c)) }}>
              {v}
            </span>
          )),
        )}
      </span>
    </span>
  );
}

export function TensorSplitStage() {
  const [how, setHow] = useState<Split>("columns");
  const [count, setCount] = useState<Count>("2");
  const gpus = Number(count);
  const { pieces, combined } = split(X, W, gpus, how);
  const whole = matmul(X, W);
  const same = JSON.stringify(combined) === JSON.stringify(whole);
  const size = 4 / gpus;
  const ofCol = (c: number) => Math.floor(c / size);

  return (
    <div>
      <div className="ix-two">
        <Choice label={{ en: "Split W", ja: "Wの分け方" }} options={SPLITS} value={how} onChange={setHow} />
        <Choice label={{ en: "GPUs", ja: "GPUの数" }} options={COUNTS} value={count} onChange={setCount} />
      </div>
      <p className="ix-cap">
        <T en="The layer: X · W = Y, with W colored by the GPU that stores it" ja="層：X · W = Y。Wは、それを保存するGPUの色で塗っている" />
      </p>
      <div className="para-eq">
        <Grid m={X} name="X" owner={(_, c) => (how === "rows" ? ofCol(c) : null)} />
        <span className="para-op">·</span>
        <Grid m={W} name="W" owner={(r, c) => (how === "columns" ? ofCol(c) : ofCol(r))} />
        <span className="para-op">=</span>
        <Grid m={whole} name="Y" owner={() => null} />
      </div>
      <motion.div key={`${how}-${gpus}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="para-gpus">
        {pieces.map((p) => (
          <div key={p.gpu} className="para-gpu">
            <span className="para-gpuname" style={{ borderColor: toneColor(tone(p.gpu)) }}>
              GPU {p.gpu + 1}
            </span>
            <div className="para-eq">
              <Grid m={p.x} name={how === "rows" ? `X${p.gpu + 1}` : "X"} owner={() => (how === "rows" ? p.gpu : null)} />
              <span className="para-op">·</span>
              <Grid m={p.w} name={`W${p.gpu + 1}`} owner={() => p.gpu} />
              <span className="para-op">=</span>
              <Grid m={p.y} name={how === "rows" ? `P${p.gpu + 1}` : `Y${p.gpu + 1}`} owner={() => p.gpu} />
            </div>
          </div>
        ))}
      </motion.div>
      <p className="ix-cap">
        {gpus === 1 ? (
          <T en="One GPU: nothing to combine" ja="GPUが1台なので、まとめる必要はない" />
        ) : how === "columns" ? (
          <T en="All-gather: put the columns side by side" ja="All-Gather：列を横に並べる" />
        ) : (
          <T en="All-reduce: add the partial sums" ja="All-Reduce：部分和を足し合わせる" />
        )}
      </p>
      <div className="para-eq">
        <Grid m={combined} name="Y" owner={(_, c) => (how === "columns" && gpus > 1 ? ofCol(c) : null)} />
      </div>
      <Stats
        items={[
          { name: { en: "Weights stored per GPU", ja: "GPUごとに保存する重み" }, value: `${16 / gpus} / 16` },
          { name: { en: "Same as one GPU?", ja: "GPU 1台の結果と同じ？" }, value: same ? <T en="Yes" ja="はい" /> : <T en="No" ja="いいえ" /> },
        ]}
      />
      <Readout>
        {gpus === 1 ? (
          <T en="One GPU stores all 16 weights and computes all of Y. Pick 2 or 4 GPUs to split the work." ja="GPUが1台なら、16個の重みをすべて保存し、Yをすべて計算します。GPUを2台か4台にして、仕事を分けてみましょう。" />
        ) : how === "columns" ? (
          <T
            en={`Each GPU stores ${size} column${size > 1 ? "s" : ""} of W and needs all of X. It computes the same columns of Y, which are already final. An element-wise function such as GELU can run on each GPU's columns right away, before any communication.`}
            ja={`各GPUはWの列を${size}本ずつ保存し、Xは全体を使います。各GPUが計算するのはYの同じ列で、その値はもう最終的なものです。GELUのような要素ごとの関数なら、通信の前に、各GPUが自分の列にすぐ適用できます。`}
          />
        ) : (
          <T
            en={`Each GPU stores ${size} row${size > 1 ? "s" : ""} of W and needs only the matching column${size > 1 ? "s" : ""} of X. Its product P has the full size of Y, but it is only part of the sum. Y is P1 + … + P${gpus}, so the GPUs must add their results before anything nonlinear runs.`}
            ja={`各GPUはWの行を${size}本ずつ保存し、Xは対応する列だけを使います。その積PはYと同じ大きさですが、和の一部にすぎません。Yは P1 + … + P${gpus} なので、非線形な計算をする前に、GPUどうしで結果を足し合わせる必要があります。`}
          />
        )}
      </Readout>
    </div>
  );
}
