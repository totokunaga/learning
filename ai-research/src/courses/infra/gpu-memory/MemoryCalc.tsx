import { useState } from "react";
import { T, type Bi } from "../../../i18n";
import { Choice, Readout, Slider, plural } from "../../../components/viz";
import { CARDS, bytes, type CardId } from "../shared/gpus";
import { MemoryBar, type Segment } from "../shared/MemoryBar";
import { MODELS, largest, largestBatch, total, usage, type ModelId, type Optimizer, type Precision } from "./memory";

const MODEL_NAMES = Object.fromEntries(Object.entries(MODELS).map(([id, m]) => [id, { en: m.name, ja: m.name }])) as Record<ModelId, Bi>;
const PRECISIONS: Readonly<Record<Precision, Bi>> = {
  fp32: { en: "32-bit", ja: "32ビット" },
  mixed: { en: "Mixed (16-bit and 32-bit)", ja: "混合（16ビットと32ビット）" },
};
const OPTIMIZERS: Readonly<Record<Optimizer, Bi>> = {
  sgd: { en: "SGD", ja: "SGD" },
  momentum: { en: "SGD with momentum", ja: "モメンタム付きSGD" },
  adam: { en: "Adam", ja: "Adam" },
};
type Scores = "keep" | "redo";
const SCORES: Readonly<Record<Scores, Bi>> = {
  keep: { en: "Stored", ja: "保存する" },
  redo: { en: "Recomputed", ja: "計算し直す" },
};
const CARD_NAMES = Object.fromEntries(
  Object.entries(CARDS).map(([id, c]) => [id, { en: `${c.name}, ${c.memoryGB} GB`, ja: `${c.name}、${c.memoryGB}GB` }]),
) as Record<CardId, Bi>;

const NAMES = {
  weights: { en: "Weights", ja: "重み" },
  grads: { en: "Gradients", ja: "勾配" },
  optimizer: { en: "Optimizer state", ja: "オプティマイザの状態" },
  activations: { en: "Activations", ja: "活性化" },
} as const satisfies Record<string, Bi>;

export function MemoryCalc() {
  const [model, setModel] = useState<ModelId>("gpt2-small");
  const [precision, setPrecision] = useState<Precision>("fp32");
  const [optimizer, setOptimizer] = useState<Optimizer>("adam");
  const [batchPow, setBatchPow] = useState(3);
  const [seqPow, setSeqPow] = useState(10);
  const [scores, setScores] = useState<Scores>("keep");
  const [card, setCard] = useState<CardId>("rtx4090");

  const m = MODELS[model];
  const setup = { precision, optimizer, batch: 2 ** batchPow, seq: 2 ** seqPow, keepScores: scores === "keep" };
  const u = usage(m, setup);
  const capacity = CARDS[card].memoryGB * 1e9;
  const need = total(u);
  const fixed = need - u.activations;
  const most = largestBatch(m, setup, capacity);
  const segments: Segment[] = [
    { id: "weights", name: NAMES.weights, bytes: u.weights, tone: 1 },
    { id: "grads", name: NAMES.grads, bytes: u.grads, tone: 2 },
    { id: "optimizer", name: NAMES.optimizer, bytes: u.optimizer, tone: 3 },
    { id: "activations", name: NAMES.activations, bytes: u.activations, tone: 4 },
  ];
  const biggest = largest(u);
  const names = biggest.parts.map((id) => NAMES[id]);
  /** "weights", "weights and gradients", or "weights, gradients, and optimizer state". */
  const joined: Bi = {
    en: names.length < 3 ? names.map((x) => x.en.toLowerCase()).join(" and ") : `${names.slice(0, -1).map((x) => x.en.toLowerCase()).join(", ")}, and ${names.at(-1)!.en.toLowerCase()}`,
    ja: names.map((x) => x.ja).join(names.length < 3 ? "と" : "、"),
  };
  const perParam = (need - u.activations) / m.params;

  return (
    <div>
      <Choice label={{ en: "Model", ja: "モデル" }} options={MODEL_NAMES} value={model} onChange={setModel} />
      <div className="ix-two gmem-controls">
        <Choice label={{ en: "Numbers", ja: "数の形式" }} options={PRECISIONS} value={precision} onChange={setPrecision} />
        <Choice label={{ en: "Optimizer", ja: "オプティマイザ" }} options={OPTIMIZERS} value={optimizer} onChange={setOptimizer} />
        <Slider
          label={{ en: "Sequences per step", ja: "1ステップの系列数" }}
          value={batchPow}
          min={0}
          max={6}
          step={1}
          format={(v) => String(2 ** v)}
          onChange={setBatchPow}
        />
        <Slider
          label={{ en: "Tokens per sequence", ja: "1系列のトークン数" }}
          value={seqPow}
          min={8}
          max={13}
          step={1}
          format={(v) => (2 ** v).toLocaleString("en")}
          onChange={setSeqPow}
        />
        <Choice label={{ en: "Score tables", ja: "スコアの表" }} options={SCORES} value={scores} onChange={setScores} />
        <Choice label={{ en: "GPU", ja: "GPU" }} options={CARD_NAMES} value={card} onChange={setCard} />
      </div>
      <MemoryBar segments={segments} capacity={capacity} capacityName={{ en: CARDS[card].name, ja: CARDS[card].name }} />
      <p className="ix-note">
        <T
          en={`${m.name}: ${m.params < 1e9 ? `${m.params / 1e6} million` : `${m.params / 1e9} billion`} parameters, ${m.layers} layers, width ${m.hidden.toLocaleString("en")}. Weights, gradients, and optimizer state take ${perParam} bytes per parameter. Activations are an estimate for the Transformer layers only.${scores === "redo" ? " FlashAttention is one way to recompute the attention score tables instead of storing them." : ""}`}
          ja={`${m.name}：パラメータ${Number((m.params / 1e8).toPrecision(3))}億個、${m.layers}層、幅${m.hidden.toLocaleString("en")}。重み、勾配、オプティマイザの状態で、1パラメータあたり${perParam}バイトです。活性化は、Transformerの層だけの見積もりです。${scores === "redo" ? "アテンションのスコアの表を保存せずに計算し直す方法の1つが、FlashAttentionです。" : ""}`}
        />
      </p>
      <Readout>
        {need <= capacity ? (
          <T
            en={`It fits: ${bytes(need)} of ${bytes(capacity)}. ${names.length > 1 ? `The biggest parts are ${joined.en}, ${bytes(biggest.bytes)} each.` : `The biggest part is ${joined.en}, ${bytes(biggest.bytes)}.`} With these settings, up to ${most} ${plural(most, "sequence")} per step would fit.`}
            ja={`収まります。${bytes(capacity)}のうち${bytes(need)}を使います。いちばん大きいのは${joined.ja}で、${names.length > 1 ? "それぞれ" : ""}${bytes(biggest.bytes)}です。この設定なら、1ステップに${most}系列まで収まります。`}
          />
        ) : fixed > capacity ? (
          <T
            en={`Out of memory. The weights, gradients, and optimizer state alone take ${bytes(fixed)}, more than the ${bytes(capacity)} the GPU holds, so no batch size is small enough. Only fewer bytes per parameter, or more GPUs, can help.`}
            ja={`メモリ不足です。重み、勾配、オプティマイザの状態だけで${bytes(fixed)}あり、GPUの${bytes(capacity)}を超えています。そのため、どれだけバッチを小さくしても収まりません。1パラメータあたりのバイト数を減らすか、GPUを増やすしかありません。`}
          />
        ) : (
          <T
            en={`Out of memory: ${bytes(need)} needed, ${bytes(capacity)} available. The activations take ${bytes(u.activations)}. ${most > 0 ? `${most} ${plural(most, "sequence")} per step would fit.` : "Even one sequence of this length does not fit."}`}
            ja={`メモリ不足です。必要なのは${bytes(need)}で、使えるのは${bytes(capacity)}です。活性化が${bytes(u.activations)}を占めています。${most > 0 ? `1ステップ${most}系列までなら収まります。` : "この長さでは、1系列でも収まりません。"}`}
          />
        )}
      </Readout>
    </div>
  );
}
