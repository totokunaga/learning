import { useState } from "react";
import { Choice, Readout, Slider, Stats, plural } from "../../../components/viz";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { join } from "../../nlp/shared/corpus";
import "../shared/pretrain.css";
import { logits, modelFor } from "./lm";
import { TREE_STARTS, type Pick } from "./scenes";
import { beamSteps, bestPath, survivors } from "./search";

type Width = "1" | "2" | "3" | "4";
const WIDTHS: Readonly<Record<Width, Bi>> = { "1": { en: "1 (greedy)", ja: "1（貪欲）" }, "2": { en: "2", ja: "2" }, "3": { en: "3", ja: "3" }, "4": { en: "4", ja: "4" } };
const DEPTH = 5;
const W = 400;
const ROW = 62;
const TOP = 26;
const BOX = 96;
const xOf = (i: number, n: number) => W / 2 + (i - (n - 1) / 2) * (BOX + 4);
const yOf = (row: number) => TOP + row * ROW;
const oneIn = (logp: number) => Math.round(Math.exp(-logp)).toLocaleString();

export function BeamTree() {
  const t = useT();
  const lang = useLang();
  const [pick, setPick] = useState<Pick>("a");
  const [width, setWidth] = useState<Width>("1");
  const [shown, setShown] = useState(DEPTH);
  const m = modelFor(lang);
  const start = TREE_STARTS[lang][pick];
  const all = beamSteps(m, start, Number(width), DEPTH);
  const steps = all.slice(0, shown);
  const path = bestPath(steps);
  const alive = survivors(steps);
  const greedy = beamSteps(m, start, 1, shown);
  const bestWords = path.map((i, d) => steps[d]![i]!.word);
  const best = steps[shown - 1]![path[shown - 1]!]!.total;
  const greedyTotal = greedy[shown - 1]![0]!.total;
  const z = logits(m, start);
  const first = bestWords[0]!;
  const rank = Array.from(z).filter((v) => v > z[m.index.get(first)!]!).length + 1;
  const context = join[lang](start);
  const options = Object.fromEntries(
    (Object.keys(TREE_STARTS[lang]) as Pick[]).map((k) => {
      const label = `${join[lang](TREE_STARTS[lang][k])} …`;
      return [k, { en: label, ja: label }];
    }),
  ) as Record<Pick, Bi>;
  const height = yOf(DEPTH) + 26;

  return (
    <div>
      <Choice label={{ en: "Text so far", ja: "ここまでの文章" }} options={options} value={pick} onChange={setPick} />
      <div className="controls">
        <Choice label={{ en: "Beam width", ja: "ビーム幅" }} options={WIDTHS} value={width} onChange={setWidth} />
        <Slider label={{ en: "Steps", ja: "ステップ" }} value={shown} min={1} max={DEPTH} step={1} format={(v) => t({ en: `${v} ${plural(v, "word")}`, ja: `${v}語` })} onChange={(v) => setShown(Math.round(v))} />
      </div>
      <svg className="dec-tree" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={t({ en: `Beam search tree after "${context}", width ${width}`, ja: `「${context}」に続くビームサーチの木、ビーム幅${width}` })}>
        {steps.map((row, d) =>
          row.map((n, i) => {
            const px = d === 0 ? W / 2 : xOf(n.parent, steps[d - 1]!.length);
            const on = path[d] === i && (d === 0 || path[d - 1] === n.parent);
            return <line key={`l${d}-${i}`} className={on ? "best" : alive[d]![i] ? undefined : "drop"} x1={px} y1={yOf(d) + 20} x2={xOf(i, row.length)} y2={yOf(d + 1) - 20} />;
          }),
        )}
        <g className="dec-node start">
          <rect x={W / 2 - 80} y={yOf(0) - 18} width={160} height={36} rx={6} />
          <text x={W / 2} y={yOf(0) + 5}>
            {context}
          </text>
        </g>
        {steps.map((row, d) =>
          row.map((n, i) => {
            const x = xOf(i, row.length);
            const y = yOf(d + 1);
            const cls = path[d] === i ? "dec-node best" : alive[d]![i] ? "dec-node" : "dec-node drop";
            return (
              <g key={`n${d}-${i}`} className={cls}>
                <rect x={x - BOX / 2} y={y - 21} width={BOX} height={42} rx={6} />
                <text x={x} y={y - 2}>
                  {n.word}
                </text>
                <text className="lp" x={x} y={y + 15}>
                  {n.total.toFixed(2)}
                </text>
              </g>
            );
          }),
        )}
      </svg>
      <p className="pre-note">
        {t({
          en: "Each box is one kept text, ending with that word. The number under it is the text's log-probability so far, the sum over its words. Thick: the best text. Dashed: texts that were kept for a while, then dropped.",
          ja: "それぞれの箱は保持している文章の1つで、その語で終わっています。下の数は、ここまでの文章の対数確率で、各語の対数確率の和です。太線はいちばんよい文章、破線はしばらく保持したあとで捨てた文章です。",
        })}
      </p>
      <Stats
        items={[
          { name: { en: "Best text found", ja: "見つけたいちばんよい文章" }, value: join[lang](bestWords) },
          { name: { en: "Its log-probability", ja: "その対数確率" }, value: t({ en: `${best.toFixed(2)}, a chance of 1 in ${oneIn(best)}`, ja: `${best.toFixed(2)}、確率は${oneIn(best)}分の1` }) },
          { name: { en: "Greedy decoding's text", ja: "貪欲デコードの文章" }, value: `${join[lang](greedy.map((s) => s[0]!.word))} (${greedyTotal.toFixed(2)})` },
        ]}
      />
      <Readout>
        {width === "1" ? (
          <T
            en="Width 1 is greedy decoding: one text, extended by its single most likely word at each step. It never goes back. Try width 2."
            ja="ビーム幅1は貪欲デコードです。文章を1つだけ持ち、各ステップで確率がいちばん高い語を1つ足します。後戻りはしません。ビーム幅を2にしてみましょう。"
          />
        ) : best > greedyTotal + 0.01 ? (
          <T
            en={`Keeping ${width} texts found one ${Math.exp(best - greedyTotal).toFixed(1)} times as likely as greedy decoding's after ${shown} words.${rank > 1 ? ` It starts with "${first}", which was only choice number ${rank} for the first word.` : ""}`}
            ja={`${width}つの文章を保持すると、${shown}語の時点で、貪欲デコードの文章より${Math.exp(best - greedyTotal).toFixed(1)}倍確率の高い文章が見つかりました。${rank > 1 ? `その最初の語「${first}」は、1語目の候補としては${rank}番目でした。` : ""}`}
          />
        ) : (
          <T
            en={`After ${shown} ${plural(shown, "word")}, width ${width} ends with the same text as greedy decoding. Add steps or widen the beam.`}
            ja={`${shown}語の時点では、ビーム幅${width}でも貪欲デコードと同じ文章になります。ステップを増やすか、ビームを広げましょう。`}
          />
        )}
      </Readout>
    </div>
  );
}
