import { useState } from "react";
import { motion } from "motion/react";
import { T, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Slider, Stats, plural, toneColor } from "../../../components/viz";
import { LLAMA3, globalBatch } from "./batch";

type PerCopy = "1" | "8" | "128";
const PER_COPY: Readonly<Record<PerCopy, Bi>> = { "1": { en: "1", ja: "1" }, "8": { en: "8", ja: "8" }, "128": { en: "128", ja: "128" } };
type Length = "2048" | "4096" | "8192";
const LENGTHS: Readonly<Record<Length, Bi>> = { "2048": { en: "2,048", ja: "2,048" }, "4096": { en: "4,096", ja: "4,096" }, "8192": { en: "8,192", ja: "8,192" } };
const MAX_SQUARES = 256;
const num = (v: number) => v.toLocaleString("en");
const millions = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : num(v));

/** One square per copy of the model, or per group of copies when there are too many to draw. */
function Copies({ copies }: { copies: number }) {
  const group = Math.max(1, Math.ceil(copies / MAX_SQUARES));
  const squares = Math.ceil(copies / group);
  return (
    <Canvas
      height={(w) => {
        const perRow = Math.max(1, Math.floor(w / 18));
        return Math.max(1, Math.ceil(squares / perRow)) * 18 + 4;
      }}
      label={{ en: `${num(copies)} ${plural(copies, "copy", "copies")} of the model`, ja: `モデルのコピー${num(copies)}個` }}
    >
      {({ w }) => {
        const perRow = Math.max(1, Math.floor(w / 18));
        return (
          <g style={{ fill: toneColor(1) }}>
            {Array.from({ length: squares }, (_, i) => (
              <motion.rect
                key={i}
                x={(i % perRow) * 18}
                y={Math.floor(i / perRow) * 18 + 2}
                width={14}
                height={14}
                rx={3}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: Math.min(i, 60) * 0.004 }}
              />
            ))}
          </g>
        );
      }}
    </Canvas>
  );
}

export function GlobalBatchStage() {
  const [gpuPow, setGpuPow] = useState(6);
  const [perCopy, setPerCopy] = useState<PerCopy>("8");
  const [seqPow, setSeqPow] = useState(2);
  const [accPow, setAccPow] = useState(0);
  const [length, setLength] = useState<Length>("4096");
  const layout = {
    gpus: 2 ** gpuPow,
    gpusPerCopy: Number(perCopy),
    sequencesPerCopy: 2 ** seqPow,
    accumulation: 2 ** accPow,
    tokensPerSequence: Number(length),
  };
  const g = globalBatch(layout);
  const group = Math.max(1, Math.ceil(g.copies / MAX_SQUARES));
  const llama =
    layout.gpus === LLAMA3.gpus &&
    layout.gpusPerCopy === LLAMA3.gpusPerCopy &&
    layout.sequencesPerCopy === LLAMA3.sequencesPerCopy &&
    layout.accumulation === LLAMA3.accumulation &&
    layout.tokensPerSequence === LLAMA3.tokensPerSequence;
  const useLlama = () => {
    setGpuPow(Math.log2(LLAMA3.gpus));
    setPerCopy(String(LLAMA3.gpusPerCopy) as PerCopy);
    setSeqPow(Math.log2(LLAMA3.sequencesPerCopy));
    setAccPow(0);
    setLength(String(LLAMA3.tokensPerSequence) as Length);
  };

  return (
    <div>
      <div className="ix-two">
        <Slider label={{ en: "GPUs", ja: "GPUの数" }} value={gpuPow} min={3} max={14} step={1} format={(v) => num(2 ** v)} onChange={setGpuPow} />
        <Choice label={{ en: "GPUs per copy of the model", ja: "モデル1コピーあたりのGPU" }} options={PER_COPY} value={perCopy} onChange={setPerCopy} />
        <Slider
          label={{ en: "Sequences per copy in one pass", ja: "1回のパスでコピーが扱う系列" }}
          value={seqPow}
          min={0}
          max={5}
          step={1}
          format={(v) => String(2 ** v)}
          onChange={setSeqPow}
        />
        <Slider
          label={{ en: "Passes added up per update", ja: "1回の更新で足し合わせるパス" }}
          value={accPow}
          min={0}
          max={3}
          step={1}
          format={(v) => String(2 ** v)}
          onChange={setAccPow}
        />
        <Choice label={{ en: "Tokens per sequence", ja: "1系列のトークン数" }} options={LENGTHS} value={length} onChange={setLength} />
        <div className="controls">
          <button type="button" className="btn" onClick={useLlama} disabled={llama}>
            <T en="Use Llama 3 405B's numbers" ja="Llama 3 405Bの数にする" />
          </button>
        </div>
      </div>
      <p className="ix-cap">
        {group === 1 ? (
          <T en={`${num(g.copies)} ${plural(g.copies, "copy", "copies")} of the model, one square each`} ja={`モデルのコピー${num(g.copies)}個（1マスが1コピー）`} />
        ) : (
          <T en={`${num(g.copies)} copies of the model, ${num(group)} per square`} ja={`モデルのコピー${num(g.copies)}個（1マスが${num(group)}コピー）`} />
        )}
      </p>
      <Copies copies={g.copies} />
      <Stats
        items={[
          { name: { en: "Copies of the model", ja: "モデルのコピー" }, value: num(g.copies) },
          { name: { en: "Sequences per update", ja: "1回の更新の系列数" }, value: num(g.sequences) },
          { name: { en: "Tokens per update", ja: "1回の更新のトークン数" }, value: millions(g.tokens) },
        ]}
      />
      <Readout>
        {g.copies === 0 ? (
          <T en="There are fewer GPUs than one copy of the model needs, so training cannot start." ja="GPUの数が、モデル1コピーに必要な数より少ないので、学習を始められません。" />
        ) : (
          <T
            en={`${num(g.copies)} ${plural(g.copies, "copy", "copies")} × ${layout.sequencesPerCopy} ${plural(layout.sequencesPerCopy, "sequence")} × ${layout.accumulation} ${plural(layout.accumulation, "pass", "passes")} × ${num(layout.tokensPerSequence)} tokens = ${num(g.tokens)} tokens in each update.${llama ? " This is the layout Meta reports for Llama 3 405B on 16,384 GPUs. On 8,192 GPUs they ran 64 copies with 32 sequences each, which is the same number of tokens." : ""}`}
            ja={`${num(g.copies)}コピー × ${layout.sequencesPerCopy}系列 × ${layout.accumulation}パス × ${num(layout.tokensPerSequence)}トークン = 1回の更新で${num(g.tokens)}トークンです。${llama ? "これは、MetaがLlama 3 405Bについて報告している、16,384台のGPUでの構成です。8,192台のときは、64コピーがそれぞれ32系列を扱っていて、トークン数は同じでした。" : ""}`}
          />
        )}
      </Readout>
    </div>
  );
}
