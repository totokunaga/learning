/**
 * A made-up training step on one GPU, simulated the way a profiler would record it.
 * The CPU launches kernels one by one and runs ahead of the GPU. Each kernel starts when it has been
 * launched and the kernel before it has finished. Gradients are all-reduced on the network, layer by layer.
 */

export type Lane = "loader" | "cpu" | "gpu" | "net";
export type Kind = "load" | "launch" | "wait" | "matmul" | "elementwise" | "optimizer" | "allReduce";
export type Block = { lane: Lane; kind: Kind; start: number; end: number };

export type Run = {
  /** CPU time to load and prepare one batch. */
  loadMs: number;
  /** Loader workers prepare the next batch while this step runs, so the CPU does not wait for it. */
  prefetch: boolean;
  layers: number;
  /** Matrix-multiply time of one layer in the forward pass. The backward pass takes twice as long. */
  matmulMs: number;
  /** Element-wise kernels per layer in each pass, and the time of each. */
  elementwise: number;
  elementwiseMs: number;
  /** CPU time to launch one kernel. */
  launchMs: number;
  /** A CUDA graph launches the whole step at the cost of one launch. */
  graph: boolean;
  /** All-reduce time for the gradients of one layer. Zero means a single GPU. */
  commMs: number;
  /** Start each layer's all-reduce as soon as its gradients exist, during the rest of the backward pass. */
  overlap: boolean;
  optimizerMs: number;
};

/** Matrix multiplies reach this share of the GPU's peak FLOP/s; nothing else counts as model FLOPs. */
export const MATMUL_SPEED = 0.75;

export function simulate(run: Run): Block[] {
  const blocks: Block[] = [];
  let cpu = 0;
  let gpu = 0;
  let net = 0;
  let launches = 0;
  if (run.prefetch) blocks.push({ lane: "loader", kind: "load", start: 0, end: run.loadMs });
  else {
    blocks.push({ lane: "cpu", kind: "load", start: 0, end: run.loadMs });
    cpu = run.loadMs;
  }
  const kernel = (kind: Kind, ms: number, after = 0) => {
    const cost = run.graph && launches > 0 ? 0 : run.launchMs;
    launches++;
    if (cost > 0) blocks.push({ lane: "cpu", kind: "launch", start: cpu, end: cpu + cost });
    cpu += cost;
    const start = Math.max(cpu, gpu, after);
    gpu = start + ms;
    blocks.push({ lane: "gpu", kind, start, end: gpu });
  };
  const reduce = (ready: number, ms: number) => {
    const start = Math.max(net, ready);
    net = start + ms;
    blocks.push({ lane: "net", kind: "allReduce", start, end: net });
  };

  for (let l = 0; l < run.layers; l++) {
    kernel("matmul", run.matmulMs);
    for (let k = 0; k < run.elementwise; k++) kernel("elementwise", run.elementwiseMs);
  }
  const ready: number[] = [];
  for (let l = 0; l < run.layers; l++) {
    for (let k = 0; k < run.elementwise; k++) kernel("elementwise", run.elementwiseMs);
    kernel("matmul", 2 * run.matmulMs);
    ready.push(gpu);
  }
  if (run.commMs > 0) for (const t of ready) reduce(run.overlap ? t : gpu, run.commMs);
  kernel("optimizer", run.optimizerMs, net);
  if (cpu < gpu) blocks.push({ lane: "cpu", kind: "wait", start: cpu, end: gpu });
  return blocks;
}

export const stepTime = (blocks: readonly Block[]) => Math.max(...blocks.map((b) => b.end));

const length = (blocks: readonly Block[]) => blocks.reduce((a, b) => a + b.end - b.start, 0);

/** The share of the step in which a kernel runs, which is what nvidia-smi reports as utilization. */
export const gpuUtilization = (blocks: readonly Block[]) => length(blocks.filter((b) => b.lane === "gpu")) / stepTime(blocks);

/** Model FLOPs utilization: the time the model's FLOPs would take at peak, over the step time. */
export const mfu = (blocks: readonly Block[]) =>
  (MATMUL_SPEED * length(blocks.filter((b) => b.kind === "matmul"))) / stepTime(blocks);

export type Cause = "data" | "launch" | "comm" | "memory" | "arithmetic";

/**
 * Where each moment of the step goes. A running kernel counts for its own kind. When the GPU is idle,
 * the moment goes to what it is waiting for: the network if an all-reduce is running, otherwise the CPU,
 * which is loading data or launching the next kernel.
 */
export function breakdown(blocks: readonly Block[]): Record<Cause, number> {
  const out: Record<Cause, number> = { data: 0, launch: 0, comm: 0, memory: 0, arithmetic: 0 };
  const cuts = [...new Set(blocks.flatMap((b) => [b.start, b.end]))].sort((a, b) => a - b);
  const at = (lane: Lane, t: number) => blocks.find((b) => b.lane === lane && b.start <= t && t < b.end);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const t = (cuts[i]! + cuts[i + 1]!) / 2;
    const dt = cuts[i + 1]! - cuts[i]!;
    const g = at("gpu", t);
    const cause: Cause = g
      ? g.kind === "matmul"
        ? "arithmetic"
        : "memory"
      : at("net", t)
        ? "comm"
        : at("cpu", t)?.kind === "load"
          ? "data"
          : "launch";
    out[cause] += dt;
  }
  return out;
}

/** The largest cause other than arithmetic, when it takes at least 30% of the step. Otherwise arithmetic. */
export function bottleneck(blocks: readonly Block[]): Cause {
  const parts = breakdown(blocks);
  const [cause, ms] = (Object.entries(parts) as [Cause, number][])
    .filter(([c]) => c !== "arithmetic")
    .sort((a, b) => b[1] - a[1])[0]!;
  return ms >= 0.3 * stepTime(blocks) ? cause : "arithmetic";
}

export type RunId = "a" | "b" | "c" | "d" | "e";

const BASE: Run = {
  loadMs: 6,
  prefetch: true,
  layers: 6,
  matmulMs: 6,
  elementwise: 2,
  elementwiseMs: 0.6,
  launchMs: 0.02,
  graph: false,
  commMs: 5,
  overlap: true,
  optimizerMs: 3,
};

/** Five made-up runs, each with one problem, and the change that fixes it. Run E has nothing to fix in its code. */
export const RUNS: Readonly<Record<RunId, { run: Run; fix: Partial<Run> | null }>> = {
  a: { run: { ...BASE, commMs: 12, overlap: false }, fix: { overlap: true } },
  b: { run: { ...BASE, elementwise: 8, elementwiseMs: 2.5, commMs: 0 }, fix: { elementwise: 1, elementwiseMs: 3 } },
  c: { run: { ...BASE, loadMs: 70, prefetch: false }, fix: { prefetch: true } },
  d: { run: BASE, fix: null },
  e: {
    run: { ...BASE, loadMs: 0.2, matmulMs: 0.03, elementwise: 6, elementwiseMs: 0.005, commMs: 0, optimizerMs: 0.05 },
    fix: { graph: true },
  },
};

export const ANSWERS: Readonly<Record<RunId, Cause>> = { a: "comm", b: "memory", c: "data", d: "arithmetic", e: "launch" };

export const withFix = (id: RunId, fixed: boolean): Run => {
  const { run, fix } = RUNS[id];
  return fixed && fix ? { ...run, ...fix } : run;
};
