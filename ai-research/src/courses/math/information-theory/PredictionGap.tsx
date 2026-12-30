import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Legend, Readout, plain, toneColor } from "../../../components/viz";
import { Columns } from "./Columns";
import { crossEntropy, FIRST_GUESS, kl, TRUTH } from "./gap";
import { entropy, surprise, withShare } from "./questions";
import "./Lesson.css";

const WORDS: readonly Bi[] = [
  { en: "mat", ja: "マット" },
  { en: "sofa", ja: "ソファ" },
  { en: "floor", ja: "床" },
  { en: "roof", ja: "屋根" },
];
type Which = "q" | "p";
const DRAG: Readonly<Record<Which, Bi>> = { q: { en: "The prediction", ja: "予測" }, p: { en: "The truth", ja: "本当の確率" } };
const SCALE = 7;
const two = (v: number) => plain(Number(Math.max(0, v).toFixed(2)));

export function PredictionGap() {
  const t = useT();
  const [p, setP] = useState<readonly number[]>(TRUTH);
  const [q, setQ] = useState<readonly number[]>(FIRST_GUESS);
  const [which, setWhich] = useState<Which>("q");
  const [h, ce, gap] = [entropy(p), crossEntropy(p, q), kl(p, q)];
  /** The word that adds the most to the gap. */
  const costs = p.map((v, i) => v * (surprise(q[i]!) - surprise(v)));
  const worst = costs.indexOf(Math.max(...costs));

  return (
    <div>
      <p className="info-context">{t({ en: "The cat sat on the ___", ja: "猫が ___ の上に座った" })}</p>
      <Choice label={{ en: "Drag", ja: "動かすもの" }} options={DRAG} value={which} onChange={setWhich} />
      <Columns
        sets={[
          { id: "p", tone: 1, values: p, name: DRAG.p },
          { id: "q", tone: 2, values: q, name: DRAG.q },
        ]}
        names={WORDS}
        active={which}
        onDrag={(i, v) => (which === "q" ? setQ(withShare(q, i, v)) : setP(withShare(p, i, v)))}
        label={{ en: "True and predicted chance of each next word", ja: "次に来る単語の、本当の確率と予測した確率" }}
        maxWidth={620}
      />
      <Legend
        items={[
          { tone: 1, name: { en: "The truth, p", ja: "本当の確率 p" } },
          { tone: 2, name: { en: "The prediction, q", ja: "予測 q" } },
        ]}
      />
      <div className="info-bars">
      <Canvas height={132} maxWidth={760} label={{ en: "Entropy, and cross-entropy made of entropy plus KL divergence", ja: "エントロピーと、「エントロピー + KLダイバージェンス」でできた交差エントロピー" }}>
        {({ w }) => {
          const unit = (w - 4) / SCALE;
          const [a, b] = [h * unit, Math.min(ce, SCALE) * unit];
          return (
            <>
              <text x={2} y={14} fontWeight={600}>
                {t({ en: `Entropy: ${two(h)} bits`, ja: `エントロピー：${two(h)}ビット` })}
              </text>
              <g style={{ fill: toneColor(1) }}>
                <motion.rect initial={false} animate={{ width: a }} transition={{ duration: 0.15 }} x={2} y={22} height={24} rx={4} />
              </g>
              <text x={2} y={74} fontWeight={600}>
                {t({ en: `Cross-entropy: ${two(h)} + ${two(gap)} = ${two(ce)} bits`, ja: `交差エントロピー：${two(h)} + ${two(gap)} = ${two(ce)}ビット` })}
              </text>
              <g style={{ fill: toneColor(1) }}>
                <motion.rect initial={false} animate={{ width: a }} transition={{ duration: 0.15 }} x={2} y={82} height={24} rx={4} />
              </g>
              <g style={{ fill: toneColor(5) }}>
                <motion.rect initial={false} animate={{ x: 2 + a + 2, width: Math.max(0, b - a - 2) }} transition={{ duration: 0.15 }} y={82} height={24} rx={4} />
              </g>
              <motion.text initial={false} animate={{ x: Math.min(w - 140, 4 + a) }} transition={{ duration: 0.15 }} y={124} className="viz-tick">
                {t({ en: `↑ KL divergence: ${two(gap)}`, ja: `↑ KLダイバージェンス：${two(gap)}` })}
              </motion.text>
            </>
          );
        }}
      </Canvas>
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setQ(p)}>
          <T en="Predict the truth" ja="本当の確率どおりに予測" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setP(TRUTH);
            setQ(FIRST_GUESS);
          }}
        >
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <Readout>
        {gap < 0.005 ? (
          <T
            en="The prediction matches the truth, so the KL divergence is 0. The cross-entropy has reached its floor, the entropy. It is not 0, because the next word is still uncertain."
            ja="予測が本当の確率と一致したので、KLダイバージェンスは0です。交差エントロピーは、下限であるエントロピーまで下がりました。それでも0にならないのは、次の単語がまだ不確かだからです。"
          />
        ) : gap > 1.5 ? (
          <T
            en={`The word "${WORDS[worst]!.en}" comes up ${Math.round(p[worst]! * 100)}% of the time, but the prediction gave it only ${Math.round(q[worst]! * 100)}%. Being sure and wrong costs a lot of bits.`}
            ja={`「${WORDS[worst]!.ja}」は${Math.round(p[worst]! * 100)}%の割合で現れるのに、予測では${Math.round(q[worst]! * 100)}%しか割り当てていません。自信を持って間違えると、多くのビットを失います。`}
          />
        ) : (
          <T
            en={`Most of the gap comes from "${WORDS[worst]!.en}". The truth gives it ${Math.round(p[worst]! * 100)}% and the prediction ${Math.round(q[worst]! * 100)}%. Raise it to shrink the pink part.`}
            ja={`差の多くは「${WORDS[worst]!.ja}」から来ています。本当の確率は${Math.round(p[worst]! * 100)}%ですが、予測は${Math.round(q[worst]! * 100)}%です。この単語の予測を上げると、ピンクの部分が縮みます。`}
          />
        )}
      </Readout>
    </div>
  );
}
