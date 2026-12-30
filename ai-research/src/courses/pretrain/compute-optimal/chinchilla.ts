/**
 * The parametric loss of Hoffmann et al. (2022), L(N, D) = E + A / N^α + B / D^β, with the published, rounded
 * constants and with the refit of Besiroglu et al. (2024), who reconstructed the data and found the published fit
 * inconsistent with the paper's own other two methods. Under a budget of C = 6 · N · D FLOPs, the loss is lowest at
 * N_opt = G · (C/6)^(β/(α+β)), with G = (αA / βB)^(1/(α+β)).
 */
export type Law = { E: number; A: number; B: number; alpha: number; beta: number };
export type LawId = "hoffmann" | "besiroglu";

export const LAWS: Readonly<Record<LawId, Law>> = {
  hoffmann: { E: 1.69, A: 406.4, B: 410.7, alpha: 0.34, beta: 0.28 },
  besiroglu: { E: 1.8172, A: 482.01, B: 2085.43, alpha: 0.3478, beta: 0.3658 },
};

export const loss = (l: Law, n: number, d: number) => l.E + l.A / n ** l.alpha + l.B / d ** l.beta;
export const tokensFor = (c: number, n: number) => c / (6 * n);
export const lossAt = (l: Law, c: number, n: number) => loss(l, n, tokensFor(c, n));

/** The compute-optimal model size and token count for a budget of `c` FLOPs. */
export function optimum(l: Law, c: number): { n: number; d: number } {
  const g = ((l.alpha * l.A) / (l.beta * l.B)) ** (1 / (l.alpha + l.beta));
  const n = g * (c / 6) ** (l.beta / (l.alpha + l.beta));
  return { n, d: tokensFor(c, n) };
}

/** Real models: parameters and training tokens from their papers. */
export type Model = { id: string; name: string; n: number; d: number };
export const MODELS: readonly Model[] = [
  { id: "gpt3", name: "GPT-3", n: 175e9, d: 300e9 },
  { id: "gopher", name: "Gopher", n: 280e9, d: 300e9 },
  { id: "chinchilla", name: "Chinchilla", n: 70e9, d: 1.4e12 },
  { id: "llama7", name: "LLaMA 7B", n: 6.7e9, d: 1e12 },
  { id: "llama3-8", name: "Llama 3 8B", n: 8e9, d: 15e12 },
  { id: "llama3-405", name: "Llama 3 405B", n: 405e9, d: 15.6e12 },
];
export const flopsOfModel = (m: Pick<Model, "n" | "d">) => 6 * m.n * m.d;
