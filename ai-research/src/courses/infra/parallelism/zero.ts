/** Memory per GPU for weights, gradients, and optimizer state under the stages of ZeRO (Rajbhandari et al., 2019). */

export type Stage = "none" | "os" | "os+g" | "os+g+p";

/** Mixed precision with Adam: 2 bytes of weights, 2 of gradients, and K = 12 of optimizer state per parameter. */
const P = 2;
const G = 2;
const K = 12;

/** Bytes per GPU for `params` parameters on `gpus` data-parallel GPUs. */
export function perGpu(params: number, gpus: number, stage: Stage): number {
  const weights = stage === "os+g+p" ? (P * params) / gpus : P * params;
  const grads = stage === "os+g" || stage === "os+g+p" ? (G * params) / gpus : G * params;
  const state = stage === "none" ? K * params : (K * params) / gpus;
  return weights + grads + state;
}

export const STAGES: readonly Stage[] = ["none", "os", "os+g", "os+g+p"];
