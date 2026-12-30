import { useState } from "react";
import { motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, useT } from "../../../i18n";
import { Canvas, Handle, Plot, Readout, Slider, Stats, toneColor } from "../../../components/viz";
import { squareFrame } from "../shared/frame";
import { MarkLegend } from "../shared/marks";
import { CENTERED, kept, onAxis, principalAngle, shadow } from "./pca";

const BEST = principalAngle(CENTERED);
const REACH = 1.5;
const slide = { type: "spring", stiffness: 140, damping: 22 } as const;
const wrap = (deg: number) => ((deg % 180) + 180) % 180;

/** Every whole degree passed when turning from one angle to another the short way. */
function passed(from: number, to: number): number[] {
  const turn = ((to - from + 270) % 180) - 90;
  return range(Math.ceil(Math.abs(turn)) + 1).map((i) => Math.round(wrap(from + Math.sign(turn) * i)) % 180);
}

export function BestAxis() {
  const t = useT();
  /** From 0 to 360, so the handle can go all the way around. The axis itself repeats every 180. */
  const [turn, setTurn] = useState(150);
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([150]));
  const [flat, setFlat] = useState(false);
  const deg = wrap(turn);
  const share = kept(CENTERED, deg);

  const face = (next: number) => {
    setSeen(new Set([...seen, ...passed(deg, wrap(next))]));
    setTurn(next);
  };

  return (
    <div>
      <div className="uns-pair">
        <div>
          <Canvas height={(w) => Math.min(360, w * 0.9)} label={{ en: "50 flowers as points, an axis you can turn, and the shadow of each flower on it", ja: "50本の花を表す点と、回せる軸と、軸に落ちるそれぞれの花の影" }}>
            {(box) => {
              const f = squareFrame(box, REACH);
              const [ax, ay] = onAxis(REACH * 1.3, deg);
              return (
                <>
                  <line className="viz-grid" x1={0} x2={box.w} y1={f.y(0)} y2={f.y(0)} />
                  <line className="viz-grid" x1={f.x(0)} x2={f.x(0)} y1={0} y2={box.h} />
                  <text className="viz-tick" x={box.w - 6} y={f.y(0) + 18} textAnchor="end">
                    {t({ en: "longer sepal →", ja: "がくが長い →" })}
                  </text>
                  <text className="viz-tick" x={f.x(0) + 8} y={14}>
                    {t({ en: "↑ longer petal", ja: "↑ 花びらが長い" })}
                  </text>
                  <line x1={f.x(-ax)} y1={f.y(-ay)} x2={f.x(ax)} y2={f.y(ay)} style={{ stroke: toneColor(2) }} strokeWidth={2.5} strokeOpacity={0.6} />
                  {CENTERED.map((p, i) => {
                    const at = onAxis(shadow(p, deg), deg);
                    const [x, y] = flat ? at : p;
                    return (
                      <g key={i}>
                        {!flat && <line x1={f.x(p[0])} y1={f.y(p[1])} x2={f.x(at[0])} y2={f.y(at[1])} style={{ stroke: "var(--muted)" }} strokeOpacity={0.5} strokeDasharray="2 3" />}
                        <circle cx={f.x(at[0])} cy={f.y(at[1])} r={4} style={{ fill: toneColor(2), stroke: "var(--panel)" }} />
                        <g style={{ fill: toneColor(1), stroke: "var(--panel)" }}>
                          <motion.circle initial={false} animate={{ cx: f.x(x), cy: f.y(y) }} transition={slide} r={4.5} />
                        </g>
                      </g>
                    );
                  })}
                  <Handle
                    frame={f}
                    at={onAxis(REACH * 0.97, turn)}
                    step={0.1}
                    tone={2}
                    label={{ en: "End of the axis", ja: "軸の端" }}
                    onMove={(x, y) => face(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360)}
                  />
                </>
              );
            }}
          </Canvas>
          <MarkLegend
            items={[
              { shape: "circle", tone: 1, name: { en: "A flower", ja: "花" } },
              { shape: "circle", tone: 2, name: { en: "Its shadow on the axis", ja: "軸に落ちた影" } },
            ]}
          />
        </div>
        <Plot
          x={[0, 180]}
          y={[0, 1]}
          height={280}
          xFormat={(v) => `${v}°`}
          yFormat={(v) => `${Math.round(v * 100)}%`}
          xLabel={{ en: "Angle of the axis", ja: "軸の角度" }}
          yLabel={{ en: "Variance the shadows keep", ja: "影が保持する分散の割合" }}
          label={{ en: "The share of variance kept at each angle you have tried", ja: "試した角度ごとの、保持される分散の割合" }}
        >
          {(f) => (
            <>
              {[...seen].map((a) => (
                <circle key={a} cx={f.x(a)} cy={f.y(kept(CENTERED, a))} r={2} style={{ fill: toneColor(2) }} />
              ))}
              <circle cx={f.x(deg)} cy={f.y(share)} r={7} style={{ fill: toneColor(2), stroke: "var(--panel)", strokeWidth: 2 }} />
            </>
          )}
        </Plot>
      </div>
      <div className="controls">
        <Slider label={{ en: "Angle", ja: "角度" }} min={0} max={179} step={1} value={Math.round(deg) % 180} format={(v) => `${v}°`} onChange={face} />
        <button type="button" className="btn primary" aria-pressed={flat} onClick={() => setFlat(!flat)}>
          {flat ? <T en="Bring the flowers back" ja="花を元に戻す" /> : <T en="Keep only the shadows" ja="影だけを保持する" />}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setSeen(new Set(range(180)));
            setTurn(BEST);
          }}
        >
          <T en="Let PCA find the best axis" ja="PCAに最良の軸を探させる" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Variance kept", ja: "保持される分散" }, value: `${(share * 100).toFixed(0)}%` },
          { name: { en: "Variance lost", ja: "失われる分散" }, value: `${(100 - share * 100).toFixed(0)}%` },
        ]}
      />
      <Readout>
        {share > kept(CENTERED, BEST) - 0.01 ? (
          <T
            en="The shadows are as spread out as they can be. This axis runs from small flowers to large ones, so one number, the overall size, tells you most of what the two measurements did."
            ja="影の散らばりが、いちばん大きくなりました。この軸は、小さい花から大きい花へと並ぶ向きです。つまり、全体の大きさという1つの数だけで、2つの測定値が伝えていたことの大部分がわかります。"
          />
        ) : share < 0.2 ? (
          <T
            en="The shadows pile up in the middle. From this number alone, small and large flowers look the same."
            ja="影が真ん中に集まってしまいました。この数だけを見ても、小さい花と大きい花の区別がつきません。"
          />
        ) : (
          <T
            en={`Describe each flower by its shadow alone, one number instead of two, and ${(share * 100).toFixed(0)}% of the variance is left. Can another angle keep more?`}
            ja={`それぞれの花を影だけで、つまり2つの数の代わりに1つの数で表すと、分散の${(share * 100).toFixed(0)}%が保持されます。もっと多く保持できる角度はあるでしょうか？`}
          />
        )}
      </Readout>
    </div>
  );
}
