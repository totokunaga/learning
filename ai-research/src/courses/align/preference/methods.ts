/** The models a preference method keeps in memory, and what each one does there. */
export const MODELS = ["policy", "reference", "reward", "critic"] as const;
export type ModelId = (typeof MODELS)[number];
/** `trains` holds weights, gradients, and Adam's state; `frozen` holds weights only; `program` is a checker with no weights. */
export type Role = "trains" | "frozen" | "program" | "none";

export const METHODS = ["ppo", "dpo", "grpo"] as const;
export type Method = (typeof METHODS)[number];

export type StepId = "sample" | "score" | "check" | "value" | "pairs" | "logprobs" | "group" | "update" | "updateCritic";

export const RECIPES: Readonly<Record<Method, { roles: Readonly<Record<ModelId, Role>>; samples: boolean; steps: readonly StepId[] }>> = {
  ppo: { roles: { policy: "trains", reference: "frozen", reward: "frozen", critic: "trains" }, samples: true, steps: ["sample", "score", "value", "update", "updateCritic"] },
  dpo: { roles: { policy: "trains", reference: "frozen", reward: "none", critic: "none" }, samples: false, steps: ["pairs", "logprobs", "update"] },
  grpo: { roles: { policy: "trains", reference: "frozen", reward: "frozen", critic: "none" }, samples: true, steps: ["sample", "score", "group", "update"] },
};

/** Bytes per parameter: 16-bit weights for a frozen model; for a trained one, also 16-bit gradients and Adam's 32-bit copy, momentum, and variance. */
export const BYTES: Readonly<Record<Role, number>> = { trains: 16, frozen: 2, program: 0, none: 0 };

/**
 * Memory for weights and optimizer state, in GB, when every model has `billions` of parameters, as PPO's critic often
 * does. Activations and the sampled text are left out. With `verifier`, GRPO scores answers with a program.
 */
export function memory(method: Method, billions: number, verifier = false): Record<ModelId, number> {
  const roles = { ...RECIPES[method].roles };
  if (verifier && method === "grpo") roles.reward = "program";
  return Object.fromEntries(MODELS.map((m) => [m, BYTES[roles[m]] * billions])) as Record<ModelId, number>;
}
/** The loop of one method, with the scoring step done by a program when `verifier` is set. */
export const stepsOf = (method: Method, verifier: boolean): StepId[] => RECIPES[method].steps.map((s) => (verifier && s === "score" ? "check" : s));
export const total = (gb: Readonly<Record<ModelId, number>>) => MODELS.reduce((s, m) => s + gb[m], 0);
/** 80 GB GPUs needed just to hold it. */
export const gpus = (gb: number) => Math.ceil(gb / 80);
