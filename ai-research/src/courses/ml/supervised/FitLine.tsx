import { useState } from "react";
import { clamp } from "../../../lib/math";
import { T } from "../../../i18n";
import { Handle, Plot, Readout, Stats, plain, toneColor } from "../../../components/viz";
import { useRun } from "../shared/useRun";
import { ERUPTIONS, WRONG_RECORD, bestLine, descend, loss, predict, through, type Checkpoint, type Line } from "./line";

const [LEFT, RIGHT] = [1.4, 5.2];
const Y = [30, 120] as const;
const START: Line = through([LEFT, 92], [RIGHT, 58]);

export function FitLine() {
  const [mine, setMine] = useState<Line>(START);
  const [wrong, setWrong] = useState(false);
  const run = useRun<Checkpoint>(60);

  const data = wrong ? [...ERUPTIONS, WRONG_RECORD] : ERUPTIONS;
  const line = run.frame?.line ?? mine;
  const now = loss(line, data);
  const best = loss(bestLine(data), data);
  const near = now < best * 1.03;

  const drag = (end: "left" | "right") => (_: number, y: number) => {
    run.clear();
    const at = clamp(y, Y[0], Y[1]);
    setMine(end === "left" ? through([LEFT, at], [RIGHT, predict(line, RIGHT)]) : through([LEFT, predict(line, LEFT)], [RIGHT, at]));
  };

  return (
    <div>
      <Plot
        x={[1, 5.6]}
        y={[...Y]}
        height={380}
        maxWidth={620}
        xLabel={{ en: "Length of the last eruption (minutes)", ja: "直前の噴出の長さ（分）" }}
        yLabel={{ en: "Wait until the next one (minutes)", ja: "次の噴出までの時間（分）" }}
        label={{ en: "Eruptions as points, with a line and a square for each error", ja: "噴出を表す点と直線、誤差ごとの正方形" }}
      >
        {(f) => (
          <>
            <g clipPath={f.clip} style={{ fill: toneColor(2), stroke: toneColor(2) }}>
              {data.map(([x, y], i) => {
                const side = Math.abs(f.y(y) - f.y(predict(line, x)));
                const left = x > 3 ? f.x(x) - side : f.x(x);
                return <rect key={i} x={left} y={Math.min(f.y(y), f.y(predict(line, x)))} width={side} height={side} fillOpacity={0.16} strokeOpacity={0.7} />;
              })}
            </g>
            <line x1={f.x(LEFT)} y1={f.y(predict(line, LEFT))} x2={f.x(RIGHT)} y2={f.y(predict(line, RIGHT))} style={{ stroke: toneColor(1) }} strokeWidth={3} strokeLinecap="round" />
            {data.map(([x, y], i) => (
              <circle key={i} cx={f.x(x)} cy={f.y(y)} r={5} pointerEvents="none" style={{ fill: "var(--text)", stroke: "var(--panel)", strokeWidth: 1.5 }} />
            ))}
            <Handle frame={f} at={[LEFT, predict(line, LEFT)]} step={1} label={{ en: "Left end of the line", ja: "直線の左端" }} onMove={drag("left")} />
            <Handle frame={f} at={[RIGHT, predict(line, RIGHT)]} step={1} label={{ en: "Right end of the line", ja: "直線の右端" }} onMove={drag("right")} />
          </>
        )}
      </Plot>
      <div className="controls">
        <button type="button" className="btn primary" disabled={run.running} onClick={() => run.start(descend(line, data))}>
          <T en="Let gradient descent do it" ja="勾配降下法に任せる" />
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={wrong}
          onClick={() => {
            setMine(line);
            run.clear();
            setWrong(!wrong);
          }}
        >
          {wrong ? <T en="Remove the wrong record" ja="間違った記録を消す" /> : <T en="Add one wrong record" ja="間違った記録を1つ足す" />}
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Slope w", ja: "傾き w" }, value: plain(Number(line.w.toFixed(1))) },
          { name: { en: "Height b", ja: "高さ b" }, value: plain(Number(line.b.toFixed(1))) },
          { name: { en: "Loss (average square)", ja: "損失（正方形の面積の平均）" }, value: now.toFixed(1) },
        ]}
      />
      <Readout>
        {run.frame && (
          <T en={`Step ${run.frame.step.toLocaleString("en-US")} of gradient descent. `} ja={`勾配降下法の${run.frame.step.toLocaleString("en-US")}ステップ目です。`} />
        )}
        {near ? (
          wrong ? (
            <T
              en="This is practically the lowest loss any line can reach, but the wrong record has pulled the line up on the left. Its square was so big that it outweighed the good data."
              ja="直線で出せるほぼ最小の損失ですが、間違った記録のせいで、左側が上へ引っ張られています。その正方形がとても大きく、正しいデータよりも強く影響したためです。"
            />
          ) : (
            <T
              en={`This is practically the lowest loss any line can reach, about ${best.toFixed(0)}. It says that after a 2-minute eruption you wait about ${predict(line, 2).toFixed(0)} minutes. The points still miss the line, because the length of the last eruption does not decide everything.`}
              ja={`直線で出せるほぼ最小の損失（約${best.toFixed(0)}）です。この直線によると、噴出が2分で終わったときは、次まで約${predict(line, 2).toFixed(0)}分待つことになります。それでも点が直線から外れるのは、直前の噴出の長さだけですべてが決まるわけではないからです。`}
            />
          )
        ) : (
          <T
            en={`After a 2-minute eruption, this line predicts a wait of ${predict(line, 2).toFixed(0)} minutes. The loss is ${(now / best).toFixed(1)} times the smallest possible one.`}
            ja={`この直線は、噴出が2分で終わったとき、次まで${predict(line, 2).toFixed(0)}分かかると予測します。損失は、最小の値の${(now / best).toFixed(1)}倍です。`}
          />
        )}
      </Readout>
    </div>
  );
}
