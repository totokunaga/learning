import { useRef, useState } from "react";
import { motion } from "motion/react";
import { range, rng } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Readout, Slider, Stats, toneColor, twoDecimals, useRun } from "../../../components/viz";
import { ACTIONS, COLS, FIRST_WALLS, GOAL, PIT, ROWS, START, bestAction, episode, episodes, isEnd, newAgent, plan, shortest, step, toggleWall, type Action, type Agent, type World } from "./grid";

const WORD: Readonly<Record<Action, Bi>> = {
  up: { en: "up", ja: "上" },
  right: { en: "right", ja: "右" },
  down: { en: "down", ja: "下" },
  left: { en: "left", ja: "左" },
};
/** The corner points of each action's quarter of a cell, and the tip of its arrow, in units of half a cell. */
const QUARTER: Readonly<Record<Action, { shape: string; turn: number }>> = {
  up: { shape: "M0 0L-1 -1H1Z", turn: 0 },
  right: { shape: "M0 0L1 -1V1Z", turn: 90 },
  down: { shape: "M0 0L1 1H-1Z", turn: 180 },
  left: { shape: "M0 0L-1 1V-1Z", turn: 270 },
};

/** At most 90 pictures of a long episode, always with its end. */
const thin = (s: readonly Agent[]) => {
  const every = Math.ceil(s.length / 90);
  return s.filter((_, i) => i % every === 0 || i === s.length - 1);
};

export function Maze() {
  const t = useT();
  const rand = useRef(rng(63));
  const [base, setBase] = useState<Agent>(newAgent);
  const [walls, setWalls] = useState<ReadonlySet<number>>(FIRST_WALLS);
  const [gamma, setGamma] = useState(0.9);
  const [epsilon, setEpsilon] = useState(0.2);
  const run = useRun<Agent>(70);

  const s = run.frame ?? base;
  const world: World = { walls, gamma, epsilon };
  const fewest = shortest(walls);
  const path = plan(walls, s.q);
  const u = s.last;

  /** Stops a run where it is, so a changed setting applies from here. */
  const hold = (next: Agent = s) => {
    setBase(next);
    run.clear();
  };
  const wall = (cell: number) => {
    setWalls(toggleWall(walls, cell));
    hold({ ...s, q: s.q.map((row, i) => (i === cell ? [0, 0, 0, 0] : row)), at: s.at === cell ? START : s.at });
  };

  return (
    <div>
      <Canvas height={(w) => (Math.min(w, 560) / COLS) * ROWS + 4} maxWidth={560} label={{ en: "A maze of 24 squares. Each square shows the value of its four moves", ja: "24マスの迷路。各マスに、4つの動きの価値が示されている" }}>
        {({ w, narrow }) => {
          const size = (w - 4) / COLS;
          const x = (c: number) => 2 + ((c % COLS) + 0.5) * size;
          const y = (c: number) => 2 + (Math.floor(c / COLS) + 0.5) * size;
          return (
            <>
              {range(ROWS * COLS).map((c) => {
                const end = isEnd(c);
                const isWall = walls.has(c);
                const values = s.q[c]!;
                const best = end || isWall ? null : bestAction(s.q, c);
                const editable = !end && c !== START;
                return (
                  <g
                    key={c}
                    transform={`translate(${x(c)} ${y(c)})`}
                    className={editable ? "rl-cell editable" : "rl-cell"}
                    {...(editable && {
                      role: "button",
                      tabIndex: 0,
                      "aria-label": t({ en: `Wall on or off, row ${Math.floor(c / COLS) + 1}, column ${(c % COLS) + 1}`, ja: `壁の切り替え（${Math.floor(c / COLS) + 1}行${(c % COLS) + 1}列）` }),
                      "aria-pressed": isWall,
                      onClick: () => wall(c),
                      onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), wall(c)),
                    })}
                  >
                    <rect x={-size / 2 + 1} y={-size / 2 + 1} width={size - 2} height={size - 2} rx={5} style={{ fill: isWall ? "var(--off)" : c === GOAL ? "color-mix(in srgb, var(--good) 35%, var(--panel))" : c === PIT ? "color-mix(in srgb, var(--bad) 35%, var(--panel))" : "var(--panel-2)", stroke: "var(--line)" }} />
                    {!end &&
                      !isWall &&
                      ACTIONS.map((a, i) => (
                        <g key={a} style={{ fill: toneColor(values[i]! < 0 ? 2 : 1), fillOpacity: Math.min(1, Math.abs(values[i]!)) ** 0.6 * 0.85 }}>
                          <path d={QUARTER[a].shape} transform={`scale(${size / 2 - 2})`} />
                        </g>
                      ))}
                    {best && <path d={narrow ? "M0 -4L4 3H-4Z" : "M0 -5L5 4H-5Z"} transform={`rotate(${QUARTER[best].turn}) translate(0 ${-size / 2 + (narrow ? 6 : 9)})`} style={{ fill: "var(--text)" }} />}
                    {end ? (
                      <text textAnchor="middle" y={5} fontWeight={700}>
                        {c === GOAL ? "+1" : "−1"}
                      </text>
                    ) : (
                      !isWall && (
                        <text className="rl-value" textAnchor="middle" y={4} style={{ fontSize: narrow ? 11 : 13 }}>
                          {values.some((v) => v !== 0) ? twoDecimals(Math.max(...values)) : c === START ? t({ en: "Start", ja: "開始" }) : ""}
                        </text>
                      )
                    )}
                  </g>
                );
              })}
              {path && (
                <path
                  d={path.map((c, i) => `${i ? "L" : "M"}${x(c)} ${y(c) + size * 0.27}`).join("")}
                  fill="none"
                  pointerEvents="none"
                  style={{ stroke: "var(--text)" }}
                  strokeWidth={2.5}
                  strokeDasharray="1 7"
                  strokeLinecap="round"
                />
              )}
              <g style={{ stroke: "var(--warn)" }} pointerEvents="none">
                <motion.circle initial={false} animate={{ cx: x(s.at), cy: y(s.at) }} transition={{ type: "spring", stiffness: 500, damping: 40 }} r={size * 0.31} fill="none" strokeWidth={4} />
              </g>
            </>
          );
        }}
      </Canvas>
      <div className="controls">
        <button type="button" className="btn" disabled={run.running} onClick={() => hold(step(world, s, rand.current))}>
          <T en="One move" ja="1回動く" />
        </button>
        <button type="button" className="btn primary" disabled={run.running || fewest === null} onClick={() => run.start(thin(episode(world, s, rand.current)))}>
          <T en="One episode" ja="1エピソード" />
        </button>
        <button type="button" className="btn" disabled={run.running || fewest === null} onClick={() => run.start(episodes(world, s, 50, rand.current))}>
          <T en="50 episodes" ja="50エピソード" />
        </button>
        <button type="button" className="btn" onClick={() => hold(newAgent())}>
          <T en="Forget everything" ja="すべて忘れる" />
        </button>
      </div>
      <div className="controls">
        <Slider
          label={{ en: "Discount γ", ja: "割引率 γ" }}
          min={0.5}
          max={0.99}
          step={0.01}
          value={gamma}
          format={(v) => v.toFixed(2)}
          onChange={(v) => {
            setGamma(v);
            hold();
          }}
        />
        <Slider
          label={{ en: "Random moves ε", ja: "ランダムな動き ε" }}
          min={0}
          max={1}
          step={0.05}
          value={epsilon}
          format={(v) => v.toFixed(2)}
          onChange={(v) => {
            setEpsilon(v);
            hold();
          }}
        />
      </div>
      <Stats
        items={[
          { name: { en: "Episodes finished", ja: "終えたエピソード" }, value: s.episodes },
          { name: { en: "Moves in the last one", ja: "直前のエピソードの手数" }, value: s.lastLength ?? "–" },
          { name: { en: "Fewest possible", ja: "可能な最少の手数" }, value: fewest ?? "–" },
        ]}
      />
      <Readout>
        {fewest === null ? (
          <T en="These walls block every way to the goal. Open one again." ja="壁が、ゴールへの道をすべてふさいでいます。どこかをもう一度開けましょう。" />
        ) : !u ? (
          <T
            en="Every value is 0, so the agent knows nothing. It will wander until it happens to reach the +1 or the −1."
            ja="価値がすべて0なので、エージェントはまだ何も知りません。+1か−1のマスにたまたまたどり着くまで、さまようことになります。"
          />
        ) : (
          <>
            <T
              en={`Last move: ${WORD[u.action].en}${u.explored ? ", chosen at random" : ""}. Reward ${twoDecimals(u.reward)} plus ${u.gamma.toFixed(2)} × ${twoDecimals(u.next)}, the best value in the next square, makes ${twoDecimals(u.reward + u.gamma * u.next)}. So this move's value ${twoDecimals(u.before) === twoDecimals(u.after) ? `stays at ${twoDecimals(u.after)}` : `goes from ${twoDecimals(u.before)} to ${twoDecimals(u.after)}`}. `}
              ja={`直前の動きは「${WORD[u.action].ja}」${u.explored ? "（ランダムに選択）" : ""}です。報酬${twoDecimals(u.reward)}に、次のマスの最良の価値${twoDecimals(u.next)}の${u.gamma.toFixed(2)}倍を足すと、${twoDecimals(u.reward + u.gamma * u.next)}になります。${twoDecimals(u.before) === twoDecimals(u.after) ? `この動きの価値は、${twoDecimals(u.after)}のまま変わりません。` : `そこで、この動きの価値を${twoDecimals(u.before)}から${twoDecimals(u.after)}に変えます。`}`}
            />
            {path && (
              <T
                en={path.length - 1 === fewest ? "The dotted line shows the plan so far. It is one of the shortest ways." : `The dotted line shows the plan so far, ${path.length - 1} moves long.`}
                ja={path.length - 1 === fewest ? "点線は、今の時点での計画です。最短の道の1つになっています。" : `点線は、今の時点での計画で、${path.length - 1}手かかります。`}
              />
            )}
          </>
        )}
      </Readout>
    </div>
  );
}
