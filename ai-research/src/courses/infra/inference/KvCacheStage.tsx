import { useState } from "react";
import { T, type Bi } from "../../../i18n";
import { Choice, Readout, Slider, Stats, plural } from "../../../components/viz";
import { GPUS, bytes } from "../shared/gpus";
import { MemoryBar } from "../shared/MemoryBar";
import { MODELS, cachedTokens, kvPerToken, serve, withoutGqa, type ModelId } from "./kvcache";

const MODEL_NAMES = Object.fromEntries(Object.entries(MODELS).map(([id, m]) => [id, { en: m.name, ja: m.name }])) as Record<ModelId, Bi>;
type Card = "h100" | "h200";
const CARDS: Readonly<Record<Card, Bi>> = {
  h100: { en: "H100, 80 GB, 3.35 TB/s", ja: "H100、80GB、3.35TB/s" },
  h200: { en: "H200, 141 GB, 4.8 TB/s", ja: "H200、141GB、4.8TB/s" },
};
type Count = "1" | "2" | "4" | "8";
const COUNTS: Readonly<Record<Count, Bi>> = { "1": { en: "1", ja: "1" }, "2": { en: "2", ja: "2" }, "4": { en: "4", ja: "4" }, "8": { en: "8", ja: "8" } };
const num = (v: number) => v.toLocaleString("en");

export function KvCacheStage() {
  const [model, setModel] = useState<ModelId>("opt-13b");
  const [ctxPow, setCtxPow] = useState(11);
  const [batchPow, setBatchPow] = useState(0);
  const [card, setCard] = useState<Card>("h100");
  const [count, setCount] = useState<Count>("1");
  const m = MODELS[model];
  const gpus = Number(count);
  const g = GPUS[card];
  const context = 2 ** ctxPow;
  const batch = 2 ** batchPow;
  const load = serve(m, { context, batch, memory: gpus * g.memoryGB * 1e9, bandwidth: gpus * g.bandwidthTBs * 1e12 });
  const perToken = kvPerToken(m);
  const gqa = m.kvHeads < m.heads;

  return (
    <div>
      <Choice label={{ en: "Model", ja: "モデル" }} options={MODEL_NAMES} value={model} onChange={setModel} />
      <div className="ix-two">
        <Slider label={{ en: "Tokens per sequence", ja: "1系列のトークン数" }} value={ctxPow} min={9} max={17} step={1} format={(v) => num(2 ** v)} onChange={setCtxPow} />
        <Slider label={{ en: "Sequences decoded together", ja: "同時にデコードする系列" }} value={batchPow} min={0} max={8} step={1} format={(v) => num(2 ** v)} onChange={setBatchPow} />
        <Choice label={{ en: "GPU", ja: "GPU" }} options={CARDS} value={card} onChange={setCard} />
        <Choice label={{ en: "GPUs", ja: "GPUの数" }} options={COUNTS} value={count} onChange={setCount} />
      </div>
      <MemoryBar
        segments={[
          { id: "weights", name: { en: "Weights, 16-bit", ja: "重み（16ビット）" }, bytes: load.weights, tone: 1 },
          { id: "cache", name: { en: "KV cache", ja: "KVキャッシュ" }, bytes: load.cache, tone: 5 },
        ]}
        capacity={gpus * g.memoryGB * 1e9}
        capacityName={{ en: `${gpus} × ${card.toUpperCase()}`, ja: `${card.toUpperCase()} × ${gpus}` }}
      />
      <p className="ix-note">
        <T
          en={`${m.name} (${m.year}): ${m.layers} layers, ${m.heads} heads, ${m.kvHeads} of them with their own keys and values, ${m.headDim} numbers per head.${gqa ? ` Without grouped-query attention it would need ${bytes(kvPerToken(withoutGqa(m)))} per token.` : ""}${m.window ? ` Each layer looks back at most ${num(m.window)} tokens, so the cache keeps at most ${num(m.window)} tokens of each sequence.` : ""} Several GPUs are treated as one big memory, without the cost of talking to each other.`}
          ja={`${m.name}（${m.year}年）は${m.layers}層で、ヘッドは${m.heads}個です。そのうち自分のキーとバリューを持つのは${m.kvHeads}個で、1ヘッドは${m.headDim}個の数を持ちます。${gqa ? `グループ化クエリアテンションがなければ、1トークンあたり${bytes(kvPerToken(withoutGqa(m)))}が必要です。` : ""}${m.window ? `各層は直前の${num(m.window)}トークンまでしか見ないので、キャッシュが保持するのは1系列あたり最大${num(m.window)}トークンです。` : ""}複数のGPUは、通信のコストを考えずに、1つの大きなメモリとみなしています。`}
        />
      </p>
      <Stats
        items={[
          { name: { en: "KV cache per token", ja: "1トークンあたりのKVキャッシュ" }, value: bytes(perToken) },
          { name: { en: "Per sequence", ja: "1系列あたり" }, value: bytes(perToken * cachedTokens(m, context)) },
          { name: { en: "Sequences that fit", ja: "入る系列の数" }, value: num(load.maxBatch) },
          { name: { en: "Fastest decode step", ja: "デコード1ステップの最短時間" }, value: `${(load.stepSeconds * 1000).toFixed(1)} ms` },
        ]}
      />
      <Readout>
        {load.weights > gpus * g.memoryGB * 1e9 ? (
          <T
            en={`The 16-bit weights alone take ${bytes(load.weights)}, more than ${gpus} ${plural(gpus, "GPU holds", "GPUs hold")}. Add GPUs, or see Quantization for fewer bytes per weight.`}
            ja={`16ビットの重みだけで${bytes(load.weights)}あり、GPU ${gpus}台に入りません。GPUを増やすか、量子化のページで見るように、重み1つあたりのバイト数を減らす必要があります。`}
          />
        ) : !load.fits ? (
          <T
            en={`Out of memory: ${batch} ${plural(batch, "sequence")} of ${num(context)} tokens ${plural(batch, "needs", "need")} ${bytes(load.cache)} of KV cache. ${load.maxBatch ? `At most ${num(load.maxBatch)} ${plural(load.maxBatch, "fits", "fit")} next to the weights.` : "Even one sequence of this length does not fit next to the weights."}`}
            ja={`メモリ不足です。${num(context)}トークンの系列${batch}個には、${bytes(load.cache)}のKVキャッシュが必要です。${load.maxBatch ? `重みと一緒に入るのは、最大${num(load.maxBatch)}系列です。` : "この長さでは、1系列でも重みと一緒には入りません。"}`}
          />
        ) : (
          <T
            en={`Each decode step must read ${bytes(load.weights + load.cache)}: all the weights and the whole cache. At ${num(gpus * g.bandwidthTBs)} TB/s that takes at least ${(load.stepSeconds * 1000).toFixed(1)} ms, so each sequence gets at most ${num(Math.floor(1 / load.stepSeconds))} tokens per second${batch > 1 ? `, and all ${batch} together at most ${num(Math.floor(load.tokensPerSecond))}` : ""}.`}
            ja={`デコードの1ステップごとに、重み全部とキャッシュ全体、合わせて${bytes(load.weights + load.cache)}を読む必要があります。${num(gpus * g.bandwidthTBs)}TB/sでは少なくとも${(load.stepSeconds * 1000).toFixed(1)}ミリ秒かかるので、1系列が出せるのは1秒に最大${num(Math.floor(1 / load.stepSeconds))}トークンです。${batch > 1 ? `${batch}系列を合わせると、最大${num(Math.floor(load.tokensPerSecond))}トークンになります。` : ""}`}
          />
        )}
      </Readout>
    </div>
  );
}
