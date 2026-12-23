export const V_MAX = 1;
export const V_TH = 0.35;

export type Rail = "supply" | "ground";
export const RAIL_VOLTS: Record<Rail, number> = { supply: V_MAX, ground: 0 };

export const TAU = 0.35;
const SETTLED = 0.01;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const channelOf = (v: number) => clamp01((v - V_TH) / (V_MAX - V_TH));

export function chargeStep(volts: number, rail: Rail, seconds: number): number {
  const target = RAIL_VOLTS[rail];
  const next = target + (volts - target) * Math.exp(-seconds / TAU);
  return Math.abs(next - target) < SETTLED ? target : next;
}

export const currentInto = (volts: number, rail: Rail) => (RAIL_VOLTS[rail] - volts) / V_MAX;

export type GatePhase = "charging" | "on" | "discharging" | "off";
export function gatePhaseOf(volts: number, rail: Rail): GatePhase {
  const settled = Math.abs(currentInto(volts, rail)) < SETTLED;
  if (rail === "supply") return settled ? "on" : "charging";
  return settled ? "off" : "discharging";
}
