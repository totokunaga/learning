import { useState } from "react";
import { T, type Bi } from "../../../i18n";
import { Choice, Plot, PlayerControls, Readout, Stats, toneAt, toneColor, usePlayer, type Series } from "../../../components/viz";
import { DATA, globalBatch, shards, spread, train } from "./dataParallel";

type Count = "1" | "2" | "3" | "4";
const COUNTS: Readonly<Record<Count, Bi>> = { "1": { en: "1", ja: "1" }, "2": { en: "2", ja: "2" }, "3": { en: "3", ja: "3" }, "4": { en: "4", ja: "4" } };
type Sync = "reduce" | "alone";
const SYNCS: Readonly<Record<Sync, Bi>> = {
  reduce: { en: "All-reduce the gradients", ja: "勾配をAll-Reduceする" },
  alone: { en: "Each copy uses its own", ja: "各コピーが自分の勾配を使う" },
};

export function DataParallelStage() {
  const [count, setCount] = useState<Count>("4");
  const [sync, setSync] = useState<Sync>("reduce");
  const workers = Number(count);
  const frames = train(workers, sync === "reduce");
  const player = usePlayer(frames.length, 500);
  const frame = frames[player.i]!;
  const owner = new Map(shards(workers).flatMap((s, k) => s.map((i) => [i, k] as const)));
  const reading = new Set(frame.batches.flat());
  const gap = spread(frame.weights);
  const series: Series[] = frame.weights.map((p, k) => ({
    id: `copy${k}`,
    name: { en: `Copy ${k + 1}`, ja: `コピー${k + 1}` },
    tone: toneAt(k),
    y: (x: number) => p.w * x + p.b,
  }));
  const first = frame.weights[0]!;

  return (
    <div>
      <div className="ix-two">
        <Choice label={{ en: "Workers", ja: "ワーカー数" }} options={COUNTS} value={count} onChange={(v) => (setCount(v), player.go(0))} />
        <Choice label={{ en: "After each backward pass", ja: "バックワードパスのあと" }} options={SYNCS} value={sync} onChange={(v) => (setSync(v), player.go(0))} />
      </div>
      <Plot
        x={[-2.2, 2.2]}
        y={[-1.6, 2.8]}
        height={300}
        xLabel={{ en: "Input x", ja: "入力 x" }}
        yLabel={{ en: "Target y", ja: "目標 y" }}
        label={{ en: "Data points colored by worker, with the line each copy of the model has learned", ja: "ワーカーごとに色分けしたデータ点と、各コピーが学習した直線" }}
        series={series}
      >
        {(f) =>
          DATA.map((p, i) => {
            const k = owner.get(i) ?? 0;
            const now = reading.has(i);
            return (
              <g key={i} style={{ fill: toneColor(toneAt(k)), stroke: "var(--text)" }}>
                <circle cx={f.x(p.x)} cy={f.y(p.y)} r={now ? 6 : 3.5} strokeWidth={now ? 1.5 : 0} opacity={now ? 1 : 0.6} />
              </g>
            );
          })
        }
      </Plot>
      <p className="ix-note">
        <T
          en="Each color is one worker's shard of the data. Large dots are the points each worker reads in the next step. To make drift easy to see, a shard here is one stretch of x, not a random sample."
          ja="色はそれぞれ、1つのワーカーが受け持つデータです。大きな点は、各ワーカーが次のステップで読む点です。ずれを見やすくするため、ここではxの一続きの範囲を1つのワーカーに割り当てています。実際には、ふつうはランダムに分けます。"
        />
      </p>
      <PlayerControls player={player} />
      <Stats
        items={[
          { name: { en: "Steps taken", ja: "進んだステップ" }, value: player.i },
          { name: { en: "Points per update", ja: "1回の更新に使う点" }, value: globalBatch(workers) },
          { name: { en: "Largest gap in slope between copies", ja: "コピー間の傾きの最大の差" }, value: gap.w.toFixed(3) },
        ]}
      />
      <Readout>
        {workers === 1 ? (
          <T
            en={`One worker reads 4 points per step. Its line is now y = ${first.w.toFixed(2)}x + ${first.b.toFixed(2)}. Add workers to read more points per step.`}
            ja={`ワーカー1つが、1ステップに4点を読みます。いまの直線は y = ${first.w.toFixed(2)}x + ${first.b.toFixed(2)} です。ワーカーを増やすと、1ステップに読む点が増えます。`}
          />
        ) : sync === "reduce" ? (
          <T
            en={`${workers} workers each read 4 different points, so one update uses ${globalBatch(workers)}. After the all-reduce, every copy holds the same average gradient and makes the same step. All ${workers} copies agree: y = ${first.w.toFixed(2)}x + ${first.b.toFixed(2)}.`}
            ja={`${workers}つのワーカーがそれぞれ違う4点を読むので、1回の更新には${globalBatch(workers)}点を使います。All-Reduceのあと、すべてのコピーが平均した同じ勾配を持ち、同じ更新をします。そのため${workers}つのコピーはすべて y = ${first.w.toFixed(2)}x + ${first.b.toFixed(2)} で一致しています。`}
          />
        ) : player.i === 0 ? (
          <T
            en={`Without the all-reduce, each copy will learn only from its own shard. All ${workers} copies start from the same line, y = ${first.w.toFixed(2)}x + ${first.b.toFixed(2)}. Press Play and watch them split.`}
            ja={`All-Reduceをしないと、各コピーは自分の受け持ちのデータだけから学習することになります。最初は、${workers}つのコピーがすべて同じ直線 y = ${first.w.toFixed(2)}x + ${first.b.toFixed(2)} から始まります。「再生」を押して、直線が分かれていく様子を見てください。`}
          />
        ) : (
          <T
            en={`Without the all-reduce, each copy learns only from its own shard. The slopes now differ by up to ${gap.w.toFixed(2)}, so there are ${workers} different models, and none of them has seen all the data.`}
            ja={`All-Reduceをしないと、各コピーは自分の受け持ちのデータだけから学習します。いま、傾きは最大で${gap.w.toFixed(2)}違っています。つまり、${workers}つの違うモデルができていて、そのどれもデータ全体を見ていません。`}
          />
        )}
      </Readout>
    </div>
  );
}
