/** A stretch of time, in hours from the start, when the server was up or down. */
export type Segment = { readonly state: "up" | "down"; readonly start: number; readonly end: number };

/** Hours between failures that the MTBF slider offers. Each step doubles. */
export const MTBF_STEPS: readonly number[] = [10, 20, 40, 80, 160, 320, 640];

/** Hours to repair that the MTTR slider offers. Each step doubles. */
export const MTTR_STEPS: readonly number[] = [0.5, 1, 2, 4, 8, 16];

/** The timeline covers 60 days. */
export const SPAN_HOURS = 60 * 24;

/**
 * Up for `mtbf` hours, down for `mttr` hours, again and again until `span`.
 * Real failures come at random times; this keeps every gap at its average.
 */
export function timeline(mtbf: number, mttr: number, span: number = SPAN_HOURS): readonly Segment[] {
  const out: Segment[] = [];
  for (let t = 0; t < span; ) {
    const up = Math.min(span, t + mtbf);
    out.push({ state: "up", start: t, end: up });
    if (up >= span) break;
    const down = Math.min(span, up + mttr);
    out.push({ state: "down", start: up, end: down });
    t = down;
  }
  return out;
}

/** Hours of the given state between the start and hour `t`. */
export function hoursIn(segments: readonly Segment[], state: Segment["state"], t: number): number {
  return segments
    .filter((s) => s.state === state)
    .reduce((sum, s) => sum + Math.max(0, Math.min(s.end, t) - s.start), 0);
}

/** Failures that have started by hour `t`. */
export const failuresBy = (segments: readonly Segment[], t: number) =>
  segments.filter((s) => s.state === "down" && s.start < t).length;

/** The state at hour `t`. */
export function stateAt(segments: readonly Segment[], t: number): Segment["state"] {
  return segments.find((s) => t >= s.start && t < s.end)?.state ?? segments.at(-1)?.state ?? "up";
}
