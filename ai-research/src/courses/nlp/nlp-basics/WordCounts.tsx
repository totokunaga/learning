import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT } from "../../../i18n";
import { Bars, Legend, PlayerControls, Plot, Readout, Slider, Stats, plain, toneColor, usePlayer } from "../../../components/viz";
import { BOOK, isWord, pieces } from "../shared/corpus";
import { onceOnly, rankWords, readingStops, sampleRanks, zipfConstant } from "./zipf";

/** With fewer words than this, a fitted line says nothing. */
const ENOUGH = 1000;

export function WordCounts() {
  const t = useT();
  const lang = useLang();
  const words = useMemo(() => pieces[lang](BOOK[lang]).filter(isWord), [lang]);
  const stops = useMemo(() => readingStops(words.length), [words]);
  const player = usePlayer(stops.length, 420);
  const read = stops[player.i]!;
  const ranked = useMemo(() => rankWords(words.slice(0, read)), [words, read]);
  const [spot, setSpot] = useState(0);
  const rank = Math.max(1, Math.min(ranked.length, Math.round(ranked.length ** spot)));
  const here = ranked[rank - 1]!;
  const c = useMemo(() => zipfConstant(ranked), [ranked]);
  const guess = c / rank;
  const once = onceOnly(ranked);
  const fits = read >= ENOUGH;
  const top = ranked.slice(0, 7);
  const count = (n: number) => t({ en: n === 1 ? "once" : `${plain(n)} times`, ja: `${plain(n)}回` });

  return (
    <div>
      <div className="nl-two">
        <div>
          <p className="nl-cap">
            <T en={`The most common words after ${plain(read)} words`} ja={`${plain(read)}語まで読んだときの上位の単語`} />
          </p>
          <Bars bars={top.map((r, i) => ({ id: r.word, name: `${i + 1}. ${r.word}`, value: r.count }))} max={top[0]!.count} />
        </div>
        <Plot
          x={[1, 3000]}
          y={[0.7, 2500]}
          xScale="log"
          yScale="log"
          xFormat={plain}
          yFormat={plain}
          height={280}
          xLabel={{ en: "Rank (1 is the most common word)", ja: "順位（1位がいちばん多い単語）" }}
          yLabel={{ en: "Times it appears", ja: "出てくる回数" }}
          label={{ en: "Rank and count of each word, on scales where each step is ten times the last", ja: "各単語の順位と回数。目盛りは10倍ごと" }}
        >
          {(f) => (
            <>
              {fits && <path d={f.path([[1, c], [3000, c / 3000]])} clipPath={f.clip} className="viz-line" style={{ stroke: toneColor(4) }} strokeDasharray="6 5" />}
              {sampleRanks(ranked.length).map((r) => (
                <circle key={r} cx={f.x(r)} cy={f.y(ranked[r - 1]!.count)} r={3.5} style={{ fill: toneColor(1) }} />
              ))}
              <g style={{ stroke: toneColor(2), fill: "none" }}>
                <motion.circle initial={false} animate={{ cx: f.x(rank), cy: f.y(here.count) }} transition={{ duration: 0.15 }} r={9} strokeWidth={3} />
              </g>
            </>
          )}
        </Plot>
      </div>
      <Legend
        items={[
          { tone: 1, name: { en: "Words of the book", ja: "この本の単語" } },
          { tone: 4, dashed: true, name: { en: "Zipf's law", ja: "ジップの法則" } },
          { tone: 2, name: { en: "The word you picked", ja: "選んだ単語" } },
        ]}
      />
      <PlayerControls player={player} />
      <div className="controls">
        <Slider label={{ en: "Pick a word by rank:", ja: "順位で単語を選ぶ：" }} min={0} max={1} step={0.01} value={spot} onChange={setSpot} format={() => t({ en: `${plain(rank)}, "${here.word}"`, ja: `${plain(rank)}位「${here.word}」` })} />
      </div>
      <Stats
        items={[
          { name: { en: "Words read", ja: "読んだ単語" }, value: plain(read) },
          { name: { en: "Different words", ja: "単語の種類" }, value: plain(ranked.length) },
          { name: { en: "Seen only once", ja: "1回しか出てこない単語" }, value: `${plain(once)} (${Math.round((once / ranked.length) * 100)}%)` },
        ]}
      />
      <Readout>
        <T
          en={`"${here.word}" is at rank ${plain(rank)} and appears ${count(here.count)}. ${fits ? `Zipf's law expects ${guess < 1 ? "less than once" : `about ${plain(Math.round(guess))}`}. ` : ""}${player.i === stops.length - 1 ? `Even after the whole text, ${Math.round((once / ranked.length) * 100)}% of the different words were seen a single time.` : "Read on and see whether the rare words go away."}`}
          ja={`「${here.word}」は${plain(rank)}位で、${count(here.count)}出てきます。${fits ? `ジップの法則から予想される回数は${guess < 1 ? "1回未満" : `約${plain(Math.round(guess))}回`}です。` : ""}${player.i === stops.length - 1 ? `最後まで読んでも、単語の種類のうち${Math.round((once / ranked.length) * 100)}%は1回しか出てきません。` : "さらに読み進めて、めったに出てこない単語が減るかどうかを確かめましょう。"}`}
        />
      </Readout>
    </div>
  );
}
