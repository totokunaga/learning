import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { range, rng, sampleIndex } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Stats, toneColor, twoDecimals, useTicker } from "../../../components/viz";
import { Columns } from "./Columns";
import { averageQuestions, bestPlan, entropy, layout, pathTo, PRESETS, questionsFor, surprise, verdict, withShare, type Plan, type PresetId } from "./questions";
import "./Lesson.css";

const WEATHER: readonly Bi[] = [
  { en: "Sunny", ja: "晴れ" },
  { en: "Cloudy", ja: "くもり" },
  { en: "Rain", ja: "雨" },
  { en: "Snow", ja: "雪" },
];
type Pick = PresetId | "own";
const LABELS: Readonly<Record<Pick, Bi>> = {
  equal: { en: "All equal", ja: "すべて同じ" },
  halving: { en: "Halving", ja: "半分ずつ" },
  sure: { en: "Almost certain", ja: "ほぼ確実" },
  own: { en: "Your own", ja: "自分で作る" },
};
/** About how wide a label is, since Japanese characters are nearly twice as wide as Latin ones. */
const widthOf = (s: string) => [...s].reduce((n, c) => n + (c > "\u2fff" ? 13.5 : 7.4), 0);

export function BestQuestions() {
  const t = useT();
  const [pick, setPick] = useState<Pick>("halving");
  const [p, setP] = useState<readonly number[]>(PRESETS.halving);
  const [round, setRound] = useState<{ target: number; step: number } | null>(null);
  const [tally, setTally] = useState({ rounds: 0, asked: 0 });
  const [rand] = useState(() => rng(11));
  const plan = useMemo(() => bestPlan(p), [p]);
  const spots = useMemo(() => layout(plan), [plan]);
  const byId = new Map(spots.map((s) => [s.plan.id, s]));
  const path = round ? pathTo(plan, round.target) : [];
  const walked = new Set(path.slice(0, (round?.step ?? -1) + 1).map((n) => n.id));
  const here = round ? byId.get(path[round.step]!.id)! : null;
  const moving = round !== null && round.step < path.length - 1;
  useTicker(moving, 650, () => setRound({ ...round!, step: round!.step + 1 }));

  const change = (next: readonly number[], as: Pick) => {
    setPick(as);
    setP(next);
    setRound(null);
    setTally({ rounds: 0, asked: 0 });
  };
  const playRounds = (n: number) => {
    const targets = range(n).map(() => sampleIndex(p, rand));
    setTally({ rounds: tally.rounds + n, asked: tally.asked + targets.reduce((s, i) => s + questionsFor(plan, i), 0) });
    setRound({ target: targets.at(-1)!, step: n === 1 ? 0 : questionsFor(plan, targets.at(-1)!) });
  };

  const h = entropy(p);
  const average = averageQuestions(plan, p);
  const story = verdict(p, plan);
  const depth = Math.max(...spots.map((s) => s.depth));
  const ask = (n: Plan) => {
    const group = n.fork!.yes.leaves.map((i) => WEATHER[i]!);
    return { en: `${group.map((g) => g.en).join(" or ")}?`, ja: `${group.map((g) => g.ja).join("か")}？` };
  };

  return (
    <div>
      <Choice label={{ en: "Chances", ja: "確率" }} options={LABELS} value={pick} onChange={(v) => change(v === "own" ? p : PRESETS[v], v)} />
      <div className="mx-duo">
        <div>
          <div className="mx-panel-title">{t({ en: "Tomorrow's weather, and the surprise of each", ja: "明日の天気の確率と、それぞれの驚き" })}</div>
          <Columns
            sets={[{ id: "p", tone: 1, values: p, name: { en: "Probability", ja: "確率" } }]}
            names={WEATHER}
            notes={p.map((v) => t({ en: `${surprise(v).toFixed(1)} bits`, ja: `${surprise(v).toFixed(1)}ビット` }))}
            active="p"
            onDrag={(i, v) => change(withShare(p, i, v), "own")}
            label={{ en: "Chance of each kind of weather", ja: "それぞれの天気の確率" }}
          />
        </div>
        <div>
          <div className="mx-panel-title">{t({ en: "The best order of yes-or-no questions", ja: "「はい・いいえ」で答える質問の、いちばんよい順番" })}</div>
          <Canvas height={250} maxWidth={460} label={{ en: "A tree of questions that ends at each kind of weather", ja: "それぞれの天気にたどり着く質問の木" }}>
            {({ w }) => {
              const x = (v: number) => (v / WEATHER.length) * w;
              const y = (d: number) => 20 + d * (196 / Math.max(2, depth));
              return (
                <>
                  {spots
                    .filter((s) => s.parent)
                    .map((s) => {
                      const from = byId.get(s.parent!)!;
                      const on = walked.has(s.plan.id);
                      const [x1, y1, x2, y2] = [x(from.x), y(from.depth), x(s.x), y(s.depth)];
                      return (
                        <g key={`e${s.plan.id}`}>
                          <g style={{ stroke: on ? toneColor(2) : "var(--muted)" }}>
                            <motion.line initial={false} animate={{ x1, y1, x2, y2 }} strokeWidth={on ? 4 : 1.6} />
                          </g>
                          <motion.text initial={false} animate={{ x: (x1 + x2) / 2, y: (y1 + y2) / 2 + 4 }} className="viz-tick mx-halo" textAnchor="middle">
                            {s.side === "yes" ? t({ en: "yes", ja: "はい" }) : t({ en: "no", ja: "いいえ" })}
                          </motion.text>
                        </g>
                      );
                    })}
                  <AnimatePresence>
                    {spots.map((s) => {
                      const leaf = !s.plan.fork;
                      const text = t(leaf ? WEATHER[s.plan.leaves[0]!]! : ask(s.plan));
                      const count = s.depth;
                      const note = t({ en: count === 1 ? "1 question" : `${count} questions`, ja: `質問${count}回` });
                      const wide = Math.min(w / 4 - 4, Math.max(widthOf(text) + 16, leaf ? 80 : 0));
                      const box = leaf ? wide : widthOf(text) + 20;
                      const cx = Math.min(w - box / 2 - 1, Math.max(box / 2 + 1, x(s.x)));
                      return (
                        <motion.g key={s.plan.id} initial={{ opacity: 0, x: cx, y: y(s.depth) }} animate={{ opacity: 1, x: cx, y: y(s.depth) }} exit={{ opacity: 0 }}>
                          <rect
                            className={leaf ? "info-leaf" : "info-fork"}
                            x={-box / 2}
                            y={leaf ? -13 : -14}
                            width={box}
                            height={leaf ? 42 : 28}
                            rx={leaf ? 8 : 14}
                            style={walked.has(s.plan.id) ? { stroke: toneColor(2), strokeWidth: 2.5 } : undefined}
                          />
                          <text textAnchor="middle" y={4} fontWeight={leaf ? 700 : 500}>
                            {text}
                          </text>
                          {leaf && (
                            <text className="info-small" textAnchor="middle" y={21}>
                              {note}
                            </text>
                          )}
                        </motion.g>
                      );
                    })}
                  </AnimatePresence>
                  {here && (
                    <g style={{ fill: toneColor(2), stroke: "var(--panel)" }}>
                      <motion.circle initial={false} animate={{ cx: x(here.x), cy: y(here.depth) - 20 }} transition={{ type: "spring", stiffness: 140, damping: 18 }} r={7} strokeWidth={2} />
                    </g>
                  )}
                </>
              );
            }}
          </Canvas>
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={moving} onClick={() => playRounds(1)}>
          <T en="Play one day" ja="1日分を試す" />
        </button>
        <button type="button" className="btn" disabled={moving} onClick={() => playRounds(100)}>
          <T en="Play 100 days" ja="100日分を試す" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Entropy", ja: "エントロピー" }, value: t({ en: `${twoDecimals(h)} bits`, ja: `${twoDecimals(h)}ビット` }) },
          { name: { en: "Average questions, calculated", ja: "質問回数の平均（計算値）" }, value: twoDecimals(average) },
          { name: { en: "Average in your rounds", ja: "質問回数の平均（試した結果）" }, value: tally.rounds ? t({ en: `${twoDecimals(tally.asked / tally.rounds)} over ${tally.rounds} ${tally.rounds === 1 ? "day" : "days"}`, ja: `${twoDecimals(tally.asked / tally.rounds)}（${tally.rounds}日分）` }) : "–" },
        ]}
      />
      <Readout>
        {story === "equal" ? (
          <T
            en="All four are equally likely, so nothing helps you guess. You need 2 questions every day, and the entropy is at its highest for four outcomes, 2 bits."
            ja="4つの天気が同じ確率なので、予想の手がかりがありません。そのため、毎日2回の質問が必要です。エントロピーは、結果が4つのときの最大値である2ビットです。"
          />
        ) : story === "even" ? (
          <T
            en={`The chances differ, but no kind of weather is likely enough to save a question, so each one still takes 2. The average is ${twoDecimals(average)}, and the entropy is ${twoDecimals(h)}. No plan can have an average below the entropy.`}
            ja={`確率に差はありますが、質問を減らせるほど起こりやすい天気はないので、どの天気にも2回の質問が必要です。平均は${twoDecimals(average)}回、エントロピーは${twoDecimals(h)}ビットです。どんな聞き方をしても、平均がエントロピーを下回ることはありません。`}
          />
        ) : story === "nearly-sure" ? (
          <T
            en={`You are nearly sure before you ask, so the entropy is only ${twoDecimals(h)} bits. But you cannot ask less than one question a day. To get closer to the entropy, you would ask about several days in one question.`}
            ja={`聞く前からほとんどわかっているので、エントロピーは${twoDecimals(h)}ビットしかありません。ただし、質問を1日1回より減らすことはできません。エントロピーにさらに近づけるには、数日分をまとめて1つの質問で聞く必要があります。`}
          />
        ) : (
          <T
            en={`The likely weather gets few questions, and the rare weather gets more. The average is ${twoDecimals(average)}, and the entropy is ${twoDecimals(h)}. No plan can have an average below the entropy.`}
            ja={`起こりやすい天気には少ない質問で、めったにない天気には多い質問でたどり着きます。平均は${twoDecimals(average)}回、エントロピーは${twoDecimals(h)}ビットです。どんな聞き方をしても、平均がエントロピーを下回ることはありません。`}
          />
        )}
      </Readout>
    </div>
  );
}
