import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Handle, Readout, toneColor } from "../../../components/viz";
import { clamp, dot, softmax } from "../../../lib/math";

/** Keys and values are set by hand. A trained model would learn them. Values: alive, round, an action. */
const WORDS: readonly { id: string; word: Bi; key: readonly [number, number]; value: readonly [number, number, number]; tag: readonly [number, number] }[] = [
  { id: "cat", word: { en: "cat", ja: "猫" }, key: [1.9, 1.1], value: [1, 0, 0], tag: [22, -4] },
  { id: "chased", word: { en: "chased", ja: "追いかけた" }, key: [0.7, -1.9], value: [0, 0, 1], tag: [10, 20] },
  { id: "ball", word: { en: "ball", ja: "ボール" }, key: [-1.8, 1.3], value: [0, 1, 0], tag: [-12, -12] },
  { id: "until", word: { en: "until", ja: "。" }, key: [-0.7, -0.5], value: [0, 0, 0], tag: [-22, 14] },
];
const FEATURES: readonly Bi[] = [
  { en: "alive", ja: "生きている" },
  { en: "round", ja: "丸い" },
  { en: "an action", ja: "動作" },
];
const LIMIT = 3;
const move = { type: "spring", stiffness: 200, damping: 26 } as const;

export function AskStage() {
  const t = useT();
  const [q, setQ] = useState<readonly [number, number]>([0.3, 0.2]);
  const scores = WORDS.map((w) => dot(q, w.key));
  const weights = softmax(scores);
  const mix = FEATURES.map((_, f) => dot(weights, WORDS.map((w) => w.value[f]!)));
  const top = weights.indexOf(Math.max(...weights));
  const sure = weights[top]!;
  const name = t(WORDS[top]!.word);

  return (
    <div>
      <p className="at-sentence">
        <T
          en={
            <>
              The cat chased the ball until <mark>it</mark> stopped.
            </>
          }
          ja={
            <>
              猫がボールを追いかけた。<mark>それ</mark>は止まった。
            </>
          }
        />
      </p>
      <div className="at-ask">
        <Canvas height={(w) => w} maxWidth={360} label={{ en: "The query of the word it, which you can drag, among the keys of the other words", ja: "ほかの単語のキーに囲まれた、「それ」のクエリ。ドラッグで動かせる" }}>
          {({ w, h }) => {
            const k = w / (LIMIT * 2);
            const frame = { x: (v: number) => w / 2 + v * k, y: (v: number) => h / 2 - v * k, xInv: (p: number) => (p - w / 2) / k, yInv: (p: number) => (h / 2 - p) / k };
            return (
              <>
                <line className="viz-grid" x1={0} x2={w} y1={h / 2} y2={h / 2} />
                <line className="viz-grid" x1={w / 2} x2={w / 2} y1={0} y2={h} />
                {WORDS.map((word, i) => {
                  const [x, y] = [frame.x(word.key[0]), frame.y(word.key[1])];
                  return (
                    <g key={word.id} style={{ stroke: toneColor(2), fill: toneColor(2) }}>
                      <motion.line x1={w / 2} y1={h / 2} x2={x} y2={y} initial={false} animate={{ strokeWidth: 1.5 + weights[i]! * 9 }} transition={move} strokeLinecap="round" />
                      <circle cx={x} cy={y} r={5} stroke="none" />
                      <text x={x + word.tag[0]} y={y + word.tag[1]} textAnchor="middle" className="nl-halo" fontWeight={700} style={{ fill: "var(--text)", stroke: "var(--panel)" }}>
                        {t(word.word)}
                      </text>
                    </g>
                  );
                })}
                <g style={{ stroke: toneColor(1) }}>
                  <line x1={w / 2} y1={h / 2} x2={frame.x(q[0])} y2={frame.y(q[1])} strokeWidth={4} strokeLinecap="round" />
                </g>
                <Handle frame={frame} at={q} tone={1} step={0.2} label={{ en: "The query of it", ja: "「それ」のクエリ" }} onMove={(x, y) => setQ([clamp(x, -LIMIT + 0.2, LIMIT - 0.2), clamp(y, -LIMIT + 0.2, LIMIT - 0.2)])} />
                <text x={clamp(frame.x(q[0]), 44, w - 44)} y={clamp(frame.y(q[1]) + (q[1] >= 0 ? -16 : 28), 14, h - 6)} textAnchor="middle" className="nl-halo" fontWeight={800}>
                  {t({ en: "query of \"it\"", ja: "「それ」のクエリ" })}
                </text>
              </>
            );
          }}
        </Canvas>
        <div className="at-table-scroll">
          <table className="at-table">
            <thead>
              <tr>
                <th />
                <th>
                  <T en="score" ja="スコア" />
                </th>
                <th>
                  <T en="weight" ja="重み" />
                </th>
                {FEATURES.map((f) => (
                  <th key={f.en}>{t(f)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WORDS.map((word, i) => (
                <tr key={word.id}>
                  <th scope="row">{t(word.word)}</th>
                  <td>{scores[i]!.toFixed(1)}</td>
                  <td>
                    <span className="at-weight">
                      <motion.span initial={false} animate={{ width: `${weights[i]! * 100}%` }} transition={move} />
                    </span>
                    {weights[i]!.toFixed(2)}
                  </td>
                  {word.value.map((v, f) => (
                    <td key={f} className={v ? "" : "at-zero"}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="at-mix">
                <th scope="row" colSpan={3}>
                  <T en={'what "it" takes in'} ja="「それ」が受け取るもの" />
                </th>
                {mix.map((v, f) => (
                  <td key={f}>
                    <b>{v.toFixed(2)}</b>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="nl-note">
            <T en="Orange arrows are keys. The last three columns are the values. All of them are set by hand for this demo." ja="オレンジの矢印がキーで、右の3列がバリューです。どれも、この実験のために手で決めた値です。" />
          </p>
        </div>
      </div>
      <Readout>
        {sure < 0.5 ? (
          <T en={'The query has no clear match, so "it" takes a little from every word and stays vague.'} ja="クエリにはっきり合うキーがないので、「それ」はどの単語からも少しずつ受け取り、意味はあいまいなままです。" />
        ) : top === 0 ? (
          <T en={`"it" takes ${Math.round(sure * 100)}% of its mix from "${name}". In this reading the cat stopped.`} ja={`「それ」は、${Math.round(sure * 100)}%を「${name}」から受け取っています。この読み方では、止まったのは猫です。`} />
        ) : top === 2 ? (
          <T en={`"it" takes ${Math.round(sure * 100)}% of its mix from "${name}". In this reading the ball stopped.`} ja={`「それ」は、${Math.round(sure * 100)}%を「${name}」から受け取っています。この読み方では、止まったのはボールです。`} />
        ) : (
          <T en={`"it" looks mostly at "${name}", which does not tell us what it is. A trained model learns to avoid such queries.`} ja={`「それ」は、おもに「${name}」を見ていますが、これでは何を指すのかわかりません。学習したモデルは、このようなクエリを避けるようになります。`} />
        )}
      </Readout>
    </div>
  );
}
