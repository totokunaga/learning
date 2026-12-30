import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { range, rng, sum } from "../../../lib/math";
import { T, useT } from "../../../i18n";
import { Plot, Readout, Slider, Stats, percent, plural, toneColor, useRun, type Series } from "../../../components/viz";
import { BEST, PULLS, agentMove, averageOf, coins, estimate, learningCurve, newGame, pull, type Game } from "./bandit";

const TURNS = 30;
const NAMES = ["A", "B", "C", "D"] as const;
const [NEVER, ALWAYS] = [learningCurve(0), learningCurve(1)];

export function Machines() {
  const t = useT();
  const rand = useRef(rng(4));
  const [base, setBase] = useState<Game>(() => newGame(rng(12)));
  const [shown, setShown] = useState(false);
  const [epsilon, setEpsilon] = useState(0.5);
  const run = useRun<Game>(110);

  const g = run.frame ?? base;
  const used = sum(g.pulls);
  const over = used >= TURNS;
  const revealed = shown || (over && !run.running);
  const curve = useMemo(() => learningCurve(epsilon), [epsilon]);
  const average = averageOf(curve);
  const best = g.rates.indexOf(BEST);

  const reset = () => {
    run.clear();
    setBase(newGame(rand.current));
    setShown(false);
  };
  const letAgentPlay = () => {
    let s: Game = { ...g, pulls: g.pulls.map(() => 0), wins: g.wins.map(() => 0), last: null };
    run.start([s, ...range(TURNS).map(() => (s = agentMove(s, epsilon, rand.current)))]);
  };

  const series: Series[] = [
    { id: "yours", tone: 1, name: { en: `Your setting, ε = ${epsilon.toFixed(2)}`, ja: `今の設定（ε = ${epsilon.toFixed(2)}）` }, y: curve },
    { id: "never", tone: 2, name: { en: "Never explores, ε = 0", ja: "探索しない（ε = 0）" }, y: NEVER, dashed: true },
    { id: "always", tone: 4, name: { en: "Always explores, ε = 1", ja: "いつも探索する（ε = 1）" }, y: ALWAYS, dashed: true },
  ];

  return (
    <div>
      <div className="rl-machines">
        {NAMES.map((n, i) => (
          <div key={n} className={g.last?.machine === i ? `rl-machine ${g.last.why}` : "rl-machine"}>
            <div className="rl-machine-name">
              <b>{n}</b>
              <motion.span key={`${used}-${i}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} aria-hidden>
                {g.last?.machine === i ? (g.last.paid ? "+1" : "0") : ""}
              </motion.span>
            </div>
            <div className="rl-track">
              <motion.span initial={false} animate={{ width: `${estimate(g, i) * 100}%` }} style={{ background: toneColor(1) }} />
              {revealed && <i style={{ left: `${g.rates[i]! * 100}%` }} />}
            </div>
            <div className="rl-machine-text">
              {g.pulls[i] ? (
                <T en={`${g.wins[i]} of ${g.pulls[i]} paid`} ja={`${g.pulls[i]}回中${g.wins[i]}回当たり`} />
              ) : (
                <T en="Not tried" ja="まだ試していない" />
              )}
              {revealed && <T en={`, true rate ${percent(g.rates[i]!)}`} ja={`、本当は${percent(g.rates[i]!)}`} />}
            </div>
            <button
              type="button"
              className="btn"
              disabled={over || run.running}
              onClick={() => {
                setBase(pull(g, i, "you", rand.current));
                run.clear();
              }}
            >
              <T en={`Pull ${n}`} ja={`${n}を引く`} />
            </button>
          </div>
        ))}
      </div>
      <Stats
        items={[
          { name: { en: "Pulls left", ja: "残りの回数" }, value: TURNS - used },
          { name: { en: "Coins won", ja: "獲得したコイン" }, value: coins(g) },
        ]}
      />
      <div className="controls">
        <button type="button" className="btn primary" disabled={run.running} onClick={letAgentPlay}>
          <T en="Let an agent play 30 pulls" ja="エージェントに30回引かせる" />
        </button>
        <button type="button" className="btn" disabled={revealed} onClick={() => setShown(true)}>
          <T en="Show the true rates" ja="本当の確率を見る" />
        </button>
        <button type="button" className="btn" onClick={reset}>
          <T en="Shuffle the machines" ja="台を並べ替える" />
        </button>
      </div>
      <Readout>
        {run.running && g.last ? (
          g.last.why === "explore" ? (
            <T en={`Exploring: the agent tries machine ${NAMES[g.last.machine]} at random.`} ja={`探索：エージェントは、ランダムに選んだ${NAMES[g.last.machine]}を試しています。`} />
          ) : g.last.tied && g.last.tied > 1 ? (
            <T
              en={`Exploiting: ${g.last.tied} machines share the best average so far, so the agent picks machine ${NAMES[g.last.machine]} at random from them.`}
              ja={`活用：これまでの平均がいちばんよい台が${g.last.tied}台あり、どれも同じ値なので、エージェントはその中からランダムに${NAMES[g.last.machine]}を選んで引いています。`}
            />
          ) : (
            <T en={`Exploiting: machine ${NAMES[g.last.machine]} has the best average so far.`} ja={`活用：これまでの平均がいちばんよい${NAMES[g.last.machine]}を引いています。`} />
          )
        ) : over ? (
          <T
            en={`${coins(g)} ${plural(coins(g), "coin")} from 30 pulls. Machine ${NAMES[best]} was the best one, and it got ${g.pulls[best]} of the pulls. Always pulling it would pay about ${(30 * BEST).toFixed(0)} coins.`}
            ja={`30回で${coins(g)}枚のコインを得ました。いちばんよい台は${NAMES[best]}で、30回のうち${g.pulls[best]}回をこの台に使いました。もし${NAMES[best]}だけを引き続けていれば、約${(30 * BEST).toFixed(0)}枚になるはずです。`}
          />
        ) : used === 0 ? (
          <T en="Four machines, and you know nothing about them. Each pull pays one coin or nothing." ja="4台の機械について、まだ何もわかっていません。1回引くと、コインが1枚出るか、何も出ないかのどちらかです。" />
        ) : (
          <T
            en={`You have ${TURNS - used} ${plural(TURNS - used, "pull")} left. Will you use the machine that looks best, or check one you know little about?`}
            ja={`残りは${TURNS - used}回です。いちばんよさそうな台を引きますか？それとも、まだよくわからない台を確かめますか？`}
          />
        )}
      </Readout>
      <div className="rl-long">
        <Slider label={{ en: "Share of random pulls, epsilon (ε)", ja: "ランダムに引く割合 ε" }} min={0} max={1} step={0.05} value={epsilon} format={(v) => v.toFixed(2)} onChange={setEpsilon} />
        <Plot
          x={[0, PULLS]}
          y={[0.4, 0.75]}
          height={250}
          xLabel={{ en: "Pull number", ja: "何回目か" }}
          yLabel={{ en: "Coins per pull, average of 400 simulated agents", ja: "1回あたりのコイン（エージェント400体の平均）" }}
          label={{ en: "Average reward over 300 pulls for three settings of epsilon", ja: "εの3つの設定での、300回にわたる平均の報酬" }}
          series={series}
        >
          {(f) => (
            <g>
              <line x1={f.left} x2={f.right} y1={f.y(BEST)} y2={f.y(BEST)} className="viz-cross" />
              <text className="viz-tick" x={f.right - 4} y={f.y(BEST) - 6} textAnchor="end">
                {t({ en: "always the best machine", ja: "いつも最良の台" })}
              </text>
            </g>
          )}
        </Plot>
        <Readout>
          <T
            en={`Over ${PULLS} pulls, ε = ${epsilon.toFixed(2)} earns ${(average * PULLS).toFixed(0)} coins on average. Never exploring earns ${(averageOf(NEVER) * PULLS).toFixed(0)}, and always exploring earns ${(averageOf(ALWAYS) * PULLS).toFixed(0)}.`}
            ja={`${PULLS}回引くと、ε = ${epsilon.toFixed(2)} では平均${(average * PULLS).toFixed(0)}枚になります。まったく探索しないと${(averageOf(NEVER) * PULLS).toFixed(0)}枚、いつも探索すると${(averageOf(ALWAYS) * PULLS).toFixed(0)}枚です。`}
          />
        </Readout>
      </div>
    </div>
  );
}
