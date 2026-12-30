import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Bars, Canvas, Readout, toneColor } from "../../../components/viz";
import { spread, textWidth } from "../shared/spread";
import { analogy, closest, has, plane, vec } from "./vectors";

type Question = { id: string; a: string; b: string; c: string; hope: string; gloss: Bi };
/** The words are data from an English embedding, so they stay English. `gloss` explains them. */
const QUESTIONS: readonly Question[] = [
  { id: "king", a: "man", b: "king", c: "woman", hope: "queen", gloss: { en: "man is to king as woman is to", ja: "男性（man）にとっての王（king）は、女性（woman）にとっての" } },
  { id: "tokyo", a: "france", b: "paris", c: "japan", hope: "tokyo", gloss: { en: "France is to Paris as Japan is to", ja: "フランスにとってのパリは、日本にとっての" } },
  { id: "madrid", a: "germany", b: "berlin", c: "spain", hope: "madrid", gloss: { en: "Germany is to Berlin as Spain is to", ja: "ドイツにとってのベルリンは、スペインにとっての" } },
  { id: "swam", a: "walk", b: "walked", c: "swim", hope: "swam", gloss: { en: "walk is to walked as swim is to", ja: "walk（歩く）に対するwalked（歩いた）は、swim（泳ぐ）に対する" } },
  { id: "smaller", a: "big", b: "bigger", c: "small", hope: "smaller", gloss: { en: "big is to bigger as small is to", ja: "big（大きい）に対するbigger（より大きい）は、small（小さい）に対する" } },
  { id: "doctor", a: "man", b: "doctor", c: "woman", hope: "doctor", gloss: { en: "man is to doctor as woman is to", ja: "男性（man）にとっての医師（doctor）は、女性（woman）にとっての" } },
];
const CUSTOM: Bi = { en: "Your question", ja: "あなたの質問" };
const move = { type: "spring", stiffness: 120, damping: 20 } as const;

export function Analogy() {
  const t = useT();
  const [id, setId] = useState("king");
  const [q, setQ] = useState({ a: "man", b: "king", c: "woman" });
  const [skip, setSkip] = useState(false);
  const known = [q.a, q.b, q.c].every(has) && q.a !== q.b && q.a !== q.c;
  const question = QUESTIONS.find((x) => x.id === id && x.a === q.a && x.b === q.b && x.c === q.c);
  const answers = useMemo(() => (known ? closest(analogy(q.a, q.b, q.c), 5, skip ? [q.a, q.b, q.c] : []) : []), [known, q, skip]);
  const top = answers[0];
  const given = top && [q.a, q.b, q.c].includes(top.word);

  return (
    <div>
      <div className="viz-choice" role="group" aria-label={t({ en: "Questions", ja: "質問" })}>
        {QUESTIONS.map((x) => (
          <button
            key={x.id}
            type="button"
            className={question?.id === x.id ? "viz-pill on" : "viz-pill"}
            onClick={() => {
              setId(x.id);
              setQ({ a: x.a, b: x.b, c: x.c });
            }}
          >
            {`${x.b} − ${x.a} + ${x.c}`}
          </button>
        ))}
      </div>
      <p className="em-question">
        {question ? t(question.gloss) : t(CUSTOM)} <b>?</b>
      </p>
      <div className="em-sum">
        {(["b", "a", "c"] as const).map((k, i) => (
          <label key={k}>
            <span aria-hidden>{["", "−", "+"][i]}</span>
            <input value={q[k]} onChange={(e) => setQ({ ...q, [k]: e.target.value.trim().toLowerCase() })} aria-label={t({ en: ["Start word", "Word to subtract", "Word to add"][i]!, ja: ["もとの単語", "引く単語", "足す単語"][i]! })} aria-invalid={!has(q[k])} />
          </label>
        ))}
        <span aria-hidden>= ?</span>
      </div>
      <label className="em-check">
        <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} />
        <T en="Leave the three words of the question out of the answers" ja="質問に使った3つの単語を、答えから除く" />
      </label>
      {known && top ? (
        <>
          <div className="em-map">
            <Canvas height={(w) => Math.min(320, w * 0.8)} maxWidth={460} label={{ en: "Two parallel arrows, and the words near the tip of the second one", ja: "平行な2本の矢印と、2本目の先の近くにある単語" }}>
              {({ w, h }) => {
                const flat = plane(q.a, q.b, q.c);
                const [A, B, C] = [flat(vec(q.a)), flat(vec(q.b)), flat(vec(q.c))];
                const D = [B[0] + C[0] - A[0], B[1] + C[1] - A[1]] as const;
                const names = [...new Set([q.a, q.b, q.c, ...answers.map((x) => x.word)])];
                const all = [D, ...names.map((n) => flat(vec(n)))];
                const lo = [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1]))] as const;
                const hi = [Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1]))] as const;
                const k = Math.min((w - 110) / Math.max(0.3, hi[0] - lo[0]), (h - 70) / Math.max(0.3, hi[1] - lo[1]));
                const px = (p: readonly [number, number]) => ({ x: w / 2 + (p[0] - (lo[0] + hi[0]) / 2) * k, y: h / 2 - (p[1] - (lo[1] + hi[1]) / 2) * k });
                const [a, b, c, d] = [px(A), px(B), px(C), px(D)];
                const dots = names.map((n) => ({ n, ...px(flat(vec(n))) }));
                const labels = spread(
                  [...dots.map((p) => ({ x: p.x, y: p.y + (p.y > h / 2 ? 18 : -18), w: textWidth(p.n) + 10, h: 20 })), { ...d, w: 24, h: 24 }],
                  { left: 2, right: w - 2, top: 2, bottom: h - 2 },
                );
                return (
                  <>
                    {[
                      { from: a, to: b },
                      { from: c, to: d },
                    ].map(({ from, to }, i) => (
                      <g key={i} style={{ stroke: toneColor(4) }}>
                        <motion.line initial={false} animate={{ x1: from.x, y1: from.y, x2: to.x, y2: to.y }} transition={move} strokeWidth={3} strokeDasharray={i ? "7 5" : undefined} strokeLinecap="round" />
                      </g>
                    ))}
                    {dots.map((p, i) => (
                      <g key={p.n}>
                        <g className="viz-grid">
                          <motion.line initial={false} animate={{ x1: p.x, y1: p.y, x2: labels[i]!.x, y2: labels[i]!.y }} transition={move} />
                        </g>
                        <g style={{ fill: toneColor([q.a, q.b, q.c].includes(p.n) ? 1 : 3) }}>
                          <motion.circle initial={false} animate={{ cx: p.x, cy: p.y }} transition={move} r={5.5} />
                        </g>
                        <motion.text initial={false} animate={{ x: labels[i]!.x, y: labels[i]!.y + 4.5 }} transition={move} textAnchor="middle" className="nl-halo" fontWeight={p.n === top.word ? 800 : 500}>
                          {p.n}
                        </motion.text>
                      </g>
                    ))}
                    <g style={{ stroke: "var(--text)", fill: "none" }}>
                      <motion.circle initial={false} animate={{ cx: d.x, cy: d.y }} transition={move} r={10} strokeWidth={2.5} />
                    </g>
                  </>
                );
              }}
            </Canvas>
            <div>
              <p className="nl-cap">
                <T en="Closest words to the result" ja="計算結果に近い単語" />
              </p>
              <Bars bars={answers.map((x) => ({ id: x.word, name: x.word, value: x.score, tone: [q.a, q.b, q.c].includes(x.word) ? 1 : 3 }))} max={1} format={(v) => v.toFixed(2)} />
              <p className="nl-note">
                <T en="The ring is the result. Blue words come from the question. The drawing is a flat shadow of 50 directions, so distances in it are only rough." ja="輪が計算結果です。青は質問に使った単語です。50方向ある空間を平面に映した影なので、図の中の距離は目安にすぎません。" />
              </p>
            </div>
          </div>
          <Readout>
            {given ? (
              <T
                en={`The closest word is "${top.word}", which you put in yourself. The other two words cancel most of each other, so the result stays near it. Published lists of analogies leave such words out.`}
                ja={`いちばん近いのは、自分で入力した「${top.word}」です。残りの2つの単語はかなり打ち消し合うので、結果は「${top.word}」の近くにとどまります。公開されている類推の問題集では、こうした単語を答えから除いています。`}
              />
            ) : question?.id === "doctor" ? (
              <T
                en={`The answer is "${top.word}". Nothing in the meaning of doctor asks for this. The vectors repeat a pattern in the news and Wikipedia text they were trained on.`}
                ja={`答えは「${top.word}」になりました。医師という言葉の意味から、こうなる理由はありません。学習に使ったニュースやWikipediaの文章にあった偏りを、ベクトルが繰り返しているのです。`}
              />
            ) : question && top.word !== question.hope ? (
              <T
                en={`The answer is "${top.word}", but you would expect "${question.hope}". Close words such as these share so much context that the arrow cannot tell them apart.`}
                ja={`答えは「${top.word}」ですが、期待されるのは「${question.hope}」です。この2つはとても似た文脈で使われるので、矢印だけでは区別できません。`}
              />
            ) : question ? (
              <T en={`The answer is "${top.word}". The step from the first word to the second also works from the third.`} ja={`答えは「${top.word}」です。1つ目の単語から2つ目への矢印が、3つ目の単語からでも使えました。`} />
            ) : (
              <T
                en={`The answer is "${top.word}". If that is the word you expected, the step from the first word to the second also works from the third.`}
                ja={`答えは「${top.word}」です。これが期待どおりの単語なら、1つ目の単語から2つ目への矢印が、3つ目の単語からでも使えたことになります。`}
              />
            )}
          </Readout>
        </>
      ) : (
        <Readout>
          <T en="The table holds about 2,000 common English words in small letters. Use three of them, and choose a word to subtract that differs from the other two." ja="この表には、よく使う英語の単語が約2,000語、すべて小文字で入っています。その中から3つを選んでください。ただし、引く単語は、ほかの2つと違うものにします。" />
        </Readout>
      )}
    </div>
  );
}
