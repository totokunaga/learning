import { useState } from "react";
import { Choice, Readout, Slider, Stats, finePercent } from "../../../components/viz";
import { T, joinWords, useLang, useT, type Bi } from "../../../i18n";
import { rng } from "../../../lib/math";
import "../shared/pretrain.css";
import { followed, logits, modelFor } from "./lm";
import { Words } from "./Words";
import { SHAPE_STARTS, type Pick } from "./scenes";
import { writeSampled } from "./search";
import { argmax, shape, type Cut, type Settings } from "./warp";

const SHOWN = 8;
const LENGTH = 20;
const CUT_NAMES: Readonly<Record<Exclude<Cut, null>, Bi>> = {
  temperature: { en: "cut (T = 0)", ja: "除外（T = 0）" },
  k: { en: "cut (top-k)", ja: "除外（top-k）" },
  p: { en: "cut (top-p)", ja: "除外（top-p）" },
  min: { en: "cut (min-p)", ja: "除外（min-p）" },
};

export function ShapeSample() {
  const t = useT();
  const lang = useLang();
  const [pick, setPick] = useState<Pick>("a");
  const [s, setS] = useState<Settings>({ temperature: 1, topK: 0, topP: 1, minP: 0 });
  const [seed, setSeed] = useState(0);
  const m = modelFor(lang);
  const start = SHAPE_STARTS[lang][pick];
  const shaped = shape(logits(m, start), s);
  const order = Array.from(shaped.scaled.keys()).sort((a, b) => shaped.scaled[b]! - shaped.scaled[a]!);
  const top = order.slice(0, SHOWN);
  const rest = order.slice(SHOWN);
  const restScaled = rest.reduce((a, i) => a + shaped.scaled[i]!, 0);
  const restFinal = rest.reduce((a, i) => a + shaped.final[i]!, 0);
  const restIn = rest.filter((i) => !shaped.cut[i]).length;
  const kept = shaped.cut.filter((c) => !c).length;
  const tail = m.words.reduce((a, w, i) => a + (followed(m, start, w) ? 0 : shaped.final[i]!), 0);
  const best = shaped.final[argmax(shaped.final)]!;
  const max = Math.max(shaped.scaled[top[0]!]!, restScaled);
  const text = seed ? writeSampled(m, start, s, rng(seed), { length: LENGTH, penalty: 1, stop: true }) : [];
  const context = joinWords(lang, start);
  const set = (k: keyof Settings) => (v: number) => setS((old) => ({ ...old, [k]: Math.round(v * 100) / 100 }));
  const off = t({ en: "off", ja: "オフ" });
  const options = Object.fromEntries(
    (Object.keys(SHAPE_STARTS[lang]) as Pick[]).map((k) => {
      const label = `${joinWords(lang, SHAPE_STARTS[lang][k])} …`;
      return [k, { en: label, ja: label }];
    }),
  ) as Record<Pick, Bi>;

  return (
    <div>
      <Choice label={{ en: "Text so far", ja: "ここまでの文章" }} options={options} value={pick} onChange={(v) => (setPick(v), setSeed(0))} />
      <div className="dec-knobs">
        <Slider label={{ en: "Temperature", ja: "温度" }} value={s.temperature} min={0} max={2} step={0.1} format={(v) => (v === 0 ? t({ en: "0 (greedy)", ja: "0（貪欲）" }) : v.toFixed(1))} onChange={set("temperature")} />
        <Slider label={{ en: "Top-k", ja: "top-k" }} value={s.topK} min={0} max={20} step={1} format={(v) => (v === 0 ? off : `k = ${v}`)} onChange={set("topK")} />
        <Slider label={{ en: "Top-p", ja: "top-p" }} value={s.topP} min={0.1} max={1} step={0.05} format={(v) => (v >= 1 ? off : `p = ${v.toFixed(2)}`)} onChange={set("topP")} />
        <Slider label={{ en: "Min-p", ja: "min-p" }} value={s.minP} min={0} max={0.5} step={0.05} format={(v) => (v === 0 ? off : v.toFixed(2))} onChange={set("minP")} />
      </div>
      <p className="pre-cap">{t({ en: `Chance of each next word after "${context}"`, ja: `「${context}」の次に来る語の確率` })}</p>
      <div className="dec-bars">
        {top.map((i) => (
          <div key={m.words[i]} className={shaped.cut[i] ? "dec-row cut" : "dec-row"}>
            <span className="dec-word">{m.words[i]}</span>
            <span className="dec-track">
              <i style={{ width: `${(shaped.scaled[i]! / max) * 100}%` }} />
            </span>
            <span className="dec-val">{shaped.cut[i] ? t(CUT_NAMES[shaped.cut[i]!]) : finePercent(shaped.final[i]!)}</span>
          </div>
        ))}
        <div className={restIn ? "dec-row rest" : "dec-row rest cut"}>
          <span className="dec-word">{t({ en: `${rest.length.toLocaleString()} other words (${restIn.toLocaleString()} still in)`, ja: `ほかの${rest.length.toLocaleString()}語（候補は${restIn.toLocaleString()}語）` })}</span>
          <span className="dec-track">
            <i style={{ width: `${(restScaled / max) * 100}%` }} />
          </span>
          <span className="dec-val">{restIn ? finePercent(restFinal) : t({ en: "cut", ja: "除外" })}</span>
        </div>
      </div>
      <p className="pre-note">
        {t({
          en: "Bars: the chance after temperature. Numbers: the chance a word is drawn with, once the cut words are gone and the rest are scaled up to add to 100%.",
          ja: "棒は温度をかけたあとの確率です。数字は、除外した語を取り除き、残りを合計100%になるように大きくした、実際に引かれる確率です。",
        })}
      </p>
      <div className="dec-write">
        <button type="button" className="viz-pill" onClick={() => setSeed((v) => v + 1)}>
          {t({ en: `Write ${LENGTH} words`, ja: `${LENGTH}語書く` })}
        </button>
        {seed > 0 && <span className="pre-note">{t({ en: `Draw number ${seed}. Move a slider to rewrite it with the same random numbers.`, ja: `${seed}回目の抽選です。スライダーを動かすと、同じ乱数のまま書き直します。` })}</span>}
      </div>
      {seed > 0 && <Words lang={lang} model={m} start={start} words={text} marks="tail" />}
      <Stats
        items={[
          { name: { en: "Words in the running", ja: "候補の語" }, value: t({ en: `${kept.toLocaleString()} of ${m.words.length.toLocaleString()}`, ja: `${m.words.length.toLocaleString()}語のうち${kept.toLocaleString()}語` }) },
          { name: { en: "Chance of the top word", ja: "いちばん上の語の確率" }, value: finePercent(best) },
          { name: { en: "Chance of a word never seen after these two", ja: "この2語のあとに一度も出なかった語の確率" }, value: finePercent(tail) },
        ]}
      />
      <Readout>
        {s.temperature === 0 ? (
          <T
            en={`Temperature 0 is greedy decoding: "${m.words[order[0]!]}" every time. Press Write again and you get the same text.`}
            ja={`温度0は貪欲デコードです。毎回「${m.words[order[0]!]}」が選ばれます。もう一度「書く」を押しても、同じ文章になります。`}
          />
        ) : tail >= 0.1 ? (
          <T
            en={`${Math.round(1 / tail) >= 2 ? `About 1 draw in ${Math.round(1 / tail)} picks` : `${finePercent(tail)} of draws pick`} a word that never followed "${context}" in the book. Over ${LENGTH} words these add up, and the text drifts. Lower the temperature, or cut the tail with top-p or min-p.`}
            ja={`${Math.round(1 / tail) >= 2 ? `およそ${Math.round(1 / tail)}回に1回` : `抽選の${finePercent(tail)}で`}、本の中で「${context}」のあとに一度も出なかった語を引きます。${LENGTH}語も書けば、それが積み重なって文章がずれていきます。温度を下げるか、top-pやmin-pで裾を切りましょう。`}
          />
        ) : kept === 1 ? (
          <T
            en={`Only "${m.words[order[0]!]}" is left, so every draw picks it, as greedy decoding would.`}
            ja={`候補は「${m.words[order[0]!]}」の1語だけなので、毎回この語を引きます。貪欲デコードと同じです。`}
          />
        ) : kept < m.words.length ? (
          <T
            en={`${kept} words are left, and the top one gets ${finePercent(best)}. The words never seen after "${context}" get ${finePercent(tail)} together.`}
            ja={`候補は${kept}語で、いちばん上の語の確率は${finePercent(best)}です。「${context}」のあとに一度も出なかった語の確率は、合わせて${finePercent(tail)}です。`}
          />
        ) : (
          <T
            en={`At temperature ${s.temperature.toFixed(1)}, the top word gets ${finePercent(best)} and the words never seen after "${context}" get ${finePercent(tail)} together. Nothing is cut yet.`}
            ja={`温度${s.temperature.toFixed(1)}では、いちばん上の語が${finePercent(best)}、「${context}」のあとに一度も出なかった語が合わせて${finePercent(tail)}です。まだ何も除外していません。`}
          />
        )}
      </Readout>
    </div>
  );
}
