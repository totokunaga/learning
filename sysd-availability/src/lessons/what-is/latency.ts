import type { Availability } from "../shared/availability";

/** One response from the server: an answer after some milliseconds, or an error such as HTTP 503. */
export type Response = { readonly kind: "answer"; readonly ms: number } | { readonly kind: "error" };

export type Verdict = "good" | "slow" | "error";

const a = (ms: number): Response => ({ kind: "answer", ms });
const ERROR: Response = { kind: "error" };

/** 40 made-up responses from one minute of a web service. Most are fast, a few are slow, two fail. */
export const RESPONSES: readonly Response[] = [
  a(120), a(95), a(180), a(140), a(2600), a(110), a(160), a(230), a(130), a(410),
  a(105), a(150), ERROR, a(175), a(90), a(640), a(135), a(200), a(115), a(1200),
  a(145), a(98), a(260), a(170), a(125), a(4800), a(155), a(190), a(112), a(350),
  a(138), ERROR, a(165), a(102), a(780), a(128), a(210), a(148), a(1900), a(118),
];

/** Time limits a team could choose, in ms. `Infinity` means any answer counts, however slow. */
export const LIMITS: readonly number[] = [100, 200, 300, 500, 1000, 2000, 5000, Infinity];

export function judge(r: Response, limitMs: number): Verdict {
  if (r.kind === "error") return "error";
  return r.ms <= limitMs ? "good" : "slow";
}

export function tally(responses: readonly Response[], limitMs: number): Readonly<Record<Verdict, number>> {
  const out = { good: 0, slow: 0, error: 0 };
  for (const r of responses) out[judge(r, limitMs)]++;
  return out;
}

/** The share of responses that count as "up" under this definition. */
export function goodShare(responses: readonly Response[], limitMs: number): Availability {
  return tally(responses, limitMs).good / responses.length;
}
