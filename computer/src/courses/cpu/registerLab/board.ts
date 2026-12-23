import {
  KINDS,
  clampPart,
  freeSpot,
  nextPartId,
  sameRef,
  sameWire,
  type Circuit,
  type PartKind,
  type PinRef,
  type Point,
} from "./circuit";
import { apply, carry, compile, initialCells, settle, zeroInputs, type Cells, type Inputs } from "./simulate";

export type Selection = { kind: "part"; id: string } | { kind: "wire"; index: number };

/** Everything on the board: the circuit, the input switches, what the circuit holds now, and what the student picked. */
export type Board = {
  circuit: Circuit;
  inputs: Inputs;
  cells: Cells;
  stable: boolean;
  selected: Selection | null;
  /** A pin tapped once, waiting for a second tap on the pin to wire it to. */
  armed: PinRef | null;
};

export type BoardAction =
  | { type: "place"; kind: PartKind; at?: Point }
  | { type: "move"; id: string; to: Point }
  | { type: "connect"; a: PinRef; b: PinRef }
  | { type: "tap"; pin: PinRef }
  | { type: "select"; selection: Selection | null }
  | { type: "remove" }
  | { type: "toggle"; input: string }
  | { type: "load"; circuit: Circuit };

export function startBoard(circuit: Circuit): Board {
  const c = compile(circuit);
  const inputs = zeroInputs(c);
  const { cells, stable } = settle(c, inputs, initialCells(c));
  return { circuit, inputs, cells, stable, selected: null, armed: null };
}

/** Swaps in a changed circuit. Parts that stay keep what they hold, so a latch keeps its bit while you add wires. */
function rewire(board: Board, circuit: Circuit): Board {
  const c = compile(circuit);
  const inputs = { ...zeroInputs(c), ...board.inputs };
  const { cells, stable } = settle(c, inputs, carry(c, board.cells));
  return { ...board, circuit, inputs, cells, stable, armed: null };
}

function connect(board: Board, a: PinRef, b: PinRef): Board {
  const wire = { a, b };
  const { circuit } = board;
  if (sameRef(a, b) || circuit.wires.some((w) => sameWire(w, wire))) return { ...board, armed: null };
  return rewire({ ...board, selected: null }, { ...circuit, wires: [...circuit.wires, wire] });
}

export function edit(board: Board, action: BoardAction): Board {
  const { circuit } = board;
  switch (action.type) {
    case "place": {
      const id = nextPartId(circuit);
      const at = action.at ? clampPart(action.kind, action.at) : freeSpot(circuit, action.kind);
      const parts = [...circuit.parts, { id, kind: action.kind, ...at }];
      return { ...rewire(board, { ...circuit, parts }), selected: { kind: "part", id } };
    }
    case "move": {
      const parts = circuit.parts.map((p) => (p.id === action.id && !KINDS[p.kind].fixed ? { ...p, ...clampPart(p.kind, action.to) } : p));
      return { ...board, circuit: { ...circuit, parts } };
    }
    case "connect":
      return connect(board, action.a, action.b);
    case "tap":
      if (!board.armed) return { ...board, armed: action.pin, selected: null };
      if (sameRef(board.armed, action.pin)) return { ...board, armed: null };
      return connect(board, board.armed, action.pin);
    case "select":
      return { ...board, selected: action.selection, armed: null };
    case "remove": {
      const sel = board.selected;
      if (sel?.kind === "wire") return rewire({ ...board, selected: null }, { ...circuit, wires: circuit.wires.filter((_, i) => i !== sel.index) });
      const part = sel && circuit.parts.find((p) => p.id === sel.id);
      if (!part || KINDS[part.kind].fixed) return board;
      return rewire(
        { ...board, selected: null },
        { parts: circuit.parts.filter((p) => p !== part), wires: circuit.wires.filter((w) => w.a.part !== part.id && w.b.part !== part.id) },
      );
    }
    case "toggle": {
      const c = compile(circuit);
      const to = { ...board.inputs, [action.input]: board.inputs[action.input] ? 0 : 1 } as const;
      const { cells, stable } = apply(c, board.cells, board.inputs, to);
      return { ...board, inputs: to, cells, stable };
    }
    case "load":
      return startBoard(action.circuit);
  }
}
