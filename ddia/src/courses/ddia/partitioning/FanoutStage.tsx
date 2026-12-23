import { useState, type PointerEvent } from "react";
import { motion } from "motion/react";
import { T, useT } from "../../../i18n";
import { PARTITION_STEPS, SLOW_CHANCE, asks, slowChance, type IndexKind, type Operation } from "./fanout";
import { Seg } from "./Seg";

const KINDS = [
  { id: "local", label: { en: "Local index", ja: "ローカルインデックス" } },
  { id: "global", label: { en: "Global index", ja: "グローバルインデックス" } },
] as const satisfies readonly { id: IndexKind; label: { en: string; ja: string } }[];

const OPS = [
  { id: "search", label: { en: "Search for red cars", ja: "赤い車を検索する" } },
  { id: "write", label: { en: "List a red Honda", ja: "赤いHondaを出品する" } },
] as const satisfies readonly { id: Operation; label: { en: string; ja: string } }[];

/** The cluster drawing: the app on the left, the partitions in a grid on the right. */
const MAP = { w: 320, h: 240, appX: 34, gridX0: 92, gridX1: 312, gridY0: 14, gridY1: 226 };

function cells(partitions: number) {
  const cols = Math.ceil(Math.sqrt(partitions));
  const rows = Math.ceil(partitions / cols);
  const pitch = Math.min((MAP.gridX1 - MAP.gridX0) / cols, (MAP.gridY1 - MAP.gridY0) / rows);
  const size = pitch * 0.78;
  const x0 = MAP.gridX0 + (MAP.gridX1 - MAP.gridX0 - cols * pitch) / 2;
  const y0 = MAP.gridY0 + (MAP.gridY1 - MAP.gridY0 - rows * pitch) / 2;
  return Array.from({ length: partitions }, (_, p) => ({
    x: x0 + (p % cols) * pitch + (pitch - size) / 2,
    y: y0 + Math.floor(p / cols) * pitch + (pitch - size) / 2,
    size,
  }));
}

/** The chart: chance of a slow answer against the number of partitions asked. */
const PLOT = { w: 320, h: 240, x0: 46, x1: 306, y0: 30, y1: 200, maxK: 100 };
const px = (k: number) => PLOT.x0 + ((k - 1) / (PLOT.maxK - 1)) * (PLOT.x1 - PLOT.x0);
const py = (p: number) => PLOT.y1 - p * (PLOT.y1 - PLOT.y0);
const CURVE = Array.from({ length: PLOT.maxK }, (_, i) => `${i === 0 ? "M" : "L"}${px(i + 1).toFixed(1)},${py(slowChance(i + 1)).toFixed(1)}`).join(" ");
const pct = (p: number) => `${Math.round(p * 100)}%`;
/** "a, b and c" for English lists. */
const listOf = (items: readonly string[], sep: string, last: string) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(sep)}${last}${items.at(-1)}`;

export function FanoutStage() {
  const t = useT();
  const [kind, setKind] = useState<IndexKind>("local");
  const [op, setOp] = useState<Operation>("search");
  const [step, setStep] = useState(PARTITION_STEPS.indexOf(20));
  const [hover, setHover] = useState<number | null>(null);
  const partitions = PARTITION_STEPS[step]!;
  const plan = asks(kind, op, partitions);
  const asked = plan.map((a) => a.partition);
  const k = asked.length;
  const chance = slowChance(k);
  const grid = cells(partitions);
  const askedSet = new Set(asked);

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * PLOT.w;
    const at = Math.round(1 + ((x - PLOT.x0) / (PLOT.x1 - PLOT.x0)) * (PLOT.maxK - 1));
    setHover(at >= 1 && at <= PLOT.maxK ? at : null);
  };

  return (
    <div className="part-fan">
      <div className="part-controls">
        <Seg label={{ en: "Secondary index", ja: "セカンダリインデックス" }} options={KINDS} value={kind} onChange={setKind} />
        <Seg label={{ en: "Operation", ja: "操作" }} options={OPS} value={op} onChange={setOp} />
        <label className="part-slider">
          <span>
            <T en="Partitions" ja="パーティション数" /> <b className="mono">{partitions}</b>
          </span>
          <input
            type="range"
            min={0}
            max={PARTITION_STEPS.length - 1}
            step={1}
            value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            aria-valuetext={String(partitions)}
          />
        </label>
      </div>

      <div className="part-fan-pair">
        <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} role="img" aria-label={t({ en: `The app asks ${k} of ${partitions} partitions`, ja: `アプリは${partitions}個のパーティションのうち${k}個に問い合わせます` })}>
          <g className="part-fan-lines">
            {asked.map((p) => {
              const c = grid[p]!;
              return (
                <motion.line
                  key={`${kind}-${op}-${partitions}-${p}`}
                  x1={MAP.appX + 22}
                  y1={MAP.h / 2}
                  x2={c.x + c.size / 2}
                  y2={c.y + c.size / 2}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.5, delay: Math.min(p, 40) * 0.006 }}
                />
              );
            })}
          </g>
          {grid.map((c, p) => (
            <g key={p}>
              <rect className={askedSet.has(p) ? "part-fan-cell asked" : "part-fan-cell"} x={c.x} y={c.y} width={c.size} height={c.size} rx={Math.min(6, c.size / 5)} />
              {c.size >= 30 && (
                <text className="part-fan-cell-text" x={c.x + c.size / 2} y={c.y + c.size / 2 + 4} textAnchor="middle">
                  P{p}
                </text>
              )}
            </g>
          ))}
          <rect className="part-fan-app" x={MAP.appX - 26} y={MAP.h / 2 - 22} width={52} height={44} rx={8} />
          <text className="part-fan-app-text" x={MAP.appX} y={MAP.h / 2 + 5} textAnchor="middle">
            {t({ en: "App", ja: "アプリ" })}
          </text>
        </svg>

        <svg
          viewBox={`0 0 ${PLOT.w} ${PLOT.h}`}
          role="img"
          aria-label={t({ en: `Chance of a slow answer: ${pct(chance)} with ${k} requests`, ja: `遅い答えになる確率：${k}件の問い合わせで${pct(chance)}` })}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <text className="part-fan-axis-title" x={PLOT.x0} y={16}>
            {t({ en: "Chance the answer is slow", ja: "答えが遅くなる確率" })}
          </text>
          {[0, 0.25, 0.5, 0.75, 1].map((p) => (
            <g key={p}>
              <line className="part-fan-grid" x1={PLOT.x0} x2={PLOT.x1} y1={py(p)} y2={py(p)} />
              <text className="part-fan-tick" x={PLOT.x0 - 6} y={py(p) + 4} textAnchor="end">
                {pct(p)}
              </text>
            </g>
          ))}
          {[1, 25, 50, 75, 100].map((x) => (
            <text key={x} className="part-fan-tick" x={px(x)} y={PLOT.y1 + 16} textAnchor="middle">
              {x}
            </text>
          ))}
          <text className="part-fan-axis-title" x={(PLOT.x0 + PLOT.x1) / 2} y={PLOT.h - 4} textAnchor="middle">
            {t({ en: "Partitions asked at once", ja: "同時に問い合わせるパーティション数" })}
          </text>
          <path className="part-fan-curve" d={CURVE} />
          {hover !== null && (
            <g className="part-fan-hover">
              <line x1={px(hover)} x2={px(hover)} y1={PLOT.y0} y2={PLOT.y1} />
              <text x={px(hover) + (hover > 70 ? -6 : 6)} y={PLOT.y0 + 12} textAnchor={hover > 70 ? "end" : "start"}>
                {t({ en: `${hover} asked: ${pct(slowChance(hover))}`, ja: `${hover}個：${pct(slowChance(hover))}` })}
              </text>
            </g>
          )}
          <g className="part-fan-marker">
            <motion.circle r={6} initial={false} animate={{ cx: px(k), cy: py(chance) }} transition={{ duration: 0.4 }} />
          </g>
        </svg>
      </div>

      <dl className="part-stats">
        <div>
          <dt>
            <T en="Partitions asked" ja="問い合わせるパーティション" />
          </dt>
          <dd className="mono">
            {k} / {partitions}
          </dd>
        </div>
        <div>
          <dt>
            <T en="Chance the answer is slow" ja="答えが遅くなる確率" />
          </dt>
          <dd className="mono">{pct(chance)}</dd>
        </div>
      </dl>
      <p className="part-asks mono">
        {k === partitions && k > 3 ? (
          <T
            en="Every partition looks up color:red in its own local index."
            ja="すべてのパーティションが、自分のローカルインデックスでcolor:redを調べます。"
          />
        ) : (
          <T
            en={`The app asks ${listOf(plan.map((a) => `P${a.partition} (${a.keys.join(", ")})`), ", ", " and ")}.`}
            ja={`アプリの問い合わせ先：${plan.map((a) => `P${a.partition}（${a.keys.join("、")}）`).join("、")}`}
          />
        )}
      </p>
      <p className="part-note">
        <T
          en={`Each partition here answers slowly 1 time in ${1 / SLOW_CHANCE}, so 99% of its answers are fast and the slowest 1% are slow. The whole answer is slow when any partition it waits for is slow. With k partitions, that happens with a chance of 1 − 0.99^k.`}
          ja={`ここでは、どのパーティションも${1 / SLOW_CHANCE}回に1回だけ遅く答えます。つまり答えの99%は速く、いちばん遅い1%だけが遅い答えです。待っているパーティションのどれか1つでも遅ければ、答え全体が遅くなります。k個に問い合わせるなら、その確率は 1 − 0.99^k です。`}
        />
      </p>
    </div>
  );
}
