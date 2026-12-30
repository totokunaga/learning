import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Legend, Plot, Readout, plain, toneColor, useTicker } from "../../../components/viz";
import { ENOUGH, GAMES, MOST, estimate, expected, history, line, play, type GameId } from "./sampling";
import "../shared/shared.css";
import "./Lesson.css";

const LABELS: Readonly<Record<GameId, Bi>> = {
  fair: { en: "Fair die", ja: "公平なサイコロ" },
  loaded: { en: "Loaded die", ja: "6が出やすいサイコロ" },
  ticket: { en: "Prize ticket", ja: "当たりくじ" },
};
const ABOUT: Readonly<Record<GameId, Bi>> = {
  fair: { en: "Each number from 1 to 6 has the same chance.", ja: "1から6まで、どの目も同じ確率で出ます。" },
  loaded: { en: "A 6 comes up half of the time.", ja: "6の目が、半分の確率で出ます。" },
  ticket: { en: "9 tickets out of 10 pay nothing. The other one pays 100.", ja: "10枚のうち9枚ははずれで0円、残りの1枚は100円です。" },
};
const STEPS = [1, 10, 100, 1000] as const;
const fixed = (v: number) => v.toFixed(2);
const percent = (v: number) => `${Math.round(v * 100)}%`;

export function DrawSamples() {
  const t = useT();
  const [id, setId] = useState<GameId>("fair");
  const [seed, setSeed] = useState(1);
  const [n, setN] = useState(0);
  const [goal, setGoal] = useState(0);
  const game = GAMES[id];
  const run = useMemo(() => play(game, seed), [game, seed]);
  const truth = expected(game);
  const now = estimate(run, n);
  const past = useMemo(() => history(run, n), [run, n]);
  const counts = useMemo(() => {
    const c = game.values.map(() => 0);
    for (const p of run.picks.slice(0, n)) c[p]!++;
    return c;
  }, [game, run, n]);
  /** Each tick covers a share of what is left, so 1,000 draws do not take 100 times as long as 10. */
  useTicker(n < goal, 60, () => setN((k) => Math.min(goal, k + Math.max(1, Math.ceil((goal - k) / 14)))));

  const reset = (next: GameId) => {
    setId(next);
    setSeed(seed + 1);
    setN(0);
    setGoal(0);
  };
  const last = n > 0 ? game.values[run.picks[n - 1]!]! : null;
  const inside = now.margin !== null && Math.abs(now.average - truth) <= now.margin;

  return (
    <div>
      <Choice label={{ en: "Draw from", ja: "引くもの" }} options={LABELS} value={id} onChange={reset} />
      <div className="mx-duo">
        <div>
          <div className="mx-panel-title">{t({ en: "How often each outcome came up", ja: "それぞれの結果が出た割合" })}</div>
          <Canvas height={290} maxWidth={420} label={{ en: "Share of draws for each outcome, with the true probabilities", ja: "それぞれの結果が出た割合と、本当の確率" }}>
            {({ w }) => {
              const [top, base] = [24, 222];
              const max = id === "fair" ? 0.5 : 1;
              const [lo, hi] = [game.values[0]!, game.values.at(-1)!];
              const cell = (w - 24) / game.values.length;
              const x = (i: number) => 12 + cell * (i + 0.5);
              const at = (v: number) => x(((v - lo) / (hi - lo)) * (game.values.length - 1));
              const y = (share: number) => base - (base - top) * Math.min(1, share / max);
              const wide = Math.min(56, cell * 0.72);
              return (
                <>
                  <line className="viz-axis" x1={8} x2={w - 8} y1={base} y2={base} />
                  {game.values.map((v, i) => {
                    const share = n > 0 ? counts[i]! / n : 0;
                    return (
                      <g key={v}>
                        <g style={{ fill: toneColor(1) }}>
                          <motion.rect initial={false} animate={{ y: y(share), height: base - y(share) }} transition={{ duration: 0.15 }} x={x(i) - wide / 2} width={wide} rx={3} />
                        </g>
                        <line x1={x(i) - wide / 2 - 4} x2={x(i) + wide / 2 + 4} y1={y(game.probs[i]!)} y2={y(game.probs[i]!)} style={{ stroke: toneColor(2) }} strokeWidth={3} />
                        {n > 0 && (
                          <text className="viz-tick mx-halo" x={x(i)} y={Math.min(y(share), y(game.probs[i]!)) - 7} textAnchor="middle">
                            {percent(share)}
                          </text>
                        )}
                        <text x={x(i)} y={base + 17} textAnchor="middle" fontWeight={last === v ? 800 : 400}>
                          {v}
                        </text>
                      </g>
                    );
                  })}
                  {n > 0 && n <= 30 && last !== null && (
                    <g key={n} style={{ fill: toneColor(4) }}>
                      <motion.circle initial={{ cy: 8, opacity: 1 }} animate={{ cy: base - 8, opacity: 0 }} transition={{ duration: 0.45, ease: "easeIn" }} cx={x(run.picks[n - 1]!)} r={7} />
                    </g>
                  )}
                  {n > 0 && (
                    <g style={{ fill: toneColor(1) }}>
                      <motion.path initial={false} animate={{ x: at(now.average) }} transition={{ duration: 0.15 }} d={`M0 ${base + 24}l9 15h-18z`} />
                    </g>
                  )}
                  <g style={{ stroke: toneColor(2) }}>
                    <path d={`M${at(truth)} ${base + 24}l9 15h-18z`} fill="none" strokeWidth={2} />
                  </g>
                  <text className="viz-tick" x={w / 2} y={base + 58} textAnchor="middle">
                    {t({ en: "▲ where the columns balance: the average", ja: "▲ 棒がつり合う場所が平均" })}
                  </text>
                </>
              );
            }}
          </Canvas>
        </div>
        <Plot
          x={[1, MOST]}
          y={game.span}
          xScale="log"
          xFormat={(v) => v.toLocaleString("en-US")}
          height={290}
          xLabel={{ en: "Number of draws", ja: "引いた回数" }}
          yLabel={{ en: "Average of all draws so far", ja: "これまでの平均" }}
          label={{ en: "The average after each draw", ja: "引くたびに変わる平均" }}
        >
          {(f) => {
            const banded = past.filter((e) => e.margin !== null);
            const edge = (sign: 1 | -1) => line(banded, (e) => e.average + sign * e.margin!);
            const band = [...edge(1), ...edge(-1).reverse()];
            return (
              <>
                {banded.length > 1 && <path clipPath={f.clip} d={`${f.path(band)}Z`} style={{ fill: toneColor(1), fillOpacity: 0.25 }} />}
                <line x1={f.left} x2={f.right} y1={f.y(truth)} y2={f.y(truth)} style={{ stroke: toneColor(2) }} strokeWidth={2.5} strokeDasharray="6 5" />
                <path className="viz-line" clipPath={f.clip} style={{ stroke: toneColor(1) }} d={f.path(line(past, (e) => e.average))} />
                {n > 0 && <circle clipPath={f.clip} cx={f.x(n)} cy={f.y(now.average)} r={5} style={{ fill: toneColor(1), stroke: "var(--panel)" }} strokeWidth={2} />}
              </>
            );
          }}
        </Plot>
      </div>
      <Legend
        items={[
          { tone: 1, name: { en: "Your draws, with the 95% confidence interval shaded", ja: "引いた結果（薄い帯は95%信頼区間）" } },
          { tone: 2, name: { en: "The truth", ja: "本当の値" }, dashed: true },
        ]}
      />
      <div className="controls">
        {STEPS.map((k) => (
          <button key={k} type="button" className={k === 1 ? "btn primary" : "btn"} disabled={goal >= MOST} onClick={() => setGoal(Math.min(MOST, goal + k))}>
            {t({ en: `Draw ${k.toLocaleString("en-US")}`, ja: `${k.toLocaleString("en-US")}回引く` })}
          </button>
        ))}
        <button type="button" className="btn" disabled={n === 0} onClick={() => reset(id)}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <Readout>
        {t(ABOUT[id])}
        <T en=" " ja="" />
        {n === 0 ? (
          <T en="What will the average be after many draws? Guess, then draw." ja="たくさん引いたとき、平均はいくつになるでしょうか？予想してから引いてみましょう。" />
        ) : now.margin === null ? (
          <T
            en={`After ${n} ${n === 1 ? "draw" : "draws"} the average is ${fixed(now.average)}. ${n < ENOUGH ? `Under ${ENOUGH} draws, it is too early to say how far off it could be.` : "You have not seen a prize yet, so there is nothing to measure the spread with."}`}
            ja={`${n}回引いて、平均は${fixed(now.average)}です。${n < ENOUGH ? `${ENOUGH}回より少ないうちは、どれくらいずれているかを見積もるにはまだ早すぎます。` : "まだ一度も当たりが出ていないので、ばらつきを測れません。"}`}
          />
        ) : (
          <T
            en={`After ${n.toLocaleString("en-US")} draws the average is ${fixed(now.average)}, plus or minus ${fixed(now.margin)}. The true value ${plain(Number(truth.toFixed(2)))} is ${inside ? "inside this range" : "outside this range. That happens about 5 times in 100"}.`}
            ja={`${n.toLocaleString("en-US")}回引いて、平均は${fixed(now.average)} ± ${fixed(now.margin)}です。本当の値の${plain(Number(truth.toFixed(2)))}は、この範囲${inside ? "に入っています" : "から外れています。これは100回に5回ほど起こります"}。`}
          />
        )}
      </Readout>
    </div>
  );
}
