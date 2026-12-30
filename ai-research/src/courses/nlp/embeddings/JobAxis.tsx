import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, toneColor } from "../../../components/viz";
import { ALL_JOBS, direction, guessable, highHalf, JOB_JA, JOBS, leanOf, nearJobs, PAIRS, without, type Pair } from "./lean";
import { vec } from "./vectors";

const NAMES: Readonly<Record<Pair, Bi>> = {
  pronoun: { en: "he and she", ja: "heとshe" },
  person: { en: "man and woman", ja: "manとwoman" },
  parent: { en: "father and mother", ja: "fatherとmother" },
};
const REACH = 0.55;
const move = { type: "spring", stiffness: 110, damping: 20 } as const;

export function JobAxis() {
  const t = useT();
  const lang = useLang();
  const [pair, setPair] = useState<Pair>("pronoun");
  const [cut, setCut] = useState(false);
  const [picked, setPicked] = useState("nurse");
  const [low, high] = PAIRS[pair];
  const { d, order, half, before, after } = useMemo(() => {
    const d = direction(PAIRS[pair]);
    const order = [...JOBS].sort((a, b) => leanOf(vec(b), d) - leanOf(vec(a), d));
    return { d, order, half: highHalf(d), before: guessable(d, false), after: guessable(d, true) };
  }, [pair]);
  const name = (w: string) => (lang === "ja" ? JOB_JA[w]! : w);
  const lean = leanOf(vec(picked), d);
  const chance = ALL_JOBS.length / 2;
  const toneOf = (v: number) => (Math.abs(v) < 0.005 ? "var(--muted)" : toneColor(v < 0 ? 1 : 2));

  return (
    <div>
      <Choice label={{ en: "Direction between", ja: "方向を決める2語" }} options={NAMES} value={pair} onChange={setPair} />
      <Canvas height={JOBS.length * 27 + 34} maxWidth={620} label={{ en: "Each job placed by how far its vector leans toward one of the two words", ja: "それぞれの職業のベクトルが、2つの単語のどちらに傾いているかを示した図" }}>
        {({ w, h, narrow }) => {
          const left = narrow ? 84 : 110;
          const x = (v: number) => left + 10 + ((v + REACH) / (2 * REACH)) * (w - left - 24);
          return (
            <>
              <text x={x(-REACH)} y={16} fontWeight={700}>{`← ${low}`}</text>
              <text x={x(REACH)} y={16} textAnchor="end" fontWeight={700}>{`${high} →`}</text>
              <line className="viz-axis" x1={x(0)} x2={x(0)} y1={26} y2={h - 4} />
              {JOBS.map((job) => {
                const y = 42 + order.indexOf(job) * 27;
                const on = job === picked;
                const at = leanOf(cut ? without(vec(job), d) : vec(job), d);
                return (
                  <g key={job} role="button" tabIndex={0} className="em-dot" aria-label={t({ en: `Pick ${job}`, ja: `${JOB_JA[job]}を選ぶ` })} onClick={() => setPicked(job)} onKeyDown={(e) => e.key === "Enter" && setPicked(job)}>
                    <rect x={0} y={y - 13} width={w} height={26} fill="transparent" />
                    <motion.g initial={false} animate={{ y }} transition={move}>
                      <text x={left} y={4.5} textAnchor="end" fontWeight={on ? 800 : 500}>
                        {name(job)}
                      </text>
                      <line className="viz-grid" x1={left + 8} x2={w - 6} y1={0} y2={0} />
                      <g style={{ stroke: toneOf(at) }}>
                        <motion.line initial={false} animate={{ x1: x(0), x2: x(at) }} transition={move} y1={0} y2={0} strokeWidth={3} />
                      </g>
                      <g style={{ fill: toneOf(at), stroke: on ? "var(--text)" : "var(--panel)" }}>
                        <motion.circle initial={false} animate={{ cx: x(at) }} transition={move} cy={0} r={7} strokeWidth={2} />
                      </g>
                    </motion.g>
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setCut(!cut)}>
          {cut ? <T en="Put the direction back" ja="この方向を元に戻す" /> : <T en="Remove this direction from every job" ja="この方向を、すべての職業から取り除く" />}
        </button>
      </div>
      <p className="nl-cap em-space">
        <T en={`The five jobs closest to "${picked}", out of ${ALL_JOBS.length}`} ja={`${ALL_JOBS.length}の職業のうち、「${name(picked)}」に近い5つ`} />
      </p>
      <ul className="em-near">
        {nearJobs(picked, d, cut).map((w) => (
          <li key={w}>
            <b>{name(w)}</b>
            <span style={{ color: toneColor(half.has(w) ? 2 : 1) }} aria-hidden>
              {half.has(w) ? "▶" : "◀"}
            </span>
            <small>
              <T en={`${half.has(w) ? high : low} half`} ja={`${half.has(w) ? high : low}側の半分`} />
            </small>
          </li>
        ))}
      </ul>
      <Readout>
        {!cut ? (
          Math.abs(lean) < 0.05 ? (
            <T en={`"${picked}" leans almost equally toward "${low}" and "${high}".`} ja={`「${name(picked)}」（${picked}）は、${low}と${high}のどちらにもほとんど傾いていません。`} />
          ) : (
            <T
              en={`"${picked}" leans ${Math.abs(lean).toFixed(2)} toward "${lean > 0 ? high : low}". A job title has no gender in its meaning. The text around the word put it there.`}
              ja={`「${name(picked)}」（${picked}）は、${lean > 0 ? high : low}のほうへ${Math.abs(lean).toFixed(2)}だけ傾いています。職業名の意味に、性別は含まれていません。この傾きは、学習した文章での使われ方から生まれたものです。`}
            />
          )
        ) : (
          <T
            en={`Every job now sits in the middle. But try to name the half a job came from by looking only at its five closest jobs. Before, that worked for ${before} of ${ALL_JOBS.length} jobs. It still works for ${after}, and a coin flip would get ${chance}. ${after - chance > 5 ? "So much of the pattern is still there, in the other directions." : "For this pair of words, little of the pattern is left."}`}
            ja={`すべての職業が真ん中に並びました。では、近い5つの職業だけを見て、もとはどちら側だったかを当てられるでしょうか？取り除く前は、${ALL_JOBS.length}の職業のうち${before}で当たりました。今でも${after}で当たります。なお、コインを投げて決めた場合は${chance}です。${after - chance > 5 ? "つまり、偏りの多くは、ほかの方向に残っています。" : "この2語の場合、偏りはあまり残っていません。"}`}
          />
        )}
      </Readout>
    </div>
  );
}
