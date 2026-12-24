/**
 * 1,000 payments from clients that retry on timeout, as expected values.
 *
 * Each attempt's request is lost with probability `loss`. A request that arrives is charged, then the server answers
 * after a log-normal delay, and the reply is lost with probability `loss`. The client waits `timeoutMs`; with no reply
 * by then it tries again, up to `MAX_ATTEMPTS` attempts in all.
 */

export const MAX_ATTEMPTS = 3;
/** Server response time: median 200 ms. With this spread, p99 is about 1.3 s. */
export const MEDIAN_MS = 200;
export const SIGMA = 0.8;
export const PAYMENTS = 1000;

export type RetryInput = { readonly timeoutMs: number; readonly loss: number; readonly useId: boolean };

export type RetryOutput = {
  /** Payments charged twice or more, per 1,000. */
  readonly doubleCharges: number;
  /** Extra attempts beyond the first, per 1,000 payments. */
  readonly retries: number;
  /** Payments never charged after every attempt, per 1,000. */
  readonly neverCharged: number;
};

/** Abramowitz and Stegun 7.1.26. Absolute error below 1.5e-7. */
function erf(x: number): number {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}

/** Share of server responses that take `ms` or less. */
export const answeredWithin = (ms: number) => (ms <= 0 ? 0 : 0.5 * (1 + erf(Math.log(ms / MEDIAN_MS) / (SIGMA * Math.SQRT2))));

export function retryStats({ timeoutMs, loss, useId }: RetryInput): RetryOutput {
  const charged = 1 - loss;
  const seen = charged * answeredWithin(timeoutMs) * (1 - loss);
  // dist[k] is the chance that a payment still retrying has been charged k times so far.
  let dist = [1, 0, 0, 0];
  const finished = [0, 0, 0, 0];
  let attempts = 0;
  for (let n = 0; n < MAX_ATTEMPTS; n++) {
    const next = [0, 0, 0, 0];
    for (let k = 0; k < dist.length; k++) {
      const p = dist[k]!;
      if (p === 0) continue;
      attempts += p;
      finished[k + 1]! += p * seen;
      next[k + 1]! += p * (charged - seen);
      next[k]! += p * (1 - charged);
    }
    dist = next;
  }
  for (let k = 0; k < dist.length; k++) finished[k]! += dist[k]!;
  const twice = finished.slice(2).reduce((a, b) => a + b, 0);
  return {
    doubleCharges: PAYMENTS * (useId ? 0 : twice),
    retries: PAYMENTS * (attempts - 1),
    neverCharged: PAYMENTS * finished[0]!,
  };
}
