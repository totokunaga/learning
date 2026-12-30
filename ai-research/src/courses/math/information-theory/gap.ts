import { sum } from "../../../lib/math";
import { entropy, surprise } from "./questions";

/** Average surprise when outcomes follow `p` but the surprise is worked out from the prediction `q`. */
export const crossEntropy = (p: readonly number[], q: readonly number[]) => sum(p.map((v, i) => (v > 0 ? v * surprise(q[i]!) : 0)));
/** The part of the cross-entropy that a better prediction would remove. */
export const kl = (p: readonly number[], q: readonly number[]) => crossEntropy(p, q) - entropy(p);

/** Made-up chances for four next words. The words are in the view. */
export const TRUTH: readonly number[] = [0.5, 0.25, 0.15, 0.1];
export const FIRST_GUESS: readonly number[] = [0.1, 0.2, 0.3, 0.4];
