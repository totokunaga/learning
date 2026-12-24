import { useMemo, useRef, useState, type Dispatch, type KeyboardEvent, type PointerEvent } from "react";
import { useT, type Bi } from "../../../i18n";
import { GateSymbol, gatePorts, type Box as GateBox } from "../gates/svg";
import type { GateKind } from "../gates/logic";
import type { Board, BoardAction } from "./board";
import {
  BOARD,
  KINDS,
  clampPart,
  nearestPin,
  partAt,
  pinKey,
  pins,
  sameRef,
  type Part,
  type PartKind,
  type PinRef,
  type Point,
} from "./circuit";
import type { Level } from "./levels";
import { pathData, routeWires } from "./route";
import { compile, probe, type Signal } from "./simulate";

const named = (s: string): Bi => ({ en: s, ja: s, fr: s });

export const KIND_NAME: Record<PartKind, Bi> = {
  power: { en: "power line", ja: "電源線", fr: "ligne d’alimentation" },
  ground: { en: "ground", ja: "グラウンド", fr: "masse" },
  input: { en: "input", ja: "入力", fr: "entrée" },
  output: { en: "output", ja: "出力", fr: "sortie" },
  pmos: named("pMOS"),
  nmos: named("nMOS"),
  NOT: named("NOT"),
  AND: named("AND"),
  OR: named("OR"),
  NAND: named("NAND"),
  XOR: named("XOR"),
  LATCH: { en: "Latch", ja: "ラッチ", fr: "Verrou" },
  DLATCH: { en: "D latch", ja: "Dラッチ", fr: "Verrou D" },
  FLIPFLOP: { en: "Flip-flop", ja: "フリップフロップ", fr: "Bascule" },
};

const BLOCK_TITLE: Partial<Record<PartKind, Bi<readonly string[]>>> = {
  LATCH: { en: ["LATCH"], ja: ["ラッチ"], fr: ["VERROU"] },
  DLATCH: { en: ["D LATCH"], ja: ["Dラッチ"], fr: ["VERROU D"] },
  FLIPFLOP: { en: ["FLIP-FLOP"], ja: ["フリップ", "フロップ"], fr: ["BASCULE"] },
};

const PIN_NAME: Record<string, Bi> = {
  g: { en: "gate", ja: "ゲート", fr: "grille" },
  s: { en: "source", ja: "ソース", fr: "source" },
  d: { en: "drain", ja: "ドレイン", fr: "drain" },
  a: { en: "input 1", ja: "入力1", fr: "entrée 1" },
  b: { en: "input 2", ja: "入力2", fr: "entrée 2" },
  out: { en: "output", ja: "出力", fr: "sortie" },
};

const GATE_KINDS = new Set<PartKind>(["NOT", "AND", "OR", "NAND", "XOR"]);

/** The CSS class for a wire, pin, or value that carries this signal. */
const sigClass = (s: Signal) => (s === 1 ? "rl-s1" : s === 0 ? "rl-s0" : s === "short" ? "rl-sx" : "rl-sz");
const sigText = (s: Signal) => (s === 1 ? "1" : s === 0 ? "0" : s === "short" ? "!" : "?");

/** Screen pixels around a pin that still count as touching it. */
const HIT_PX = { mouse: 12, touch: 20, pen: 14 } as const;
const DRAG_PX = 6;

type Drag =
  | { type: "new"; kind: PartKind; start: Point; moved: boolean; at: Point | null }
  | { type: "move"; id: string; start: Point; moved: boolean; grab: Point }
  | { type: "wire"; from: PinRef; start: Point; moved: boolean; at: Point }
  | { type: "switch"; id: string; start: Point; moved: boolean };

const moved = (start: Point, e: PointerEvent) => Math.hypot(e.clientX - start.x, e.clientY - start.y) > DRAG_PX;

function PartShape({ part, sig, label, ghost }: { part: Part; sig: (pin: string) => Signal; label?: string; ghost?: boolean }) {
  const t = useT();
  const { kind } = part;
  const def = KINDS[kind];
  const body = (
    <rect className="rl-body" x={0} y={0} width={def.w} height={def.h} rx={kind === "input" || kind === "output" ? 8 : 6} />
  );

  if (kind === "power" || kind === "ground") {
    const text = kind === "power" ? { en: "power line, 1 V", ja: "電源線 1 V", fr: "alimentation, 1 V" } : { en: "ground, 0 V", ja: "グラウンド 0 V", fr: "masse, 0 V" };
    return (
      <g className={`rl-rail ${kind === "power" ? "rl-s1" : "rl-s0"}`}>
        {body}
        <text x={def.w / 2} y={def.h / 2 + 4} textAnchor="middle" className="rl-rail-text">
          {t(text)}
        </text>
      </g>
    );
  }

  if (kind === "input" || kind === "output") {
    const s = sig("pin");
    return (
      <g className={`rl-terminal ${kind === "input" ? "rl-in" : "rl-out"} ${sigClass(s)}`}>
        {body}
        <text x={def.w / 2} y={15} textAnchor="middle" className="rl-terminal-name" fontSize={(label?.length ?? 0) > 4 ? 10.5 : 13}>
          {label}
        </text>
        <text x={def.w / 2} y={33} textAnchor="middle" className="rl-terminal-value">
          {sigText(s)}
        </text>
      </g>
    );
  }

  if (kind === "pmos" || kind === "nmos") {
    const on = gateOn(kind, sig("g"));
    return (
      <g className="rl-fet">
        {body}
        <g className={sigClass(sig("g"))}>
          <line className="rl-lead" x1={0} y1={40} x2={kind === "pmos" ? 13 : 22} y2={40} />
          {kind === "pmos" && <circle className="rl-bubble" cx={17.5} cy={40} r={4} />}
        </g>
        <line className="rl-plate" x1={22} y1={24} x2={22} y2={56} />
        <g className={on ? "rl-blade on" : "rl-blade"}>
          <line x1={35} y1={0} x2={35} y2={22} />
          <line x1={35} y1={58} x2={35} y2={80} />
          <line x1={35} y1={22} x2={on ? 35 : 46} y2={on ? 58 : 51} />
          <circle cx={35} cy={22} r={3} />
          <circle cx={35} cy={58} r={3} />
        </g>
        <text x={52} y={37} className="rl-fet-name">
          {kind === "pmos" ? "pMOS" : "nMOS"}
        </text>
        <text x={52} y={53} className="rl-fet-rule">
          {t(kind === "pmos" ? { en: "on at 0", ja: "0でON", fr: "ON à 0" } : { en: "on at 1", ja: "1でON", fr: "ON à 1" })}
        </text>
      </g>
    );
  }

  if (GATE_KINDS.has(kind)) {
    const box: GateBox = kind === "NOT" ? { x: 12, y: 0, w: 52, h: 60 } : { x: 12, y: 0, w: 66, h: 90 };
    const ports = gatePorts(kind as GateKind, box);
    const ins = def.pins.filter((p) => p.dir === "in");
    const out = def.pins.find((p) => p.dir === "out")!;
    return (
      <g className="rl-gate">
        <rect className="rl-body rl-hit" x={0} y={0} width={def.w} height={def.h} />
        {ins.map((p, i) => (
          <line key={p.name} className={`rl-lead ${sigClass(sig(p.name))}`} x1={0} y1={p.y} x2={ports.inputs[i]!.x} y2={p.y} />
        ))}
        <line className={`rl-lead ${sigClass(sig(out.name))}`} x1={ports.output.x} y1={out.y} x2={out.x} y2={out.y} />
        <GateSymbol kind={kind as GateKind} box={box} on={!ghost && sig("out") === 1} />
      </g>
    );
  }

  const title = BLOCK_TITLE[kind]!;
  const lines = t(title);
  return (
    <g className="rl-block">
      {body}
      {def.pins.map((p) => (
        <text key={p.name} x={p.side === "right" ? def.w - 7 : p.name === "CLK" ? 13 : 7} y={p.y + 4} textAnchor={p.side === "left" ? "start" : "end"} className="rl-block-pin">
          {p.name}
        </text>
      ))}
      {kind === "FLIPFLOP" && <path className="rl-clock" d="M0 57 L9 65 L0 73" />}
      {lines.map((line, i) => (
        <text key={line} x={def.w / 2} y={17 + i * 13} textAnchor="middle" className="rl-block-title">
          {line}
        </text>
      ))}
    </g>
  );
}

const gateOn = (kind: "pmos" | "nmos", g: Signal) => g === (kind === "pmos" ? 0 : 1);

function PaletteIcon({ kind }: { kind: PartKind }) {
  const { w, h } = KINDS[kind];
  return (
    <svg className="rl-chip-icon" viewBox={`-4 -4 ${w + 8} ${h + 8}`} aria-hidden>
      <PartShape part={{ id: "icon", kind, x: 0, y: 0 }} sig={() => 0} ghost />
    </svg>
  );
}

function Legend() {
  const t = useT();
  const items: [Signal, Bi][] = [
    [1, named("1")],
    [0, named("0")],
    ["floating", { en: "no clear value", ja: "値が決まらない", fr: "valeur indéterminée" }],
    ["short", { en: "short circuit", ja: "ショート", fr: "court-circuit" }],
  ];
  return (
    <ul className="rl-legend" aria-label={t({ en: "Wire colors", ja: "配線の色", fr: "Couleurs des fils" })}>
      {items.map(([s, label]) => (
        <li key={String(s)} className={sigClass(s)}>
          <svg viewBox="0 0 24 10" aria-hidden>
            <line x1={3} y1={5} x2={21} y2={5} />
          </svg>
          {t(label)}
        </li>
      ))}
    </ul>
  );
}

function status(board: Board, short: boolean, rails: boolean): Bi | null {
  if (!board.stable) return { en: "This circuit never settles. A loop keeps flipping its own value.", ja: "この回路は落ち着きません。ループが自分の値を反転させ続けています。", fr: "Ce circuit ne se stabilise jamais. Une boucle inverse sans cesse sa propre valeur." };
  if (short)
    return rails
      ? { en: "Short circuit: the power line and ground are connected right now.", ja: "ショート：いま、電源線とグラウンドがつながっています。", fr: "Court-circuit : la ligne d’alimentation et la masse sont reliées en ce moment." }
      : { en: "Short circuit: a 1 and a 0 are wired together right now.", ja: "ショート：いま、1と0がつながっています。", fr: "Court-circuit : un 1 et un 0 sont reliés en ce moment." };
  if (board.armed)
    return {
      en: "Pin picked. Tap another pin to wire them together, or tap the same pin again to cancel.",
      ja: "ピンを選びました。別のピンをタップすると配線できます。同じピンをもう一度タップすると取り消せます。",
      fr: "Broche choisie. Touchez une autre broche pour les relier, ou touchez de nouveau la même broche pour annuler.",
    };
  return null;
}

export function Workbench({ level, board, dispatch }: { level: Level; board: Board; dispatch: Dispatch<BoardAction> }) {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const { circuit } = board;

  const names = useMemo(() => new Map([...level.inputs, ...level.outputs].map((x) => [x.id, x.name])), [level]);
  const compiled = useMemo(() => compile(circuit), [circuit]);
  const read = useMemo(() => probe(compiled, board.inputs, board.cells), [compiled, board.inputs, board.cells]);
  const routes = useMemo(() => routeWires(circuit), [circuit]);
  const allPins = useMemo(() => pins(circuit), [circuit]);

  const partName = (part: Part): string => {
    const n = names.get(part.id);
    if (n) return t(n);
    const same = circuit.parts.filter((p) => p.kind === part.kind);
    const base = t(KIND_NAME[part.kind]);
    return same.length > 1 ? `${base} ${same.indexOf(part) + 1}` : base;
  };
  const pinName = (ref: PinRef): string => {
    const part = circuit.parts.find((p) => p.id === ref.part)!;
    if (KINDS[part.kind].pins.length === 1) return partName(part);
    const pin = PIN_NAME[ref.pin];
    return `${partName(part)} ${pin ? t(pin) : ref.pin}`;
  };

  const toBoard = (clientX: number, clientY: number): Point | null => {
    const el = svg.current;
    const m = el?.getScreenCTM();
    if (!el || !m) return null;
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const unitsPerPx = () => BOARD.w / (svg.current?.getBoundingClientRect().width || BOARD.w);
  const hitRadius = (e: PointerEvent) => (HIT_PX[e.pointerType as keyof typeof HIT_PX] ?? HIT_PX.mouse) * unitsPerPx();
  const overBoard = (e: PointerEvent) => {
    const r = svg.current?.getBoundingClientRect();
    return !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  };

  const onBoardDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const p = toBoard(e.clientX, e.clientY);
    if (!p) return;
    const start = { x: e.clientX, y: e.clientY };
    const pin = nearestPin(circuit, p, hitRadius(e));
    e.currentTarget.setPointerCapture(e.pointerId);
    if (pin) return setDrag({ type: "wire", from: pin, start, moved: false, at: p });
    const part = partAt(circuit, p);
    if (part?.kind === "input") return setDrag({ type: "switch", id: part.id, start, moved: false });
    if (part && !KINDS[part.kind].fixed) {
      dispatch({ type: "select", selection: { kind: "part", id: part.id } });
      return setDrag({ type: "move", id: part.id, start, moved: false, grab: { x: p.x - part.x, y: p.y - part.y } });
    }
    const wire = (e.target as Element).closest("[data-wire]")?.getAttribute("data-wire");
    dispatch({ type: "select", selection: wire == null ? null : { kind: "wire", index: Number(wire) } });
  };

  const onBoardMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag || drag.type === "new") return;
    const p = toBoard(e.clientX, e.clientY);
    if (!p) return;
    const m = drag.moved || moved(drag.start, e);
    if (drag.type === "wire") setDrag({ ...drag, moved: m, at: p });
    else if (drag.type === "move") {
      if (m) dispatch({ type: "move", id: drag.id, to: { x: p.x - drag.grab.x, y: p.y - drag.grab.y } });
      if (m !== drag.moved) setDrag({ ...drag, moved: m });
    } else if (m !== drag.moved) setDrag({ ...drag, moved: m });
  };

  const onBoardUp = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag || drag.type === "new") return;
    setDrag(null);
    if (drag.type === "switch" && !drag.moved) dispatch({ type: "toggle", input: drag.id });
    if (drag.type !== "wire") return;
    if (!drag.moved) return dispatch({ type: "tap", pin: drag.from });
    const p = toBoard(e.clientX, e.clientY);
    const to = p && nearestPin(circuit, p, hitRadius(e));
    if (to) dispatch({ type: "connect", a: drag.from, b: to });
  };

  const ghostAt = (kind: PartKind, e: PointerEvent): Point | null => {
    if (!overBoard(e)) return null;
    const p = toBoard(e.clientX, e.clientY);
    const { w, h } = KINDS[kind];
    return p && clampPart(kind, { x: p.x - w / 2, y: p.y - h / 2 });
  };

  const chipDown = (kind: PartKind) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ type: "new", kind, start: { x: e.clientX, y: e.clientY }, moved: false, at: null });
  };
  const chipMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag?.type !== "new") return;
    setDrag({ ...drag, moved: drag.moved || moved(drag.start, e), at: ghostAt(drag.kind, e) });
  };
  const chipUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag?.type !== "new") return;
    setDrag(null);
    const at = ghostAt(drag.kind, e);
    if (!drag.moved) dispatch({ type: "place", kind: drag.kind });
    else if (at) dispatch({ type: "place", kind: drag.kind, at });
  };

  const onKey = (e: KeyboardEvent) => {
    if ((e.key === "Delete" || e.key === "Backspace") && board.selected) {
      e.preventDefault();
      dispatch({ type: "remove" });
    } else if (e.key === "Escape") dispatch({ type: "select", selection: null });
  };

  const partKey = (part: Part) => (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (step && !KINDS[part.kind].fixed) {
      e.preventDefault();
      dispatch({ type: "move", id: part.id, to: { x: part.x + step[0]!, y: part.y + step[1]! } });
    }
    if (part.kind === "input" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      dispatch({ type: "toggle", input: part.id });
    }
  };

  const pinKeyDown = (ref: PinRef) => (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    dispatch({ type: "tap", pin: ref });
  };

  const dragPin = drag?.type === "wire" && drag.moved ? drag : null;
  const target = dragPin && nearestPin(circuit, dragPin.at, 16 * unitsPerPx());
  const fromPoint = dragPin && allPins.find((p) => sameRef(p.ref, dragPin.from))?.at;
  const selectedWire = board.selected?.kind === "wire" ? board.selected.index : null;
  const selectedPart = board.selected?.kind === "part" ? board.selected.id : null;
  const note = status(board, read.short, level.rails);

  return (
    <div className="rl-bench" onKeyDown={onKey}>
      <div className="rl-palette" role="toolbar" aria-label={t({ en: "Parts box", ja: "部品箱", fr: "Boîte à composants" })}>
        {level.palette.map((kind) => (
          <button
            key={kind}
            type="button"
            className={drag?.type === "new" && drag.kind === kind ? "rl-chip dragging" : "rl-chip"}
            data-kind={kind}
            onPointerDown={chipDown(kind)}
            onPointerMove={chipMove}
            onPointerUp={chipUp}
            onPointerCancel={() => setDrag(null)}
            onClick={(e) => e.detail === 0 && dispatch({ type: "place", kind })}
            aria-label={t({ en: `Add ${KIND_NAME[kind].en}`, ja: `${KIND_NAME[kind].ja}を置く`, fr: `Ajouter : ${t(KIND_NAME[kind])}` })}
          >
            <PaletteIcon kind={kind} />
            <span>{t(KIND_NAME[kind])}</span>
          </button>
        ))}
      </div>

      <svg
        ref={svg}
        className={drag?.type === "new" && drag.at ? "rl-board dropping" : "rl-board"}
        viewBox={`0 0 ${BOARD.w} ${BOARD.h}`}
        role="group"
        aria-label={t({ en: "Circuit board", ja: "回路ボード", fr: "Plaque de circuit" })}
        onPointerDown={onBoardDown}
        onPointerMove={onBoardMove}
        onPointerUp={onBoardUp}
        onPointerCancel={() => setDrag(null)}
      >
        <defs>
          <pattern id="rl-grid" width={20} height={20} patternUnits="userSpaceOnUse">
            <circle cx={10} cy={10} r={1} className="rl-grid-dot" />
          </pattern>
        </defs>
        <rect x={0} y={0} width={BOARD.w} height={BOARD.h} fill="url(#rl-grid)" className="rl-board-bg" />

        {circuit.wires.map((w, i) => {
          const d = pathData(routes[i] ?? []);
          const s = read.at(pinKey(w.a));
          return (
            <g key={`${pinKey(w.a)}-${pinKey(w.b)}`} className={selectedWire === i ? "rl-wire-g selected" : "rl-wire-g"}>
              <path className={`rl-wire ${sigClass(s)}`} d={d} />
              <path
                className="rl-wire-hit"
                d={d}
                data-wire={i}
                tabIndex={0}
                role="button"
                aria-pressed={selectedWire === i}
                aria-label={t({ en: `Wire from ${pinName(w.a)} to ${pinName(w.b)}`, ja: `${pinName(w.a)}から${pinName(w.b)}への配線`, fr: `Fil entre ${pinName(w.a)} et ${pinName(w.b)}` })}
                onFocus={() => dispatch({ type: "select", selection: { kind: "wire", index: i } })}
              />
            </g>
          );
        })}

        {circuit.parts.map((part) => {
          const fixed = KINDS[part.kind].fixed;
          const focusable = !fixed || part.kind === "input";
          return (
            <g
              key={part.id}
              data-part={part.id}
              className={`rl-part${selectedPart === part.id ? " selected" : ""}${fixed ? " fixed" : ""}`}
              transform={`translate(${part.x} ${part.y})`}
              tabIndex={focusable ? 0 : undefined}
              role={part.kind === "input" ? "switch" : focusable ? "button" : undefined}
              aria-checked={part.kind === "input" ? board.inputs[part.id] === 1 : undefined}
              aria-label={partName(part)}
              onFocus={fixed ? undefined : () => dispatch({ type: "select", selection: { kind: "part", id: part.id } })}
              onKeyDown={partKey(part)}
            >
              <PartShape part={part} sig={(pin) => read.at(pinKey({ part: part.id, pin }))} label={names.get(part.id) && t(names.get(part.id)!)} />
              {selectedPart === part.id && (
                <rect className="rl-select" x={-5} y={-5} width={KINDS[part.kind].w + 10} height={KINDS[part.kind].h + 10} rx={9} />
              )}
            </g>
          );
        })}

        {allPins.map(({ ref, at }) => {
          const k = pinKey(ref);
          const armed = board.armed && sameRef(board.armed, ref);
          const hot = target && sameRef(target, ref);
          return (
            <g key={k} className={`rl-pin ${sigClass(read.at(k))}${armed ? " armed" : ""}${hot ? " hot" : ""}`}>
              {(armed || hot) && <circle className="rl-pin-ring" cx={at.x} cy={at.y} r={11} />}
              <circle
                className="rl-pin-dot"
                cx={at.x}
                cy={at.y}
                r={5.5}
                data-pin={k}
                tabIndex={0}
                role="button"
                aria-pressed={!!armed}
                aria-label={t({ en: `Pin: ${pinName(ref)}`, ja: `ピン：${pinName(ref)}`, fr: `Broche : ${pinName(ref)}` })}
                onKeyDown={pinKeyDown(ref)}
              />
            </g>
          );
        })}

        {dragPin && fromPoint && (
          <line className="rl-wire-draft" x1={fromPoint.x} y1={fromPoint.y} x2={dragPin.at.x} y2={dragPin.at.y} />
        )}
        {drag?.type === "new" && drag.at && (
          <g className="rl-ghost" transform={`translate(${drag.at.x} ${drag.at.y})`}>
            <PartShape part={{ id: "ghost", kind: drag.kind, ...drag.at }} sig={() => "floating"} ghost />
          </g>
        )}
      </svg>
      <Legend />
      <p className={note && !board.armed ? "rl-status warn" : "rl-status"} aria-live="polite">
        {note && t(note)}
      </p>
    </div>
  );
}

