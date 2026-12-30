import { gaussian, range, rng, sigmoid } from "../../../lib/math";
import { backward, descend, forward, makeNet, predict, zeroGrads, type Act, type Net } from "../shared/net";
import type { V2 } from "./neuron";

export type Point = { readonly x: V2; readonly label: 0 | 1 };
export type DataId = "xor" | "ring" | "moons";

/** Made-up points with a little noise. Both inputs stay between -2 and 2. */
export function points(id: DataId): Point[] {
  const rand = rng(11);
  const noise = (s: number) => gaussian(rand) * s;
  return range(120).map((i) => {
    const label = (i % 2) as 0 | 1;
    if (id === "xor") {
      const [sx, sy] = [rand() < 0.5 ? 1 : -1, 0];
      const y = label ? -sx : sx;
      return { x: [sx * (0.25 + rand() * 1.4), (sy + y) * (0.25 + rand() * 1.4)], label };
    }
    const angle = rand() * 2 * Math.PI;
    if (id === "ring") {
      const r = label ? 1.5 + noise(0.12) : Math.abs(noise(0.35));
      return { x: [r * Math.cos(angle), r * Math.sin(angle)], label };
    }
    const half = rand() * Math.PI;
    return label
      ? { x: [Math.cos(half) * 1.1 + 0.55 + noise(0.1), 0.3 - Math.sin(half) * 1.1 + noise(0.1)], label }
      : { x: [Math.cos(half) * 1.1 - 0.55 + noise(0.1), Math.sin(half) * 1.1 - 0.3 + noise(0.1)], label };
  });
}

export const newNet = (width: number, act: Act, seed: number): Net => makeNet([2, width, 1], act, seed, { gain: 1.6 });

/** The network's answer as a number from 0 to 1. */
export const answer = (net: Net, x: V2) => sigmoid(predict(net, x)[0]!);

export type Score = { loss: number; accuracy: number };
export function score(net: Net, data: readonly Point[]): Score {
  let [loss, right] = [0, 0];
  for (const p of data) {
    const y = answer(net, p.x);
    loss -= Math.log(Math.max(1e-12, p.label ? y : 1 - y));
    if (y > 0.5 === (p.label === 1)) right++;
  }
  return { loss: loss / data.length, accuracy: right / data.length };
}

/** `rounds` steps of gradient descent on the cross-entropy loss, each over all the points. Changes `net` in place. */
export function train(net: Net, data: readonly Point[], rounds: number, rate = 0.5): void {
  for (let r = 0; r < rounds; r++) {
    const grads = zeroGrads(net);
    for (const p of data) {
      const trace = forward(net, p.x);
      backward(net, trace, [(sigmoid(trace.a[net.length]![0]!) - p.label) / data.length], grads);
    }
    descend(net, grads, rate);
  }
}
