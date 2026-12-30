import { useMemo, useState } from "react";
import { clamp, linspace } from "../../../lib/math";
import { T, useT } from "../../../i18n";
import { Handle, Plot, Readout, Slider, Stats, toneColor, twoDecimals, type Point } from "../../../components/viz";
import { SD_RANGE, SOURCE, advise, best, delays, density, logLikelihood, peak, sdForPeak, type Bell } from "./likelihood";
import "../shared/shared.css";
import "./Lesson.css";

const START: Bell = { mean: 2.5, sd: 1 };
const SUPER = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Such as 3.2 × 10⁻⁷. */
const science = (v: number) => {
  if (v === 0) return "0";
  const e = Math.floor(Math.log10(v));
  return `${(v / 10 ** e).toFixed(1)} × 10${e < 0 ? "⁻" : ""}${[...String(Math.abs(e))].map((d) => SUPER[Number(d)]).join("")}`;
};
const SCORE = [-50, -10] as const;

export function FitBell() {
  const t = useT();
  const [seed, setSeed] = useState(1);
  const [bell, setBell] = useState<Bell>(START);
  const data = useMemo(() => delays(seed), [seed]);
  const top = useMemo(() => best(data), [data]);
  const score = logLikelihood(data, bell);
  const topScore = logLikelihood(data, top);
  const hill = useMemo(() => linspace(0, 10, 161).map((m): Point => [m, logLikelihood(data, { mean: m, sd: bell.sd })]), [data, bell.sd]);
  const gap = topScore - score;
  const advice = advise(data, bell);
  const miss = twoDecimals(Math.abs(top.mean - SOURCE.mean));
  const setClamped = (b: Bell) => setBell({ mean: clamp(b.mean, 0.5, 9.5), sd: clamp(b.sd, ...SD_RANGE) });

  return (
    <div>
      <Plot
        x={[0, 10]}
        y={[0, 0.6]}
        height={260}
        xLabel={{ en: "Minutes late", ja: "遅れた時間（分）" }}
        yLabel={{ en: "Height of the bell curve", ja: "釣り鐘型の曲線の高さ" }}
        label={{ en: "Eight data points under a bell curve you can move", ja: "8個のデータと、動かせる釣り鐘型の曲線" }}
      >
        {(f) => (
          <>
            <path d={`${f.path((x) => density(x, bell))}L${f.right} ${f.bottom}L${f.left} ${f.bottom}Z`} style={{ fill: toneColor(1), fillOpacity: 0.12 }} />
            <path className="viz-line" style={{ stroke: toneColor(1) }} d={f.path((x) => density(x, bell))} />
            {data.map((x, i) => (
              <g key={i} style={{ stroke: toneColor(2), fill: toneColor(2) }}>
                <line x1={f.x(x)} x2={f.x(x)} y1={f.bottom} y2={f.y(density(x, bell))} strokeWidth={3} />
                <circle cx={f.x(x)} cy={f.bottom} r={5} style={{ stroke: "var(--panel)" }} strokeWidth={1.5} />
              </g>
            ))}
            <Handle
              frame={f}
              at={[bell.mean, peak(bell.sd)]}
              step={0.02}
              tone={1}
              label={{ en: "Top of the bell curve", ja: "釣り鐘型の曲線の頂上" }}
              onMove={(x, y) => setClamped({ mean: x, sd: sdForPeak(Math.max(0.05, y)) })}
            />
          </>
        )}
      </Plot>
      <div className="mx-panel-title prob-gap">{t({ en: "Log-likelihood for every possible mean, at this width", ja: "いまの幅のまま、平均だけを変えたときの対数尤度" })}</div>
      <Plot
        x={[0, 10]}
        y={SCORE}
        height={170}
        xLabel={{ en: "Mean of the bell curve", ja: "曲線の平均" }}
        yLabel={{ en: "Log-likelihood", ja: "対数尤度" }}
        label={{ en: "Log-likelihood as the mean moves", ja: "平均を動かしたときの対数尤度の変化" }}
      >
        {(f) => (
          <>
            <path className="viz-line" clipPath={f.clip} style={{ stroke: toneColor(3) }} d={f.path(hill)} />
            <line className="viz-cross" x1={f.x(bell.mean)} x2={f.x(bell.mean)} y1={f.top} y2={f.bottom} />
            <circle cx={f.x(bell.mean)} cy={f.y(Math.max(SCORE[0], score))} r={7} style={{ fill: toneColor(3), stroke: "var(--panel)" }} strokeWidth={2} />
          </>
        )}
      </Plot>
      <div className="controls">
        <Slider label={{ en: "Mean", ja: "平均" }} min={0.5} max={9.5} step={0.05} value={bell.mean} format={twoDecimals} onChange={(mean) => setClamped({ ...bell, mean })} />
        <Slider label={{ en: "Standard deviation", ja: "標準偏差" }} min={SD_RANGE[0]} max={SD_RANGE[1]} step={0.05} value={bell.sd} format={twoDecimals} onChange={(sd) => setClamped({ ...bell, sd })} />
        <button type="button" className="btn" onClick={() => setBell(top)}>
          <T en="Show the best curve" ja="いちばんよい曲線を表示" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setSeed(seed + 1);
            setBell(START);
          }}
        >
          <T en="New data" ja="新しいデータ" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Likelihood: all heights multiplied", ja: "尤度（すべての高さの積）" }, value: science(Math.exp(score)) },
          { name: { en: "Log-likelihood", ja: "対数尤度" }, value: twoDecimals(score) },
          { name: { en: "Best possible", ja: "最大値" }, value: gap < 0.3 ? twoDecimals(topScore) : "?" },
        ]}
      />
      <Readout>
        {advice === "best" ? (
          <T
            en={`${gap < 1e-9 ? "This is the maximum." : "The log-likelihood is within 0.02 of its maximum."} The best mean is ${twoDecimals(top.mean)}, exactly the average of the 8 delays. The data was made with mean ${SOURCE.mean}, ${miss === "0" ? "and this estimate from 8 points happens to land on it." : `and this estimate from 8 points misses it by ${miss}.`}`}
            ja={`${gap < 1e-9 ? "ここが最大です。" : "対数尤度は、最大値まであと0.02未満です。"}いちばんよい平均は${twoDecimals(top.mean)}で、8個の遅れの平均とぴったり同じです。このデータは平均${SOURCE.mean}の分布から作ったもので、${miss === "0" ? "8個からの推定値は、たまたまそれと一致しました。" : `8個からの推定値は、それと${miss}ずれています。`}`}
          />
        ) : advice === "close" ? (
          <T en="Very close. A small change can still raise the log-likelihood a little." ja="あと少しです。わずかに動かすと、対数尤度はまだ少しだけ上がります。" />
        ) : advice === "move-right" ? (
          <T en="The points on the right have short bars, and one short bar pulls the whole product down. Move the curve right." ja="右側の点の棒が短くなっています。短い棒が1本でもあると、積全体が小さくなります。曲線を右へ動かしましょう。" />
        ) : advice === "move-left" ? (
          <T en="The points on the left have short bars, and one short bar pulls the whole product down. Move the curve left." ja="左側の点の棒が短くなっています。短い棒が1本でもあると、積全体が小さくなります。曲線を左へ動かしましょう。" />
        ) : advice === "narrow" ? (
          <T en="The curve is in the right place but too narrow. The outer points get almost no height." ja="場所は合っていますが、幅が狭すぎます。外側の点では、曲線の高さがほとんどありません。" />
        ) : (
          <T en="The curve is in the right place but too wide. It spends height on places with no data." ja="場所は合っていますが、幅が広すぎます。データのない場所にまで高さを使っています。" />
        )}
      </Readout>
    </div>
  );
}
