import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, useLang, type Bi } from "../../../i18n";
import { Bars, Canvas, Choice, Legend, PlayerControls, Readout, Stats, plain, toneColor, twoDecimals, usePlayer } from "../../../components/viz";
import { guesses, perplexity, read, train, type Reach } from "./letters";
import { SAMPLES, STORY, type SampleId } from "./story";
import "./Lesson.css";

const REACH: Readonly<Record<`${Reach}`, Bi>> = {
  "0": { en: "none", ja: "なし" },
  "1": { en: "1", ja: "1" },
  "2": { en: "2", ja: "2" },
  "3": { en: "3", ja: "3" },
};
const REACHES = [0, 1, 2, 3] as const;
const TEXTS: Readonly<Record<SampleId, Bi>> = {
  similar: { en: "A new sentence", ja: "新しい文" },
  scrambled: { en: "The same letters, scrambled", ja: "同じ文字をばらばらにした列" },
};
/** The surprise that fills the height of the chart, in bits. */
const TOP = 10;
/** Letters per row. A phone fits about 16. */
const rowOn = (narrow: boolean, n: number) => (narrow && n > 17 ? 15 : n);
const show = (c: string) => (c === " " ? "␣" : c);
const one = (v: number) => plain(Number(v.toFixed(1)));

export function LetterReader() {
  const t = useT();
  const lang = useLang();
  const [reach, setReach] = useState<`${Reach}`>("2");
  const [sample, setSample] = useState<SampleId>("similar");
  const model = useMemo(() => train(STORY[lang]), [lang]);
  const reads = useMemo(() => read(model, SAMPLES[sample][lang], Number(reach) as Reach), [model, sample, lang, reach]);
  const player = usePlayer(reads.length, 420);
  const now = reads[player.i]!;
  const all = useMemo(() => guesses(model, now.seen), [model, now.seen]);
  const bars = all.slice(0, 4).map((g) => ({ id: g.letter, name: show(g.letter), value: g.p, tone: g.letter === now.letter ? (2 as const) : (1 as const) }));
  const last = player.i === reads.length - 1;
  const finals = useMemo(() => REACHES.map((k) => ({ k, bits: read(model, SAMPLES[sample][lang], k).at(-1)!.average })), [model, sample, lang]);
  if (!bars.some((b) => b.id === now.letter)) bars.push({ id: now.letter, name: show(now.letter), value: now.p, tone: 2 });

  return (
    <div>
      <Choice label={{ en: "Letters it can look back on", ja: "さかのぼって見える文字数" }} options={REACH} value={reach} onChange={setReach} />
      <Choice label={{ en: "Text to read", ja: "読む文章" }} options={TEXTS} value={sample} onChange={setSample} />
      <div className="mx-panel-title">{t({ en: "Surprise at each letter, in bits", ja: "1文字ごとの驚き（ビット）" })}</div>
      <Canvas height={(w) => (w < 480 ? Math.ceil(reads.length / rowOn(true, reads.length)) * 122 : 170)} label={{ en: "Surprise at each letter of the text", ja: "文章の各文字に対する驚き" }}>
        {({ w, narrow, h }) => {
          const perRow = rowOn(narrow, reads.length);
          const rows = Math.ceil(reads.length / perRow);
          const [cell, rowH] = [Math.min(44, w / perRow), h / rows];
          const left = (w - cell * Math.min(perRow, reads.length)) / 2;
          return reads.map((r, i) => {
            const [x, base] = [left + (i % perRow) * cell, Math.floor(i / perRow) * rowH + rowH - 24];
            const tall = (Math.min(r.bits, TOP) / TOP) * (rowH - 44);
            const seen = i < player.i && i >= player.i - [...now.seen].length;
            return (
              <g key={i} opacity={i <= player.i ? 1 : 0.28}>
                <g style={{ fill: toneColor(2) }}>
                  <motion.rect initial={false} animate={{ height: i <= player.i ? tall : 0, y: i <= player.i ? base - tall : base }} transition={{ duration: 0.25 }} x={x + cell * 0.14} width={cell * 0.72} rx={2} />
                </g>
                {i === player.i && (
                  <text className="viz-tick mx-halo" x={x + cell / 2} y={base - tall - 5} textAnchor="middle">
                    {one(r.bits)}
                  </text>
                )}
                {(seen || i === player.i) && <rect className={seen ? "info-seen" : "info-now"} x={x + 1} y={base + 3} width={cell - 2} height={20} rx={4} />}
                <text className="mono" x={x + cell / 2} y={base + 18} textAnchor="middle" fontWeight={i === player.i ? 800 : 500}>
                  {show(r.letter)}
                </text>
              </g>
            );
          });
        }}
      </Canvas>
      <PlayerControls player={player} />
      <div className="info-guess">
        <div className="mx-panel-title">
          {now.seen === ""
            ? t({ en: "What the model expected here, with no letters to look at", ja: "手がかりになる文字がないときの、モデルの予測" })
            : t({ en: `What the model expected after "${[...now.seen].map(show).join("")}"`, ja: `「${[...now.seen].map(show).join("")}」の次に来るとモデルが予測した文字` })}
        </div>
        <Bars bars={bars} max={1} format={(v) => (v < 0.001 ? "< 0.1%" : `${(v * 100).toFixed(1)}%`)} />
        <Legend
          items={[
            { tone: 2, name: { en: "The letter that really came", ja: "実際に来た文字" } },
            { tone: 1, name: { en: "Other letters", ja: "ほかの文字" } },
          ]}
        />
      </div>
      <Stats
        items={[
          { name: { en: "Surprise at this letter", ja: "この文字に対する驚き" }, value: t({ en: `${one(now.bits)} bits`, ja: `${one(now.bits)}ビット` }) },
          { name: { en: "Average so far: cross-entropy", ja: "ここまでの平均（交差エントロピー）" }, value: t({ en: `${twoDecimals(now.average)} bits`, ja: `${twoDecimals(now.average)}ビット` }) },
          { name: { en: "Perplexity", ja: "パープレキシティ" }, value: one(perplexity(now.average)) },
        ]}
      />
      <Readout>
        {!last ? (
          <T
            en={`The model gave "${show(now.letter)}" a probability of ${(now.p * 100).toFixed(1)}%, so its surprise is ${one(now.bits)} bits. ${now.bits < 1 ? "It expected this letter." : now.bits > 4 ? "It did not expect this at all." : "It was not sure."}`}
            ja={`モデルは「${show(now.letter)}」に${(now.p * 100).toFixed(1)}%の確率を割り当てていたので、驚きは${one(now.bits)}ビットです。${now.bits < 1 ? "予想どおりの文字でした。" : now.bits > 4 ? "まったく予想していなかった文字です。" : "確信はありませんでした。"}`}
          />
        ) : perplexity(now.average) > model.alphabet.length ? (
          <T
            en={`The average surprise is ${twoDecimals(now.average)} bits, a perplexity of ${one(perplexity(now.average))}. The text only uses ${model.alphabet.length} different characters, so this is worse than guessing blindly. The model was sure of itself, and it was wrong.`}
            ja={`驚きの平均は${twoDecimals(now.average)}ビットで、パープレキシティは${one(perplexity(now.average))}です。使われる文字は${model.alphabet.length}種類しかないので、当てずっぽうより悪い成績です。モデルは自信を持って予測し、それが外れたのです。`}
          />
        ) : (
          <T
            en={`Over the whole text, the average surprise is ${twoDecimals(now.average)} bits. The model was as unsure as if it had picked among ${one(perplexity(now.average))} equally likely letters each time.`}
            ja={`文章全体での驚きの平均は${twoDecimals(now.average)}ビットです。つまり、モデルは毎回、同じ確率の${one(perplexity(now.average))}個の文字から1つを選ぶのと同じくらい迷っていました。`}
          />
        )}
      </Readout>
      {last && (
        <div className="info-guess">
          <div className="mx-panel-title">{t({ en: "Average surprise over this whole text", ja: "この文章全体での驚きの平均" })}</div>
          <Bars
            bars={finals.map(({ k, bits }) => ({
              id: `${k}`,
              name: { en: `looks back on ${k}`, ja: `${k}文字さかのぼる` },
              value: bits,
              tone: 2,
              off: k !== Number(reach),
            }))}
            max={TOP}
            format={twoDecimals}
          />
        </div>
      )}
    </div>
  );
}
