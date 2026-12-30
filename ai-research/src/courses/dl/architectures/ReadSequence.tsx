import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, PlayerControls, Plot, Readout, Slider, toneColor, usePlayer } from "../../../components/viz";
import { WORDS, gap, read, type CellId } from "./memory";

const CELLS: Readonly<Record<CellId, Bi>> = {
  rnn: { en: "Simple RNN", ja: "単純なRNN" },
  lstm: { en: "LSTM", ja: "LSTM" },
};
const KNOB: Readonly<Record<CellId, Bi>> = {
  rnn: { en: "Weight on the old state", ja: "前の状態に掛ける重み" },
  lstm: { en: "Forget gate (1 keeps everything)", ja: "忘却ゲート（1ならすべて保持）" },
};

export function ReadSequence() {
  const t = useT();
  const [cell, setCell] = useState<CellId>("rnn");
  const [keep, setKeep] = useState(0.8);
  const player = usePlayer(WORDS, 260);
  const now = player.i;
  const gaps = gap(cell, keep);
  const share = gaps[now]! / gaps[0]!;
  const line = (first: 1 | -1) =>
    read(cell, keep, first)
      .slice(0, now + 1)
      .map((v, i) => [i + 1, v] as const);

  return (
    <div>
      <Choice label={{ en: "Network", ja: "ネットワーク" }} options={CELLS} value={cell} onChange={(v) => (setCell(v), player.go(0))} />
      <Canvas
        height={86}
        label={{
          en: "The same cell reads one word after another. The filling shows how much of the first word is left",
          ja: "同じセルが単語を1つずつ読んでいく。塗られた高さは、最初の単語がどれだけ残っているかを表す",
        }}
      >
        {({ w }) => {
          const s = Math.max(3, Math.min((w - 8) / WORDS, 34));
          const left = (w - s * WORDS) / 2;
          return (
            <>
              <text x={left} y={16} className="viz-tick">
                {t({ en: "First word", ja: "最初の単語" })}
              </text>
              <text x={left + s * WORDS} y={16} textAnchor="end" className="viz-tick">
                {t({ en: `Word ${WORDS}`, ja: `${WORDS}番目の単語` })}
              </text>
              {gaps.map((g, i) => {
                const h = 46 * Math.min(1, g / gaps[0]!);
                return (
                  <g key={i} opacity={i <= now ? 1 : 0.3}>
                    <rect
                      x={left + i * s + 1.5}
                      y={26}
                      width={s - 3}
                      height={46}
                      rx={4}
                      style={{ fill: "var(--panel-2)", stroke: i === now ? "var(--accent)" : "var(--line)" }}
                      strokeWidth={i === now ? 2.5 : 1}
                    />
                    {i <= now && (
                      <g style={{ fill: toneColor(3) }}>
                        <motion.rect
                          x={left + i * s + 3}
                          width={s - 6}
                          rx={2}
                          initial={{ y: 72, height: 0 }}
                          animate={{ y: 72 - h, height: h }}
                          transition={{ duration: 0.25 }}
                        />
                      </g>
                    )}
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
      <Plot
        x={[1, WORDS]}
        y={[-1, 1]}
        height={250}
        xLabel={{ en: "Words read so far", ja: "これまでに読んだ単語の数" }}
        yLabel={{ en: "Hidden state", ja: "隠れ状態" }}
        label={{ en: "The hidden state after each word, for two different first words", ja: "最初の単語が違う2つの場合の、各単語を読んだあとの隠れ状態" }}
        series={[
          { id: "a", tone: 1, name: { en: "The first word was Mary", ja: "最初の単語がMary" }, y: line(1) },
          { id: "b", tone: 2, dashed: true, name: { en: "The first word was John", ja: "最初の単語がJohn" }, y: line(-1) },
        ]}
      />
      <Readout>
        <T
          en={`After ${now + 1} ${now ? "words" : "word"}, ${(share * 100).toFixed(share < 0.01 ? 1 : 0)}% of the difference is left. `}
          ja={`${now + 1}語を読んだところで、違いは${(share * 100).toFixed(share < 0.01 ? 1 : 0)}%残っています。`}
        />
        {share > 0.3 ? (
          <T en="The network can still tell which name came first." ja="どちらの名前で始まったかを、まだ区別できます。" />
        ) : share > 0.03 ? (
          <T en="The trace of the first word is getting weak." ja="最初の単語の痕跡は、だいぶ薄くなっています。" />
        ) : (
          <T
            en="The two lines have merged. The network can no longer choose between her and his."
            ja="2本の線が重なりました。このあとにherとhisのどちらが来るべきかは、もうわかりません。"
          />
        )}
      </Readout>
      <PlayerControls player={player} />
      <div className="controls">
        <Slider label={KNOB[cell]} min={0.5} max={1} step={0.05} value={keep} onChange={setKeep} />
      </div>
    </div>
  );
}
