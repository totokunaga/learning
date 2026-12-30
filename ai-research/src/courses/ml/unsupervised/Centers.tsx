import { useMemo, useState } from "react";
import { clamp, rng } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Handle, Plot, Readout, Slider, Stats, toneColor, useRun, type Tone } from "../../../components/viz";
import { Mark, type Shape } from "../shared/marks";
import { BAD_START, DATASETS, begin, bestCost, cost, glide, glideToEnd, randomStart, territory, type DatasetId, type KMeans } from "./kmeans";

const NAMES: Readonly<Record<DatasetId, Bi>> = {
  groups: { en: "Four made-up groups", ja: "架空の4グループ" },
  geyser: { en: "272 real eruptions", ja: "本物の噴出272回" },
  island: { en: "Made-up island", ja: "架空の島" },
};
const AXES: Readonly<Record<DatasetId, { x: Bi; y: Bi }>> = {
  groups: { x: { en: "First number", ja: "1つ目の数" }, y: { en: "Second number", ja: "2つ目の数" } },
  geyser: { x: { en: "Length of the eruption (minutes)", ja: "噴出の長さ（分）" }, y: { en: "Wait until the next one (minutes)", ja: "次の噴出までの時間（分）" } },
  island: { x: { en: "First number", ja: "1つ目の数" }, y: { en: "Second number", ja: "2つ目の数" } },
};
const LOOKS: readonly { shape: Shape; tone: Tone }[] = [
  { shape: "circle", tone: 1 },
  { shape: "triangle", tone: 2 },
  { shape: "square", tone: 3 },
  { shape: "diamond", tone: 4 },
  { shape: "wedge", tone: 5 },
];

const FIRST = begin(BAD_START);

export function Centers() {
  const t = useT();
  const [id, setId] = useState<DatasetId>("groups");
  const [base, setBase] = useState<KMeans>(FIRST);
  const [seed, setSeed] = useState(2);
  const run = useRun<KMeans>(40);

  const d = DATASETS[id];
  const s = run.frame ?? base;
  const k = s.centers.length;
  const now = cost(s, d);
  const best = useMemo(() => bestCost(d, k), [d, k]);

  const reset = (next: KMeans) => {
    run.clear();
    setBase(next);
  };
  const random = (dataset: DatasetId, count: number) => {
    setSeed(seed + 1);
    reset(randomStart(DATASETS[dataset], count, rng(seed)));
  };

  return (
    <div>
      <Choice
        label={{ en: "Data", ja: "データ" }}
        options={NAMES}
        value={id}
        onChange={(next) => {
          setId(next);
          random(next, next === "groups" ? 4 : 2);
        }}
      />
      <Plot
        x={[...d.x]}
        y={[...d.y]}
        height={380}
        maxWidth={620}
        xLabel={AXES[id].x}
        yLabel={AXES[id].y}
        label={{ en: "Unlabeled points and movable centers", ja: "ラベルのない点と、動かせる中心" }}
      >
        {(f) => (
          <>
            {s.owner &&
              s.centers.map((_, i) => {
                const corners = territory(i, s.centers, d);
                return corners.length > 2 && <path key={i} d={`${f.path(corners)}Z`} style={{ fill: toneColor(LOOKS[i]!.tone), fillOpacity: 0.13, stroke: "var(--panel)", strokeWidth: 2 }} />;
              })}
            {d.points.map(([x, y], i) => {
              const owner = s.owner?.[i];
              return owner === undefined ? (
                <circle key={i} cx={f.x(x)} cy={f.y(y)} r={3.5} pointerEvents="none" style={{ fill: "var(--muted)" }} />
              ) : (
                <Mark key={i} x={f.x(x)} y={f.y(y)} r={3.8} {...LOOKS[owner]!} />
              );
            })}
            {s.centers.map((c, i) => (
              <g key={i}>
                <Handle
                  frame={f}
                  at={c}
                  step={(d.x[1] - d.x[0]) / 25}
                  tone={LOOKS[i]!.tone}
                  label={{ en: `Center ${i + 1}`, ja: `中心${i + 1}` }}
                  onMove={(x, y) => reset(begin(s.centers.map((old, j) => (j === i ? [clamp(x, ...d.x), clamp(y, ...d.y)] : old))))}
                />
                <circle cx={f.x(c[0])} cy={f.y(c[1])} r={14} pointerEvents="none" fill="none" style={{ stroke: "var(--text)" }} strokeWidth={2} />
                <circle cx={f.x(c[0])} cy={f.y(c[1])} r={11} pointerEvents="none" style={{ fill: "var(--panel)" }} />
                <Mark x={f.x(c[0])} y={f.y(c[1])} r={7} {...LOOKS[i]!} />
              </g>
            ))}
          </>
        )}
      </Plot>
      <div className="controls">
        <button type="button" className="btn primary" disabled={run.running || s.next === "done"} onClick={() => run.start(glide(s, d))}>
          {s.next === "move" ? <T en="2. Move the centers" ja="2. 中心を動かす" /> : <T en="1. Color the points" ja="1. 点に色をつける" />}
        </button>
        <button type="button" className="btn" disabled={run.running || s.next === "done"} onClick={() => run.start(glideToEnd(s, d))}>
          <T en="Repeat until it stops" ja="止まるまで繰り返す" />
        </button>
        <button type="button" className="btn" onClick={() => random(id, k)}>
          <T en="New random centers" ja="中心をランダムに選び直す" />
        </button>
        <Slider label={{ en: "Number of centers k", ja: "中心の数 k" }} min={1} max={5} step={1} value={k} onChange={(v) => random(id, v)} />
      </div>
      <Stats
        items={[
          { name: { en: "Times the centers moved", ja: "中心が動いた回数" }, value: s.moves },
          { name: { en: "Average squared distance", ja: "距離の2乗の平均" }, value: now === null ? "–" : now.toFixed(2) },
        ]}
      />
      <Readout>
        {s.next === "done" ? (
          now! < best * 1.02 ? (
            <T
              en={`No point changed its center, so the algorithm stops. The best of 60 random starts ended at ${best.toFixed(2)}, within 2% of this, so this is probably the best answer for k = ${k}, or close to it.`}
              ja={`どの点も中心が変わらなかったので、アルゴリズムはここで止まります。ランダムな始め方を60通り試したときの最小値は${best.toFixed(2)}で、今の値との差は2%以内です。おそらく、これが k = ${k} での最良の答えか、それに近い答えです。`}
            />
          ) : (
            <T
              en={`No point changed its center, so the algorithm stops, but this is not the best answer. Another start reaches ${best.toFixed(2)}. The centers are stuck.`}
              ja={`どの点も中心が変わらなかったので、アルゴリズムはここで止まります。しかし、最良の答えではありません。別の始め方なら${best.toFixed(2)}まで下がります。中心が行きづまった状態です。`}
            />
          )
        ) : s.next === "move" ? (
          <T
            en="Each point now belongs to its nearest center. Next, each center moves to the average position of its own points."
            ja="それぞれの点が、いちばん近い中心に割り当てられました。次は、それぞれの中心が、自分の点の平均の位置へ動きます。"
          />
        ) : s.owner ? (
          <T en="The centers have moved, so some points may now be closer to a different one. Color them again." ja="中心が動いたので、別の中心のほうが近くなった点があるかもしれません。もう一度、色をつけましょう。" />
        ) : (
          <T en={`${d.points.length} points and no labels. The centers do not own any points yet.`} ja={`点が${d.points.length}個あり、ラベルはありません。まだ、どの点もどの中心にも割り当てられていません。`} />
        )}
        {" "}
        {id === "island" && s.next === "done" && k === 2 && t({ en: "The border runs straight across the island. K-means always divides the picture with straight lines, so it cannot find a ring.", ja: "ただし、境界は島の上をまっすぐ横切っています。k平均法は必ずまっすぐな線で区切るので、輪の形をしたグループは見つけられません。" })}
      </Readout>
    </div>
  );
}
