import type { LonLat } from "../../components/geo";
import type { Year } from "../era";

export type LateStepId = "empire" | "rhine" | "visigoths" | "burgundians" | "attila" | "end";

/** One moment in the fall of Roman Gaul. `moves` are routes of peoples on the march, drawn as arrows. */
export type LateStep = {
  readonly id: LateStepId;
  readonly year: Year;
  readonly moves: readonly (readonly LonLat[])[];
  readonly battle?: LonLat;
};

export const LATE_STEPS: readonly LateStep[] = [
  { id: "empire", year: 400, moves: [] },
  { id: "rhine", year: 406, moves: [[[8.27, 50.0], [4.03, 49.26], [2.0, 47.2], [0.0, 44.6], [-1.5, 43.1], [-2.6, 42.0]]] },
  { id: "visigoths", year: 418, moves: [[[-2.2, 41.6], [-0.9, 43.1], [0.6, 44.2]]] },
  { id: "burgundians", year: 443, moves: [[[8.36, 49.63], [7.4, 48.0], [6.3, 46.4]]] },
  {
    id: "attila",
    year: 451,
    moves: [[[8.3, 50.0], [6.18, 49.12], [3.6, 48.5], [1.95, 47.95]], [[1.95, 47.95], [3.4, 48.35], [4.2, 48.6]]],
    battle: [4.3, 48.65],
  },
  { id: "end", year: 476, moves: [] },
];
