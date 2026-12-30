import { useState } from "react";
import { T, type Bi } from "../../../i18n";
import { Bars, Choice, Readout, Slider, Stats } from "../../../components/viz";
import { CHIPS, flopsPerToken, mfu, modelFlops, PRESETS, trainingDays, type ChipId, type Measured, type PresetId } from "./mfu";

const CHIP_NAMES: Readonly<Record<ChipId, Bi>> = {
  a100: { en: "A100 (2020)", ja: "A100（2020年）" },
  h100: { en: "H100 (2022)", ja: "H100（2022年）" },
  tpuv4: { en: "TPU v4 (2020)", ja: "TPU v4（2020年）" },
};
const PRESET_NAMES: Readonly<Record<PresetId, Bi>> = {
  llama: { en: "Use LLaMA 65B's numbers", ja: "LLaMA 65Bの数にする" },
  palm: { en: "Use PaLM 540B's numbers", ja: "PaLM 540Bの数にする" },
};

const size = (p: number) => (p >= 1e12 ? `${(p / 1e12).toFixed(2)}T` : p >= 1e9 ? `${Number((p / 1e9).toPrecision(3))}B` : `${Number((p / 1e6).toPrecision(3))}M`);
const rate = (v: number) => (v >= 100 ? Math.round(v).toLocaleString("en-US") : v.toFixed(1));
const tflops = (v: number) => (v >= 1e14 ? Math.round(v / 1e12).toLocaleString("en-US") : (v / 1e12).toFixed(1));
const percent = (share: number) => `${(share * 100).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export function MfuStage() {
  const [m, setM] = useState<Measured>(PRESETS.llama);
  const preset = (Object.keys(PRESETS) as PresetId[]).find((k) => {
    const p = PRESETS[k];
    return p.params === m.params && p.tokensPerChip === m.tokensPerChip && p.chip === m.chip;
  });
  const used = modelFlops(m);
  const peak = CHIPS[m.chip].peakTFLOPS * 1e12;
  const share = mfu(m);
  const p = preset ? PRESETS[preset] : null;

  return (
    <div>
      <div className="controls">
        {(Object.keys(PRESETS) as PresetId[]).map((k) => (
          <button key={k} type="button" className="btn" onClick={() => setM(PRESETS[k])} disabled={preset === k}>
            <T en={PRESET_NAMES[k].en} ja={PRESET_NAMES[k].ja} />
          </button>
        ))}
      </div>
      <div className="ix-two">
        <Slider
          label={{ en: "Parameters N", ja: "パラメータ数 N" }}
          value={Math.log10(m.params)}
          min={8}
          max={12}
          step={0.01}
          format={(v) => size(10 ** v)}
          onChange={(v) => setM({ ...m, params: 10 ** v })}
        />
        <Slider
          label={{ en: "Tokens per second, per chip", ja: "チップ1つあたり、1秒に処理するトークン数" }}
          value={Math.log10(m.tokensPerChip)}
          min={0}
          max={5}
          step={0.01}
          format={(v) => rate(10 ** v)}
          onChange={(v) => setM({ ...m, tokensPerChip: 10 ** v })}
        />
      </div>
      <Choice label={{ en: "Chip", ja: "チップ" }} options={CHIP_NAMES} value={m.chip} onChange={(chip) => setM({ ...m, chip })} />
      <Bars
        bars={[
          { id: "used", name: { en: "Needed by the model, TFLOP/s", ja: "モデルが必要とする量（TFLOP/s）" }, value: used, tone: 1 },
          { id: "peak", name: { en: "Peak of the chip in bf16, TFLOP/s", ja: "チップのbf16でのピーク（TFLOP/s）" }, value: peak, tone: 3 },
        ]}
        max={Math.max(used, peak)}
        format={tflops}
      />
      <Stats
        items={[
          { name: { en: "FLOPs per token, 6N", ja: "1トークンあたりのFLOP（6N）" }, value: `${Number((flopsPerToken(m.params) / 1e9).toPrecision(3)).toLocaleString("en-US")} G` },
          { name: { en: "Peak per chip", ja: "チップ1つのピーク" }, value: `${CHIPS[m.chip].peakTFLOPS} T` },
          { name: { en: "MFU", ja: "MFU" }, value: percent(share) },
        ]}
      />
      <Readout>
        <T
          en={`6 × ${size(m.params)} parameters × ${rate(m.tokensPerChip)} tokens per second = ${tflops(used)} TFLOP/s per chip. The ${CHIPS[m.chip].name} peaks at ${CHIPS[m.chip].peakTFLOPS}, so the MFU is ${percent(share)}.${share > 1 ? " That is more than 100%, which no real run can reach, so these numbers are impossible." : ""}${preset === "llama" ? ` The LLaMA paper gives only the speed, 380 tokens per second per GPU on 2,048 A100s. At that speed its 1.4 trillion tokens take ${trainingDays(p!.tokens, p!.tokensPerChip, p!.chips).toFixed(1)} days, and the paper says about 21.` : ""}${preset === "palm" ? " PaLM ran 238,300 tokens per second on 6,144 TPU v4 chips. Its paper reports 45.7% counted this way, and 46.2% when attention's own FLOPs are added." : ""}`}
          ja={`6 × ${size(m.params)}パラメータ × 1秒に${rate(m.tokensPerChip)}トークン = チップ1つあたり${tflops(used)} TFLOP/sです。${CHIPS[m.chip].name}のピークは${CHIPS[m.chip].peakTFLOPS}なので、MFUは${percent(share)}です。${share > 1 ? "100%を超えていますが、実際の学習でそうなることはありません。ありえない数の組み合わせです。" : ""}${preset === "llama" ? `LLaMAの論文に書かれているのは、2,048台のA100で、GPU 1台あたり1秒に380トークンという速さだけです。この速さだと、1.4兆トークンの学習には${trainingDays(p!.tokens, p!.tokensPerChip, p!.chips).toFixed(1)}日かかり、論文は約21日としています。` : ""}${preset === "palm" ? "PaLMは、6,144個のTPU v4チップで、1秒に238,300トークンを処理しました。論文は、この数え方で45.7%、アテンション自体のFLOPも足すと46.2%と報告しています。" : ""}`}
        />
      </Readout>
    </div>
  );
}
