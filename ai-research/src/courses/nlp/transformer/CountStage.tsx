import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Bars, Readout, Slider } from "../../../components/viz";
import { countWeights, PRESETS, type Preset, type Size } from "./count";

const NAMES: Readonly<Record<Preset, string>> = { small: "GPT-2 small", medium: "GPT-2 medium", large: "GPT-2 large", xl: "GPT-2 XL" };
const HEADS = [1, 2, 4, 8, 12, 16, 20, 25, 32, 64];
const PARTS = [
  { id: "tokens", tone: 4, name: { en: "token table", ja: "トークンの表" } },
  { id: "positions", tone: 5, name: { en: "position table", ja: "位置の表" } },
  { id: "attention", tone: 1, name: { en: "attention", ja: "アテンション" } },
  { id: "mlp", tone: 2, name: { en: "MLPs", ja: "MLP" } },
  { id: "norms", tone: 3, name: { en: "layer norms", ja: "層正規化" } },
] as const satisfies readonly { id: string; tone: number; name: Bi }[];
const same = (a: Size, b: Size) => (Object.keys(a) as (keyof Size)[]).every((k) => a[k] === b[k]);
const full = (n: number) => n.toLocaleString("en");

export function CountStage() {
  const t = useT();
  const [size, setSize] = useState<Size>(PRESETS.small);
  const [before, setBefore] = useState<number | null>(null);
  const counts = countWeights(size);
  const preset = (Object.keys(PRESETS) as Preset[]).find((p) => same(PRESETS[p], size));
  const change = (next: Partial<Size>) => {
    setBefore(counts.total);
    setSize({ ...size, ...next });
  };
  const blocks = counts.attention + counts.mlp;
  const ratio = before ? counts.total / before : 1;

  return (
    <div>
      <div className="viz-choice" role="group" aria-label={t({ en: "Published models", ja: "公開されているモデル" })}>
        {(Object.keys(PRESETS) as Preset[]).map((p) => (
          <button
            key={p}
            type="button"
            className={preset === p ? "viz-pill on" : "viz-pill"}
            onClick={() => {
              setBefore(null);
              setSize(PRESETS[p]);
            }}
          >
            {NAMES[p]}
          </button>
        ))}
      </div>
      <div className="nl-two">
        <div>
          <Slider label={{ en: "blocks", ja: "ブロックの数" }} value={size.layers} min={1} max={96} step={1} onChange={(layers) => change({ layers })} />
          <Slider label={{ en: "vector size d", ja: "ベクトルの次元数 d" }} value={size.size} min={64} max={4096} step={64} onChange={(d) => change({ size: d })} />
          <Slider label={{ en: "heads in each block", ja: "ブロックごとのヘッドの数" }} value={Math.max(0, HEADS.indexOf(size.heads))} min={0} max={HEADS.length - 1} step={1} format={(i) => String(HEADS[i])} onChange={(i) => change({ heads: HEADS[i]! })} />
          <Slider label={{ en: "vocabulary", ja: "語彙サイズ" }} value={size.vocabulary} min={257} max={200_257} step={5000} format={full} onChange={(vocabulary) => change({ vocabulary })} />
          <Slider label={{ en: "context window", ja: "コンテキストウィンドウ" }} value={size.context} min={1024} max={131_072} step={1024} format={full} onChange={(context) => change({ context })} />
        </div>
        <div>
          <p className="nl-cap">
            <T en="Parameters" ja="パラメータ数" />
          </p>
          <p className="tf-total" aria-live="polite">
            {full(counts.total)}
          </p>
          <Bars bars={PARTS.map((p) => ({ id: p.id, name: p.name, value: counts[p.id], tone: p.tone }))} max={counts.total} format={(v) => (v >= 1e9 ? `${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${(v / 1e3).toFixed(1)}K`)} />
        </div>
      </div>
      <Readout>
        {preset && (before === null || ratio !== 1) ? (
          <T
            en={`This is ${NAMES[preset]}, and the total matches the published model to the last digit. ${Math.round((blocks / counts.total) * 100)}% of the parameters sit in the blocks, and the MLPs hold twice as many as attention.`}
            ja={`これは${NAMES[preset]}です。合計は、公開されているモデルと1の位まで一致します。パラメータの${Math.round((blocks / counts.total) * 100)}%はブロックの中にあり、MLPにはアテンションの2倍のパラメータがあります。`}
          />
        ) : ratio === 1 ? (
          <T en="The total did not move. More heads only cut the same matrices into thinner slices." ja="合計は変わりません。ヘッドを増やしても、同じ行列をもっと細く切り分けるだけだからです。" />
        ) : (
          <T
            en={`The total is now ${ratio >= 1 ? `${ratio.toFixed(2)} times as large` : `${Math.round(ratio * 100)}% of what it was`}. Every matrix in a block has d rows and a multiple of d columns, so doubling d makes the blocks four times as large. Doubling the blocks only doubles them.`}
            ja={`合計は、直前の${ratio >= 1 ? `${ratio.toFixed(2)}倍` : `${Math.round(ratio * 100)}%`}になりました。ブロックの中の行列は、縦も横もdに比例するので、dを2倍にするとブロックは4倍の大きさになります。ブロックの数を2倍にしても、2倍にしかなりません。`}
          />
        )}
      </Readout>
    </div>
  );
}
