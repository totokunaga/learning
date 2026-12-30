import type { Bi } from "../../i18n";

export type NodeKind = "client" | "service" | "store" | "queue" | "cache";

/** A box in a flow diagram. `at` is `[layer, lane]`. Layers run left to right on a wide screen and top to bottom on a narrow one. */
export type FlowNode = {
  id: string;
  at: readonly [layer: number, lane: number];
  label: Bi;
  detail?: Bi;
  kind: NodeKind;
};

export type FlowEdge = {
  from: string;
  to: string;
  label?: Bi;
  dashed?: boolean;
  /** Arrowheads at both ends. */
  both?: boolean;
};

export type SeqStep =
  | { kind: "msg"; from: number; to: number; label: Bi; dashed?: boolean; lost?: boolean }
  | { kind: "note"; on: number; label: Bi; tone?: "bad" | "good" };

export type Diagram =
  | { kind: "flow"; caption: Bi; nodes: readonly FlowNode[]; edges: readonly FlowEdge[] }
  | { kind: "sequence"; caption: Bi; actors: readonly Bi[]; steps: readonly SeqStep[] };
