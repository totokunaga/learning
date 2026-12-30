import { useState } from "react";
import { T, useT } from "../../../i18n";
import { Readout, Slider, Stats, percent } from "../../../components/viz";
import "../shared/pretrain.css";
import { againstReport, daysOn, gpuHours, LLAMA_405B, trainingFlops } from "./cost";
import { perParameter, sci, short } from "../shared/format";

const GPUS = [8, 64, 512, 1024, 2048, 4096, 8192, 16_384, 32_768] as const;
const snap = (v: number) => Math.round(v * 10) / 10;
const hours = (h: number) => (h >= 1e6 ? `${(h / 1e6).toFixed(2)}M` : h >= 1e3 ? `${(h / 1e3).toFixed(1)}k` : h.toFixed(0));

export function CostCalc() {
  const t = useT();
  const [logN, setLogN] = useState(9.9);
  const [logD, setLogD] = useState(12.4);
  const [gpuAt, setGpuAt] = useState(4);
  const [mfu, setMfu] = useState(0.4);
  const n = 10 ** logN;
  const d = 10 ** logD;
  const gpus = GPUS[gpuAt]!;
  const flops = trainingFlops(n, d);
  const h = gpuHours(flops, mfu);
  const days = daysOn(flops, mfu, gpus);
  /** The model loads at its reported size and tokens, not the nearest slider step, so moving N or D away ends the comparison. */
  const isLlama = Math.abs(logN - Math.log10(LLAMA_405B.n)) < 1e-9 && Math.abs(logD - Math.log10(LLAMA_405B.d)) < 1e-9;

  const loadLlama = () => {
    setLogN(Math.log10(LLAMA_405B.n));
    setLogD(Math.log10(LLAMA_405B.d));
    setGpuAt(GPUS.indexOf(LLAMA_405B.gpus));
    setMfu(LLAMA_405B.mfu);
  };

  return (
    <div>
      <div className="controls">
        <Slider label={{ en: "Parameters N", ja: "パラメータ数 N" }} value={logN} min={8} max={12.5} step={0.1} format={(v) => short(10 ** v)} onChange={(v) => setLogN(snap(v))} />
        <Slider label={{ en: "Training tokens D", ja: "学習トークン数 D" }} value={logD} min={10} max={14} step={0.1} format={(v) => short(10 ** v)} onChange={(v) => setLogD(snap(v))} />
        <Slider label={{ en: "H100 GPUs", ja: "H100 GPUの数" }} value={gpuAt} min={0} max={GPUS.length - 1} step={1} format={(i) => GPUS[i]!.toLocaleString("en")} onChange={setGpuAt} />
        <Slider label={{ en: "MFU, the share of peak speed reached", ja: "MFU（ピーク性能のうち実際に出せる割合）" }} value={mfu} min={0.2} max={0.6} step={0.01} format={percent} onChange={setMfu} />
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={loadLlama}>
          <T en="Load Llama 3.1 405B" ja="Llama 3.1 405Bを読み込む" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Training compute, 6ND", ja: "学習の計算量 6ND" }, value: `${sci(flops)} FLOPs` },
          { name: { en: "GPU hours", ja: "GPU時間" }, value: hours(h) },
          { name: { en: "Wall-clock time", ja: "実時間" }, value: t({ en: days >= 2 ? `${Math.round(days).toLocaleString("en")} days` : `${(days * 24).toFixed(1)} hours`, ja: days >= 2 ? `${Math.round(days).toLocaleString("en")}日` : `${(days * 24).toFixed(1)}時間` }) },
          { name: { en: "Tokens per parameter", ja: "1パラメータあたりのトークン数" }, value: perParameter(d / n) },
        ]}
      />
      <Readout>
        {isLlama && againstReport(h, mfu) === "over" ? (
          <T
            en={`Meta reported 30.84M H100 hours for this model. At ${percent(mfu)} MFU the estimate gives ${hours(h)}, more than Meta reported, so the real run used its GPUs better than this. Meta reported 38 to 43% MFU.`}
            ja={`Metaは、このモデルにH100で3084万GPU時間かかったと報告しています。MFU ${percent(mfu)}での見積もりは${hours(h)}で、報告より多くなります。つまり、本物の学習はこれよりもGPUをうまく使っていたことになります。Metaが報告したMFUは38〜43%です。`}
          />
        ) : isLlama && againstReport(h, mfu) === "fastMfu" ? (
          <T
            en={`Meta reported 30.84M H100 hours for this model. At ${percent(mfu)} MFU the estimate gives only ${hours(h)}, but that MFU is above the 38 to 43% Meta reported, so part of this gap is the MFU setting. Set it in that range. The gap left then is work the formula leaves out, such as the attention arithmetic, and time lost to interruptions.`}
            ja={`Metaは、このモデルにH100で3084万GPU時間かかったと報告しています。MFU ${percent(mfu)}での見積もりは${hours(h)}にとどまります。ただし、この設定はMetaが報告した38〜43%より高いので、差の一部はMFUの設定によるものです。MFUをその範囲に合わせてみましょう。それでも残る差が、アテンションの計算や、学習の中断で失われた時間など、式に入っていない作業の分です。`}
          />
        ) : isLlama ? (
          <T
            en={`Meta reported 30.84M H100 hours for this model. The estimate gives ${hours(h)} at ${percent(mfu)} MFU. The gap is work the formula leaves out, such as the attention arithmetic, which 6ND does not count, and time lost to interruptions: 466 of them in one 54-day stretch.`}
            ja={`Metaは、このモデルにH100で3084万GPU時間かかったと報告しています。この見積もりでは、MFU ${percent(mfu)}で${hours(h)}です。その差は、6NDが数えないアテンションの計算や、学習の中断で失われた時間など、式に入っていない作業の分です。中断は、ある54日間だけで466回ありました。`}
          />
        ) : (
          <T
            en={`At ${percent(mfu)} of the H100's peak of 989 trillion FLOPs per second, ${gpus.toLocaleString("en")} GPUs need ${days >= 2 ? `${Math.round(days).toLocaleString("en")} days` : `${(days * 24).toFixed(1)} hours`}. Doubling either N or D doubles the bill.`}
            ja={`H100のピーク性能である毎秒989兆FLOPの${percent(mfu)}で動かすと、${gpus.toLocaleString("en")}個のGPUで${days >= 2 ? `${Math.round(days).toLocaleString("en")}日` : `${(days * 24).toFixed(1)}時間`}かかります。NとDのどちらを2倍にしても、費用は2倍になります。`}
          />
        )}
      </Readout>
    </div>
  );
}
