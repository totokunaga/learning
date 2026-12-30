import type { Bi } from "../../../i18n";
import { Plot, toneColor, type Series } from "../../../components/viz";
import { BASE, valPoints, type Point } from "./run";
import { smooth } from "./smooth";

/**
 * The loss of one run of the small letter model so far: the training loss averaged over the last `window` points, and
 * the validation loss as dots. `cap` limits each loss before the average, so the line of a run that blows up stays near
 * the top of the chart. `extra` adds lines after those two.
 */
export function LossPlot({ log, y, label, window, cap = Infinity, extra = [] }: { log: readonly Point[]; y: readonly [number, number]; label: Bi; window: number; cap?: number; extra?: readonly Series[] }) {
  const train = smooth(
    log.map((p) => Math.min(p.loss, cap)),
    window,
  ).map((v, i) => [log[i]!.step, v] as const);
  const val = valPoints(log);
  return (
    <Plot
      x={[0, BASE.steps]}
      y={y}
      height={230}
      xLabel={{ en: "Step", ja: "ステップ" }}
      yLabel={{ en: "Loss", ja: "損失" }}
      label={label}
      series={[
        { id: "train", name: { en: "training loss, smoothed", ja: "学習データの損失（平滑化）" }, tone: 1, y: train },
        { id: "val", name: { en: "validation loss", ja: "検証データの損失" }, tone: 2, y: val },
        ...extra,
      ]}
    >
      {(f) => (
        <g style={{ fill: toneColor(2) }}>
          {val.map(([x, v]) => (
            <circle key={x} cx={f.x(x)} cy={f.y(v)} r={4} />
          ))}
        </g>
      )}
    </Plot>
  );
}
