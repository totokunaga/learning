/** What a single-level (SLC) flash cell holds: no extra electrons, or a layer full of trapped electrons. */
export type Level = "erased" | "programmed";

/** `unplug` turns the power off and lets years pass. */
export type Action = "program" | "erase" | "read" | "unplug";

export type CellEvent =
  | { readonly kind: "tunnel-in" }
  | { readonly kind: "tunnel-out" }
  | { readonly kind: "unchanged"; readonly action: "program" | "erase" }
  | { readonly kind: "kept"; readonly electrons: number }
  | { readonly kind: "read"; readonly conducts: boolean; readonly bit: 0 | 1 };

/**
 * Threshold voltage on a 0..1 scale. Trapped electrons cancel part of the gate's pull,
 * so a programmed cell needs a higher gate voltage before its channel turns on.
 */
export const THRESHOLD: Readonly<Record<Level, number>> = { erased: 0.2, programmed: 0.75 };

/** The read voltage sits between the two thresholds. */
export const READ_VOLTAGE = 0.5;

/** Electrons drawn in the storage layer for each level. */
export const TRAPPED: Readonly<Record<Level, number>> = { erased: 0, programmed: 6 };

export function cell(level: Level, action: Action): { next: Level; event: CellEvent } {
  switch (action) {
    case "program":
      return level === "programmed"
        ? { next: level, event: { kind: "unchanged", action } }
        : { next: "programmed", event: { kind: "tunnel-in" } };
    case "erase":
      return level === "erased"
        ? { next: level, event: { kind: "unchanged", action } }
        : { next: "erased", event: { kind: "tunnel-out" } };
    case "unplug":
      return { next: level, event: { kind: "kept", electrons: TRAPPED[level] } };
    case "read": {
      const conducts = READ_VOLTAGE > THRESHOLD[level];
      return { next: level, event: { kind: "read", conducts, bit: conducts ? 1 : 0 } };
    }
  }
}
