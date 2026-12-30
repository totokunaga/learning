import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { clamp } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Handle, PlayerControls, Plot, Readout, Slider, toneColor, twoDecimals, usePlayer, type Point } from "../../../components/viz";
import { PixelArrow } from "../shared/SquareMap";
import { CURVES, descend, HILLTOP, REACH, STEPS, type CurveId, type Ending } from "./descent";
import "./Lesson.css";

const LABELS: Readonly<Record<CurveId, Bi>> = {
  bowl: { en: "One valley (convex)", ja: "谷が1つ（凸）" },
  valleys: { en: "Two valleys (not convex)", ja: "谷が2つ（非凸）" },
};

const ENDINGS: Readonly<Record<Ending, Bi>> = {
  best: { en: "It settled at the lowest point. Close to the bottom the slope shrinks, so the steps shrink too.", ja: "いちばん低い場所に落ち着きました。底に近づくと傾きが小さくなるので、ステップ幅もひとりでに小さくなります。" },
  local: { en: "It settled in the shallow valley, a local minimum. The slope is 0 here, so gradient descent has no reason to leave. The other valley is lower.", ja: "浅いほうの谷、つまり局所最小値に落ち着きました。ここでは傾きが0なので、勾配降下法はもう動きません。しかし、もう1つの谷のほうが低い位置にあります。" },
  diverged: { en: "It flew away. Each step was so long that it landed higher than before, where the slope is steeper, so the next step was even longer. This is divergence. The learning rate is too large.", ja: "飛び出してしまいました。ステップが大きすぎて、前より高い場所に着地したのです。そこでは傾きがもっと急なので、次のステップはさらに大きくなりました。これが発散です。学習率が大きすぎます。" },
  bouncing: { en: "It keeps jumping from side to side and does not settle. The learning rate is too large for this valley.", ja: "左右に飛び移るばかりで、落ち着きません。この谷に対して、学習率が大きすぎます。" },
  slow: { en: `After ${STEPS} steps it is still on the way. The learning rate is too small, so training would take very long.`, ja: `${STEPS}ステップ進んでも、まだ途中です。学習率が小さすぎるので、このままでは学習にとても時間がかかります。` },
};

const JUMPED: Bi = {
  en: "It ended in the deeper valley, because the first step was long enough to jump over the hill between them. That can happen, but you cannot count on it.",
  ja: "深いほうの谷に着きました。最初のステップが大きく、谷と谷の間の丘を飛び越えたからです。このようなことも起こりますが、当てにはできません。",
};

export function RollDown() {
  const t = useT();
  const [curve, setCurve] = useState<CurveId>("bowl");
  const [start, setStart] = useState(3);
  const [rate, setRate] = useState(0.1);
  const { path, ending } = useMemo(() => descend(curve, start, rate), [curve, start, rate]);
  const player = usePlayer(path.length, 380);
  const c = CURVES[curve];
  const now = path[player.i]!;
  const next = path[player.i + 1];
  const last = player.i === path.length - 1;
  const gone = Math.abs(now.x) > REACH;
  const change = (f: () => void) => {
    f();
    player.go(0);
  };

  return (
    <div>
      <Choice label={{ en: "Loss", ja: "損失の形" }} options={LABELS} value={curve} onChange={(v) => change(() => setCurve(v))} />
      <div className="opt-roll">
        <Plot
          x={[-REACH, REACH]}
          y={[-0.7, 8]}
          height={300}
          xLabel={{ en: "The parameter", ja: "パラメータ" }}
          yLabel={{ en: "Loss", ja: "損失" }}
          label={{ en: "A ball stepping down the loss curve", ja: "損失の曲線を1ステップずつ下りるボール" }}
        >
          {(f) => {
            const at = (p: { x: number; loss: number }): Point => [f.x(clamp(p.x, -1e3, 1e3)), f.y(clamp(p.loss, -1e3, 1e3))];
            const [bx, by] = at(now);
            return (
              <>
                <path className="viz-line" clipPath={f.clip} style={{ stroke: toneColor(1), strokeWidth: 3 }} d={f.path(c.loss)} />
                <g clipPath={f.clip}>
                  {!gone && (
                    <line
                      x1={f.x(now.x - 0.7)}
                      y1={f.y(now.loss - 0.7 * now.slope)}
                      x2={f.x(now.x + 0.7)}
                      y2={f.y(now.loss + 0.7 * now.slope)}
                      style={{ stroke: toneColor(3) }}
                      strokeWidth={3}
                      strokeDasharray="6 4"
                    />
                  )}
                  {path.slice(0, player.i).map((p, k) => {
                    const [[x1, y1], [x2, y2]] = [at(p), at(path[k + 1]!)];
                    return <path key={k} className="opt-hop" d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 26} ${x2} ${y2}`} opacity={0.25 + (0.75 * (k + 1)) / player.i} />;
                  })}
                  {path.slice(0, player.i).map((p, k) => (
                    <circle key={k} cx={at(p)[0]} cy={at(p)[1]} r={3.5} style={{ fill: toneColor(2) }} opacity={0.6} />
                  ))}
                  {next && !gone && <PixelArrow from={[bx, f.bottom - 8]} to={[f.x(clamp(next.x, -9, 9)), f.bottom - 8]} tone={2} />}
                  {player.i > 0 && (
                    <g style={{ fill: toneColor(2), stroke: "var(--panel)" }}>
                      <motion.circle initial={false} animate={{ cx: bx, cy: by }} transition={{ duration: 0.25 }} r={9} strokeWidth={2} />
                    </g>
                  )}
                </g>
                {gone && (
                  <text className="mx-halo" x={(f.left + f.right) / 2} y={f.top + 24} textAnchor="middle" fontWeight={700}>
                    {t({ en: `off the chart, at ${twoDecimals(clamp(now.x, -99, 99))}`, ja: `グラフの外（${twoDecimals(clamp(now.x, -99, 99))}）` })}
                  </text>
                )}
                {player.i === 0 && (
                  <Handle
                    frame={f}
                    at={[now.x, now.loss]}
                    tone={2}
                    step={0.1}
                    label={{ en: "Starting point", ja: "出発点" }}
                    onMove={(x) => setStart(clamp(Math.round(x * 10) / 10, -3.2, 3.2))}
                  />
                )}
              </>
            );
          }}
        </Plot>
        <Plot
          x={[0, STEPS]}
          y={[0, 8]}
          height={300}
          xLabel={{ en: "Step", ja: "ステップ" }}
          yLabel={{ en: "Loss after each step", ja: "各ステップ後の損失" }}
          label={{ en: "The loss after each step", ja: "ステップごとの損失" }}
        >
          {(f) => (
            <g clipPath={f.clip}>
              <path className="viz-line" style={{ stroke: toneColor(2) }} d={f.path(path.slice(0, player.i + 1).map((p, k): Point => [k, p.loss]))} />
              <circle cx={f.x(player.i)} cy={f.y(clamp(now.loss, 0, 99))} r={5} style={{ fill: toneColor(2) }} />
            </g>
          )}
        </Plot>
      </div>
      <div className="controls">
        <Slider label={{ en: "Learning rate", ja: "学習率" }} min={0.02} max={2.2} step={0.02} value={rate} format={twoDecimals} onChange={(v) => change(() => setRate(v))} />
      </div>
      <PlayerControls player={player} />
      <Readout>
        {last ? (
          t(curve === "valleys" && ending === "best" && start > HILLTOP ? JUMPED : ENDINGS[ending])
        ) : (
          <T
            en={`The slope at ${twoDecimals(now.x)} is ${twoDecimals(now.slope)}. Step = ${twoDecimals(rate)} × ${twoDecimals(now.slope)} = ${twoDecimals(rate * now.slope)}, so the next place is ${twoDecimals(now.x)} − ${now.slope < 0 ? `(${twoDecimals(rate * now.slope)})` : twoDecimals(rate * now.slope)} = ${twoDecimals(next!.x)}.`}
            ja={`${twoDecimals(now.x)}での傾きは${twoDecimals(now.slope)}です。ステップ幅は ${twoDecimals(rate)} × ${twoDecimals(now.slope)} = ${twoDecimals(rate * now.slope)} なので、次の場所は ${twoDecimals(now.x)} − ${now.slope < 0 ? `(${twoDecimals(rate * now.slope)})` : twoDecimals(rate * now.slope)} = ${twoDecimals(next!.x)} です。`}
          />
        )}
      </Readout>
    </div>
  );
}
