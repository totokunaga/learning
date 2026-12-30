/**
 * Gradient checkpointing on a chain of equal layers (Chen et al., 2016). Layer i needs its input, a_i, again in the
 * backward pass. With a checkpoint every k layers, the forward pass keeps only a_1, a_{k+1}, a_{2k+1}, ... The backward
 * pass goes one segment at a time from the end: it runs the segment forward again from its checkpoint, keeps those k
 * inputs, and then goes backward through them. One unit of memory is one layer's input.
 */

export type Phase = "forward" | "recompute" | "backward";

export type Step = {
  phase: Phase;
  /** The layer this step runs, from 1. */
  layer: number;
  /** Layer inputs in memory while the step runs, sorted. */
  held: readonly number[];
  /** Inputs that are checkpoints. */
  checkpoints: readonly number[];
  start: number;
  duration: number;
};

/** A backward step costs about twice a forward step, because it finds gradients for both the inputs and the weights. */
export const COST: Readonly<Record<Phase, number>> = { forward: 1, recompute: 1, backward: 2 };

export function schedule(layers: number, every: number): Step[] {
  const marks = Array.from({ length: layers }, (_, i) => i + 1).filter((i) => (i - 1) % every === 0);
  const kept = new Set<number>();
  const steps: Step[] = [];
  let time = 0;
  const record = (phase: Phase, layer: number) => {
    steps.push({ phase, layer, held: [...kept].sort((a, b) => a - b), checkpoints: marks, start: time, duration: COST[phase] });
    time += COST[phase];
  };

  for (let i = 1; i <= layers; i++) {
    kept.add(i);
    record("forward", i);
    if (!marks.includes(i)) kept.delete(i);
  }
  for (const first of [...marks].reverse()) {
    const last = Math.min(first + every - 1, layers);
    for (let j = first; j < last; j++) {
      kept.add(j + 1);
      record("recompute", j);
    }
    for (let i = last; i >= first; i--) {
      record("backward", i);
      kept.delete(i);
    }
  }
  return steps;
}

export type Summary = { peak: number; time: number; recomputed: number };

export function summarize(steps: readonly Step[]): Summary {
  return {
    peak: Math.max(...steps.map((s) => s.held.length)),
    time: steps.reduce((t, s) => t + s.duration, 0),
    recomputed: steps.filter((s) => s.phase === "recompute").length,
  };
}

/** Memory over time as points for a step chart: each step holds its memory from its start to its end. */
export function memoryCurve(steps: readonly Step[]): [number, number][] {
  const points: [number, number][] = [];
  for (const s of steps) points.push([s.start, s.held.length], [s.start + s.duration, s.held.length]);
  return points;
}
