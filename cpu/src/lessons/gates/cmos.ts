export type FetKind = "nmos" | "pmos";
export type InputName = "a" | "b";
export type Inputs = Record<InputName, boolean>;

export type Fet = { kind: FetKind; input: InputName };
export type Net = { wiring: "series" | "parallel"; fets: readonly Fet[] };
export type CmosGate = { inputs: readonly InputName[]; pullUp: Net; pullDown: Net };

export type CmosKind = "NOT" | "NAND";

export const CMOS: Record<CmosKind, CmosGate> = {
  NOT: {
    inputs: ["a"],
    pullUp: { wiring: "series", fets: [{ kind: "pmos", input: "a" }] },
    pullDown: { wiring: "series", fets: [{ kind: "nmos", input: "a" }] },
  },
  NAND: {
    inputs: ["a", "b"],
    pullUp: {
      wiring: "parallel",
      fets: [
        { kind: "pmos", input: "a" },
        { kind: "pmos", input: "b" },
      ],
    },
    pullDown: {
      wiring: "series",
      fets: [
        { kind: "nmos", input: "a" },
        { kind: "nmos", input: "b" },
      ],
    },
  },
};

export const CMOS_KINDS: readonly CmosKind[] = ["NOT", "NAND"];

export const fetConducts = (fet: Fet, inputs: Inputs) => (fet.kind === "nmos" ? inputs[fet.input] : !inputs[fet.input]);

export type NetState = { fets: readonly boolean[]; connected: boolean };

function netState(net: Net, inputs: Inputs): NetState {
  const fets = net.fets.map((f) => fetConducts(f, inputs));
  return { fets, connected: net.wiring === "series" ? fets.every(Boolean) : fets.some(Boolean) };
}

export type CmosState = { up: NetState; down: NetState; out: boolean };

export function evaluate(kind: CmosKind, inputs: Inputs): CmosState {
  const gate = CMOS[kind];
  const up = netState(gate.pullUp, inputs);
  const down = netState(gate.pullDown, inputs);
  return { up, down, out: up.connected };
}
