import { sigmoid } from "../../../lib/math";
import { points, type Point } from "../neural-networks/train";
import { backward, copyNet, descend, forward, makeNet, predict, zeroGrads, type Net } from "../shared/net";

/** The ring from the first page of this phase, with fewer points so that deep networks still train fast. */
const RING: readonly Point[] = points("ring").slice(0, 48);
export const STEPS = 900;
const WIDTH = 8;
/** Plain descent at one fixed rate, on purpose. If the gradient's size is capped at 1, most plain networks of 40 layers learn the ring too. */
const RATE = 0.06;

export type Run = {
  readonly net: Net;
  readonly step: number;
  /** Pairs of step and loss. */
  readonly history: readonly (readonly [number, number])[];
  /** The size of the gradient for each hidden layer's weights at the last step. */
  readonly gradient: readonly number[];
};

const lossOf = (net: Net) => RING.reduce((s, p) => s - Math.log(Math.max(1e-12, sigmoid(predict(net, p.x)[0]!) * (p.label ? 1 : -1) + (p.label ? 0 : 1))), 0) / RING.length;

const gradients = (net: Net) => {
  const grads = zeroGrads(net);
  for (const p of RING) {
    const trace = forward(net, p.x);
    backward(net, trace, [(sigmoid(trace.a[net.length]![0]!) - p.label) / RING.length], grads);
  }
  return grads;
};
const sizes = (grads: ReturnType<typeof gradients>) => grads.slice(0, -1).map((g) => Math.sqrt(g.w.reduce((s, v) => s + v * v, 0)));

/** With shortcuts, the layers start smaller, because `depth` of them are added on top of each other. */
export function begin(depth: number, shortcuts: boolean, seed: number): Run {
  const net = makeNet([2, ...Array.from({ length: depth }, () => WIDTH), 1], "tanh", seed, { gain: shortcuts ? 1 / Math.sqrt(depth) : 1, skip: shortcuts });
  return { net, step: 0, history: [[0, lossOf(net)]], gradient: sizes(gradients(net)) };
}

/** Under this loss, the network has learned the ring. */
export const LEARNED = 0.1;
/** At the end, a loss that moved less than this over the last 100 steps has settled. */
const SETTLED = 0.02;

/**
 * What the run shows. "relapsed" learned the ring and then jumped to twice the learned loss or more, which a fixed step
 * size can do. "stuck" never learned it and has stopped moving. "unsettled" never learned it and is still moving at the end.
 */
export type Verdict = "untrained" | "training" | "learned" | "relapsed" | "stuck" | "unsettled";
export function verdict(run: Run): Verdict {
  const loss = run.history.at(-1)![1];
  if (run.step === 0) return "untrained";
  if (loss < LEARNED) return "learned";
  if (run.step < STEPS) return "training";
  const first = run.history.findIndex(([, l]) => l < LEARNED);
  if (first >= 0) return Math.max(...run.history.slice(first).map(([, l]) => l)) >= 2 * LEARNED ? "relapsed" : "learned";
  const tail = run.history.filter(([s]) => s >= STEPS - 100).map(([, l]) => l);
  return Math.max(...tail) - Math.min(...tail) < SETTLED ? "stuck" : "unsettled";
}

export function advance(run: Run, steps: number): Run {
  const net = copyNet(run.net);
  let gradient = run.gradient;
  for (let i = 0; i < steps; i++) {
    const grads = gradients(net);
    gradient = sizes(grads);
    descend(net, grads, RATE);
  }
  const step = run.step + steps;
  return { net, step, history: [...run.history, [step, lossOf(net)]], gradient };
}
