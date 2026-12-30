import { useMemo, useState } from "react";
import { clamp } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Handle, PlayerControls, Plot, Readout, Slider, plain, plural, toneColor, usePlayer, type Point, type Tone } from "../../../components/viz";
import type { V2 } from "../linear-algebra/plane";
import { sampleGrid } from "../shared/contour";
import { Relief } from "../shared/Relief";
import { ContourLayer, SquareMap } from "../shared/SquareMap";
import { GROUNDS, race, RACE_STEPS, RATES, towardSaddle, type GroundId, type RacerId } from "./race";
import "./Lesson.css";

const LABELS: Readonly<Record<GroundId, Bi>> = {
  ravine: { en: "Narrow valley", ja: "細長い谷" },
  saddle: { en: "Saddle point", ja: "鞍点" },
};
type Look = { id: RacerId; name: Bi; tone: Tone; mark: string };
/** Each racer has its own color and its own shape. All three use the exact gradient, so the first is plain gradient descent, not SGD. */
const RACERS: readonly Look[] = [
  { id: "sgd", name: { en: "Gradient descent", ja: "勾配降下法" }, tone: 2, mark: "M-7 0A7 7 0 1 0 7 0A7 7 0 1 0 -7 0Z" },
  { id: "momentum", name: { en: "Momentum", ja: "モメンタム" }, tone: 3, mark: "M-6.5 -6.5H6.5V6.5H-6.5Z" },
  { id: "adam", name: { en: "Adam", ja: "Adam" }, tone: 5, mark: "M0 -8.5L8 6H-8Z" },
];

const drawn = (g: GroundId) => {
  const { loss, x, y } = GROUNDS[g];
  return { fine: sampleGrid(loss, x, y, 44), coarse: sampleGrid(loss, x, y, 24) };
};
const GRIDS: Readonly<Record<GroundId, ReturnType<typeof drawn>>> = { ravine: drawn("ravine"), saddle: drawn("saddle") };
const VIEW = { turn: -0.5, tilt: 0.72, tall: 0.4 } as const;
const three = (v: number) => plain(Number(v.toFixed(3)));

export function ThreeRacers() {
  const t = useT();
  const [ground, setGround] = useState<GroundId>("ravine");
  const [start, setStart] = useState<V2>(GROUNDS.ravine.start);
  const [power, setPower] = useState(0);
  const boost = 2 ** power;
  const runs = useMemo(() => RACERS.map((r) => ({ ...r, ...race(ground, r.id, start, boost) })), [ground, start, boost]);
  const player = usePlayer(RACE_STEPS + 1, 110);
  const { fine, coarse } = GRIDS[ground];
  const { loss, x: xs, y: ys } = GROUNDS[ground];
  const inside = ([x, y]: V2) => x >= xs[0] && x <= xs[1] && y >= ys[0] && y <= ys[1];
  const trail = (path: readonly V2[]) => {
    const upTo = path.slice(0, player.i + 1);
    const out = upTo.findIndex((p) => !inside(p));
    return out < 0 ? upTo : upTo.slice(0, out);
  };
  const last = player.i === RACE_STEPS;
  const lost = runs.filter((r) => r.losses.at(-1)! > 100);
  const arrived = runs.filter((r) => r.arrived !== null).sort((a, b) => a.arrived! - b.arrived!);
  const waiting = runs.filter((r) => r.arrived === null && !lost.includes(r));
  const list = (rs: readonly Look[], lang: "en" | "ja") => rs.map((r) => r.name[lang]).join(lang === "en" ? " and " : "と");
  const highest = Math.max(1, loss(...start)) * 1.1;

  return (
    <div>
      <Choice
        label={{ en: "Loss", ja: "損失の形" }}
        options={LABELS}
        value={ground}
        onChange={(g) => {
          setGround(g);
          setStart(GROUNDS[g].start);
          player.go(0);
        }}
      />
      <div className="mx-duo">
        <Relief grid={coarse} view={VIEW} label={{ en: "The loss surface, seen from one side", ja: "横から見た損失の地形" }}>
          {(px) =>
            runs.map((r) => {
              const pts = trail(r.path).map(([x, y]) => px(x, y, loss(x, y)));
              const end = pts.at(-1);
              return (
                <g key={r.id}>
                  <path className="viz-line opt-trail" style={{ stroke: toneColor(r.tone) }} d={pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("")} />
                  {end && pts.length === player.i + 1 && <path className="opt-mark" transform={`translate(${end[0]} ${end[1]})`} style={{ fill: toneColor(r.tone) }} d={r.mark} />}
                </g>
              );
            })
          }
        </Relief>
        <SquareMap
          x={xs}
          y={ys}
          xLabel={{ en: "Parameter 1", ja: "パラメータ1" }}
          yLabel={{ en: "Parameter 2", ja: "パラメータ2" }}
          label={{ en: "The same loss from above, with three paths", ja: "真上から見た同じ損失と、3つの経路" }}
        >
          {(f) => (
            <>
              <ContourLayer frame={f} grid={fine} levels={GROUNDS[ground].levels} />
              {GROUNDS[ground].goals.map(([x, y]) => (
                <path key={y} className="opt-goal" d={`M${f.x(x) - 7} ${f.y(y)}h14M${f.x(x)} ${f.y(y) - 7}v14`} />
              ))}
              <g clipPath={f.clip}>
                {runs.map((r) => (
                  <path key={r.id} className="viz-line opt-trail" style={{ stroke: toneColor(r.tone) }} d={f.path(trail(r.path) as readonly Point[])} />
                ))}
                {player.i > 0 &&
                  runs.map((r) => {
                    const p = r.path[player.i]!;
                    return inside(p) && <path key={r.id} className="opt-mark" transform={`translate(${f.x(p[0])} ${f.y(p[1])})`} style={{ fill: toneColor(r.tone) }} d={r.mark} />;
                  })}
              </g>
              {player.i === 0 && (
                <Handle
                  frame={f}
                  at={start}
                  tone={1}
                  step={0.05}
                  label={{ en: "Starting point for all three", ja: "3つに共通の出発点" }}
                  onMove={(x, y) => setStart([clamp(x, xs[0] + 0.2, xs[1] - 0.2), clamp(y, ys[0] + 0.2, ys[1] - 0.2)])}
                />
              )}
            </>
          )}
        </SquareMap>
      </div>
      <Plot
        x={[0, RACE_STEPS]}
        y={[0, highest]}
        height={190}
        xLabel={{ en: "Step", ja: "ステップ" }}
        yLabel={{ en: "Loss", ja: "損失" }}
        label={{ en: "Loss of each method after each step", ja: "ステップごとの、それぞれの方法の損失" }}
      >
        {(f) => (
          <>
            <g clipPath={f.clip}>
              {runs.map((r) => (
                <path key={r.id} className="viz-line" style={{ stroke: toneColor(r.tone) }} d={f.path(r.losses.slice(0, player.i + 1).map((l, k): Point => [k, Math.min(l, highest * 3)]))} />
              ))}
            </g>
            {runs
              .filter((r) => r.losses[player.i]! <= highest)
              .map((r) => (
                <path key={r.id} className="opt-mark" transform={`translate(${f.x(player.i)} ${f.y(r.losses[player.i]!)})`} style={{ fill: toneColor(r.tone) }} d={r.mark} />
              ))}
          </>
        )}
      </Plot>
      <div className="opt-key">
        {runs.map((r) => (
          <span key={r.id}>
            <svg width={20} height={20} viewBox="-10 -10 20 20" aria-hidden>
              <path className="opt-mark" style={{ fill: toneColor(r.tone) }} d={r.mark} />
            </svg>
            {t(r.name)} <small>{t({ en: `rate ${three(RATES[r.id] * boost)}`, ja: `学習率${three(RATES[r.id] * boost)}` })}</small>
          </span>
        ))}
        <span>
          <svg width={20} height={20} viewBox="-10 -10 20 20" aria-hidden>
            <path className="opt-goal" d="M-7 0h14M0 -7v14" />
          </svg>
          {t({ en: "Lowest point", ja: "いちばん低い場所" })}
        </span>
      </div>
      <div className="controls">
        <Slider
          label={{ en: "Multiply all three learning rates by", ja: "3つの学習率をまとめて何倍にするか" }}
          min={-1}
          max={3}
          step={1}
          value={power}
          format={(v) => plain(2 ** v)}
          onChange={(v) => {
            setPower(v);
            player.go(0);
          }}
        />
      </div>
      <PlayerControls player={player} />
      <Readout>
        {player.i === 0 ? (
          ground === "ravine" ? (
            <T en="The walls are steep and the floor is almost flat. Who gets to the cross first? Guess, then press Play." ja="谷の壁は急で、底はほとんど平らです。最初に十字の場所に着くのはどれでしょうか？予想してから「再生」を押しましょう。" />
          ) : towardSaddle(start) ? (
            <T en="The start is almost exactly on the line that leads to the saddle point in the middle. Both lowest points are off to the sides." ja="出発点は、中央の鞍点へまっすぐ続く線の、ほぼ真上にあります。いちばん低い場所は2つとも、その線から外れたところにあります。" />
          ) : (
            <T
              en="The lowest points are the two crosses, above and below the saddle point in the middle. Who gets to one first? Guess, then press Play."
              ja="いちばん低い場所は、中央の鞍点の上と下にある2つの十字です。最初にどちらかに着くのはどれでしょうか？予想してから「再生」を押しましょう。"
            />
          )
        ) : !last ? (
          <T en={`Step ${player.i}. Loss: ${runs.map((r) => `${r.name.en} ${three(Math.min(r.losses[player.i]!, 999))}`).join(", ")}.`} ja={`${player.i}ステップ目の損失は、${runs.map((r) => `${r.name.ja}が${three(Math.min(r.losses[player.i]!, 999))}`).join("、")}です。`} />
        ) : (
          <>
            {arrived.length > 0 && (
              <T
                en={`Reached the bottom: ${arrived.map((r) => `${r.name.en} after ${r.arrived} ${plural(r.arrived!, "step")}`).join(", ")}. `}
                ja={`底に着いたのは、${arrived.map((r) => `${r.name.ja}（${r.arrived}ステップ）`).join("、")}です。`}
              />
            )}
            {waiting.length > 0 && <T en={`Still on the way after ${RACE_STEPS} steps: ${list(waiting, "en")}. `} ja={`${list(waiting, "ja")}は、${RACE_STEPS}ステップでは着きませんでした。`} />}
            {lost.length > 0 && <T en={`Flew away: ${list(lost, "en")}. The step was too long for the steep walls. `} ja={`${list(lost, "ja")}は、急な壁に対してステップが大きすぎたため、発散しました。`} />}
            <T en="Change the learning rates and race again. Does the order stay the same?" ja="学習率を変えて、もう一度競争させてみましょう。順位は同じままでしょうか？" />
          </>
        )}
      </Readout>
    </div>
  );
}
