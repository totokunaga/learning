import { useId, useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Bars, Canvas, Choice, Readout, Stats, ticks, toneColor, type Tone } from "../../../components/viz";
import {
  ANSWERS,
  bottleneck,
  breakdown,
  gpuUtilization,
  mfu,
  RUNS,
  simulate,
  stepTime,
  withFix,
  type Block,
  type Cause,
  type Kind,
  type Lane,
  type RunId,
} from "./timeline";

const RUN_NAMES: Readonly<Record<RunId, Bi>> = {
  a: { en: "Run A", ja: "実行A" },
  b: { en: "Run B", ja: "実行B" },
  c: { en: "Run C", ja: "実行C" },
  d: { en: "Run D", ja: "実行D" },
  e: { en: "Run E", ja: "実行E" },
};
const CAUSES: Readonly<Record<Cause, Bi>> = {
  data: { en: "Data loading", ja: "データの読み込み" },
  comm: { en: "Communication", ja: "通信" },
  launch: { en: "Kernel launches", ja: "カーネルの起動" },
  memory: { en: "Memory traffic", ja: "メモリの読み書き" },
  arithmetic: { en: "Arithmetic", ja: "演算" },
};
type Guess = Cause | "none";
const GUESSES: Readonly<Record<Guess, Bi>> = { none: { en: "Not yet", ja: "まだ選ばない" }, ...CAUSES };
type View = "before" | "after";
const VIEWS: Readonly<Record<View, Bi>> = {
  before: { en: "As written", ja: "元のコード" },
  after: { en: "With the fix", ja: "直したあと" },
};
const LANES: readonly Lane[] = ["loader", "cpu", "gpu", "net"];
const LANE_NAMES: Readonly<Record<Lane, Bi>> = {
  loader: { en: "Data loader workers", ja: "データ読み込みワーカー" },
  cpu: { en: "CPU, the Python thread", ja: "CPU（Pythonのスレッド）" },
  gpu: { en: "GPU", ja: "GPU" },
  net: { en: "Network", ja: "ネットワーク" },
};
/** Kernels on the GPU row differ in height as well as color, so they can be told apart without color. */
const KINDS: Readonly<Record<Kind, { name: Bi; tone: Tone; height: number }>> = {
  load: { name: { en: "load a batch", ja: "バッチの読み込み" }, tone: 4, height: 1 },
  launch: { name: { en: "launch a kernel", ja: "カーネルの起動" }, tone: 3, height: 0.6 },
  wait: { name: { en: "wait for the GPU", ja: "GPUを待つ" }, tone: 3, height: 1 },
  matmul: { name: { en: "matrix multiply", ja: "行列の積" }, tone: 1, height: 1 },
  elementwise: { name: { en: "element-wise kernel", ja: "要素ごとのカーネル" }, tone: 2, height: 0.4 },
  optimizer: { name: { en: "optimizer step", ja: "オプティマイザの更新" }, tone: 5, height: 0.7 },
  allReduce: { name: { en: "all-reduce", ja: "オールリデュース" }, tone: 5, height: 1 },
};
const KEY_ORDER: readonly Kind[] = ["load", "launch", "wait", "matmul", "elementwise", "optimizer", "allReduce"];

const EXPLAIN: Readonly<Record<Cause, { why: Bi; fix: Bi }>> = {
  comm: {
    why: {
      en: "The GPU finishes the backward pass, then sits idle while the network row runs six all-reduces one after another. They all wait for the end of the backward pass, though each layer's gradients were ready earlier.",
      ja: "GPUはバックワードパスを終えたあと、ネットワークの行で6回のオールリデュースが順に進む間、何もしていません。各層の勾配はもっと早くそろっていたのに、どれもバックワードパスの終わりを待っています。",
    },
    fix: {
      en: "Each layer's all-reduce now starts as soon as its gradients exist, while the backward pass goes on, as PyTorch's DDP does with its buckets. Only the last layer's all-reduce is left after the backward pass.",
      ja: "PyTorchのDDPがバケットで行うように、各層のオールリデュースを、勾配ができたらすぐ、バックワードパスの途中で始めます。バックワードパスのあとに残るのは、最後の層のオールリデュースだけです。",
    },
  },
  memory: {
    why: {
      en: "The GPU is never idle, so nvidia-smi would show 100%. But most of its time goes to short element-wise kernels, each reading and writing whole tensors in memory, and together they take longer than the matrix multiplies.",
      ja: "GPUは一度も止まっていないので、nvidia-smiは100%と表示するはずです。しかし、時間の大半は短い要素ごとのカーネルに使われています。どれもテンソル全体をメモリから読み書きし、合わせると行列の積より長くかかっています。",
    },
    fix: {
      en: "Each layer's eight element-wise kernels are now fused into one, which reads its data from memory once instead of eight times.",
      ja: "各層の8個の要素ごとのカーネルを1つに融合しました。データをメモリから読むのは、8回ではなく1回で済みます。",
    },
  },
  data: {
    why: {
      en: "The GPU row is empty for the first 70 ms, while the CPU prepares the batch. Every step starts with this wait.",
      ja: "CPUがバッチを準備している最初の70ミリ秒の間、GPUの行は空です。毎回のステップが、この待ち時間から始まります。",
    },
    fix: {
      en: "Worker processes now load the next batch while this step runs, as num_workers does in PyTorch's DataLoader, so the batch is ready when the GPU needs it.",
      ja: "PyTorchのDataLoaderのnum_workersのように、ワーカープロセスが、このステップの間に次のバッチを読み込みます。そのため、GPUが必要とするときには、バッチの準備ができています。",
    },
  },
  arithmetic: {
    why: {
      en: "The GPU is busy almost all the time, and most of that time goes to matrix multiplies. This is a healthy step. The next gains come from fewer FLOPs or faster ones, such as lower precision, not from the code around them.",
      ja: "GPUはほぼずっと動いていて、その時間の大半は行列の積です。これは健全なステップです。これ以上速くするには、FLOPを減らすか、精度を下げるなどしてFLOPを速くする必要があり、まわりのコードを直しても効果はありません。",
    },
    fix: { en: "", ja: "" },
  },
  launch: {
    why: {
      en: "The kernels are tiny. Many finish in less time than the CPU needs to launch the next one, so the GPU idles between kernels, waiting for the CPU. Note the time axis: this whole step takes under 2 ms.",
      ja: "カーネルがとても小さくなっています。多くのカーネルは、CPUが次のカーネルを起動するより早く終わってしまうので、GPUはカーネルの間でCPUを待っています。時間の軸に注意しましょう。このステップは全体で2ミリ秒もかかりません。",
    },
    fix: {
      en: "The step is now captured in a CUDA graph, which the CPU launches with one call. torch.compile's reduce-overhead mode does this.",
      ja: "ステップ全体をCUDAグラフに記録し、CPUは1回の呼び出しで起動します。torch.compileのreduce-overheadモードは、これを行います。",
    },
  },
};

const ms = (v: number, step: number) => `${v.toFixed(step < 10 ? 2 : 0)} ms`;

/** Joins neighboring blocks of the same kind that would be drawn less than a pixel apart. */
function merge(blocks: readonly Block[], gap: number): Block[] {
  const out: Block[] = [];
  for (const lane of LANES) {
    const row = blocks.filter((b) => b.lane === lane).sort((a, b) => a.start - b.start);
    for (const b of row) {
      const last = out[out.length - 1];
      if (last && last.lane === lane && last.kind === b.kind && b.start - last.end < gap) last.end = Math.max(last.end, b.end);
      else out.push({ ...b });
    }
  }
  return out;
}

export function TimelineStage() {
  const t = useT();
  const hatch = useId();
  const [id, setId] = useState<RunId>("a");
  const [guess, setGuess] = useState<Guess>("none");
  const [view, setView] = useState<View>("before");
  const pick = (next: RunId) => {
    setId(next);
    setGuess("none");
    setView("before");
  };
  const hasFix = RUNS[id].fix !== null;
  const fixed = hasFix && view === "after";
  const blocks = simulate(withFix(id, fixed));
  const step = stepTime(blocks);
  const parts = breakdown(blocks);
  const answer = ANSWERS[id];
  const after = bottleneck(blocks);
  const before = stepTime(simulate(withFix(id, false)));

  return (
    <div>
      <Choice label={{ en: "Trace", ja: "トレース" }} options={RUN_NAMES} value={id} onChange={pick} />
      <Canvas height={(w) => (w < 560 ? 236 : 220)} label={{ en: "A profiler timeline of one training step, with one row for each worker", ja: "学習の1ステップのプロファイラのタイムライン。働き手ごとに1行ある" }}>
        {({ w, narrow }) => {
          const left = 4;
          const right = w - 6;
          const end = step * 1.02;
          const x = (v: number) => left + (v / end) * (right - left);
          const lane = narrow ? 48 : 44;
          const bar = 26;
          const top = (i: number) => i * lane + 18;
          return (
            <>
              <defs>
                <pattern id={hatch} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width={6} height={6} className="prof-wait-bg" />
                  <line x1={0} y1={0} x2={0} y2={6} className="prof-wait-line" />
                </pattern>
              </defs>
              {LANES.map((l, i) => (
                <g key={l}>
                  <text x={left} y={top(i) - 5} className="prof-lane">
                    {t(LANE_NAMES[l])}
                  </text>
                  <rect x={left} y={top(i)} width={right - left} height={bar} className="prof-track" />
                </g>
              ))}
              {merge(blocks, (end / (right - left)) * 0.8).map((b, k) => {
                const i = LANES.indexOf(b.lane);
                const info = KINDS[b.kind];
                const h = bar * info.height;
                const width = Math.max(1, x(b.end) - x(b.start));
                return (
                  <g key={k} style={b.kind === "wait" ? undefined : { fill: toneColor(info.tone) }}>
                    <rect x={x(b.start)} y={top(i) + bar - h} width={width} height={h} rx={width > 4 ? 2 : 0} fill={b.kind === "wait" ? `url(#${hatch})` : undefined} />
                    {width > 92 && (b.kind === "load" || b.kind === "wait" || b.kind === "allReduce") && (
                      <text x={x(b.start) + width / 2} y={top(i) + bar / 2 + 4} textAnchor="middle" className={b.kind === "wait" ? "prof-block-label dark" : "prof-block-label"}>
                        {t(info.name)}
                      </text>
                    )}
                  </g>
                );
              })}
              {ticks([0, end], narrow ? 3 : 6).map((v) => (
                <text key={v} x={x(v)} y={top(4) + 4} textAnchor={v === 0 ? "start" : x(v) > right - 28 ? "end" : "middle"} className="prof-tick">
                  {v === 0 ? "0" : `${v} ms`}
                </text>
              ))}
            </>
          );
        }}
      </Canvas>
      <ul className="prof-key">
        {KEY_ORDER.map((k) => (
          <li key={k}>
            <i className={k === "wait" ? "prof-key-wait" : undefined} style={k === "wait" ? undefined : { background: toneColor(KINDS[k].tone), height: 4 + 10 * KINDS[k].height }} />
            {t(KINDS[k].name)}
          </li>
        ))}
      </ul>
      <p className="ix-note">
        <T
          en="These five traces are made up, each with one problem. Real traces hold thousands of kernels, but the rows and the gaps read the same way."
          ja="この5つのトレースは、問題を1つずつ持つように作った架空のものです。本物のトレースには何千ものカーネルが並びますが、行とすき間の読み方は同じです。"
        />
      </p>
      <Stats
        items={[
          { name: { en: "Step time", ja: "1ステップの時間" }, value: ms(step, step) },
          { name: { en: "GPU utilization, as nvidia-smi shows it", ja: "nvidia-smiが示すGPU使用率" }, value: `${(gpuUtilization(blocks) * 100).toFixed(0)}%` },
          { name: { en: "MFU", ja: "MFU" }, value: `${(mfu(blocks) * 100).toFixed(0)}%` },
        ]}
      />
      <Choice label={{ en: "What limits this step?", ja: "このステップを遅くしているのは？" }} options={GUESSES} value={guess} onChange={setGuess} />
      {guess !== "none" && (
        <>
          <p className="ix-cap">
            <T en="Where the step's time goes" ja="ステップの時間の内訳" />
          </p>
          <Bars
            bars={(Object.keys(CAUSES) as Cause[]).map((c) => ({ id: c, name: CAUSES[c], value: parts[c], tone: c === "arithmetic" ? 1 : c === "memory" ? 2 : 4 }))}
            max={step}
            format={(v) => ms(v, step)}
          />
          {guess === answer && hasFix && <Choice label={{ en: "Code", ja: "コード" }} options={VIEWS} value={view} onChange={setView} />}
        </>
      )}
      <Readout>
        {guess === "none" ? (
          <T
            en="Find where the GPU row is empty, or full of short kernels, and what the other rows are doing at those moments. Then choose what limits the step."
            ja="GPUの行が空になっているところや、短いカーネルばかりのところを探し、そのとき、ほかの行で何が起きているかを見ましょう。それから、ステップを遅くしているものを選びます。"
          />
        ) : guess !== answer ? (
          <T
            en={`Not this one. ${CAUSES[guess].en} takes ${ms(parts[guess], step)} of this ${ms(step, step)} step. Look again at the GPU row.`}
            ja={`違います。${CAUSES[guess].ja}は、${ms(step, step)}のステップのうち${ms(parts[guess], step)}です。GPUの行をもう一度見ましょう。`}
          />
        ) : fixed ? (
          <T
            en={`${EXPLAIN[answer].fix.en} The step went from ${ms(before, before)} to ${ms(step, step)}. ${after === "arithmetic" ? "Now the matrix multiplies take most of it." : `Now the largest remaining part is ${CAUSES[after].en.toLowerCase()}: fixing one bottleneck shows the next.`}`}
            ja={`${EXPLAIN[answer].fix.ja}ステップは${ms(before, before)}から${ms(step, step)}になりました。${after === "arithmetic" ? "いまは、行列の積が時間の大半を占めています。" : `いま残っているいちばん大きな部分は、${CAUSES[after].ja}です。1つのボトルネックを直すと、次のボトルネックが見えてきます。`}`}
          />
        ) : (
          <T
            en={`Right. ${EXPLAIN[answer].why.en}${hasFix ? " Switch the code to the fix and compare." : ""}`}
            ja={`正解です。${EXPLAIN[answer].why.ja}${hasFix ? "コードを「直したあと」に切り替えて、比べてみましょう。" : ""}`}
          />
        )}
      </Readout>
    </div>
  );
}
