import { useState } from "react";
import { BitSwitch, useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";

const CELLS = 36;
const WIRE_X0 = 104;
const WIRE_X1 = 536;
const CELL_W = (WIRE_X1 - WIRE_X0) / CELLS;
const TRACE_HIGH = 34;
const TRACE_LOW = 70;
const PULSE_TICKS = 6;

type Wire = { cells: readonly boolean[]; level: boolean; pulse: number };

const START: Wire = { cells: Array.from({ length: CELLS }, () => false), level: false, pulse: 0 };
const input = (w: Wire) => w.level || w.pulse > 0;
const settled = (w: Wire) => w.pulse === 0 && w.cells.every((c) => c === w.level);

function step(w: Wire): Wire {
  return { ...w, cells: [input(w), ...w.cells.slice(0, -1)], pulse: Math.max(0, w.pulse - 1) };
}

function tracePath(cells: readonly boolean[]): string {
  const y = (on: boolean) => (on ? TRACE_HIGH : TRACE_LOW);
  return cells.reduce((d, on, i) => `${d} V${y(on)} H${WIRE_X0 + (i + 1) * CELL_W}`, `M${WIRE_X0} ${y(cells[0] ?? false)}`);
}

function Lamp({ x, on, label }: { x: number; on: boolean; label: string }) {
  return (
    <g>
      <rect x={x - 46} y={70} width={92} height={70} rx={12} fill="var(--panel-2)" stroke="var(--line)" />
      <circle cx={x} cy={105} r={16} fill={on ? "var(--accent)" : "var(--off)"} filter={on ? "url(#sg-glow)" : undefined} style={{ transition: "fill .15s" }} />
      <text x={x} y={162} textAnchor="middle" fontSize={14} fill="var(--text)">
        {label}
      </text>
    </g>
  );
}

export function WireDemo() {
  const t = useT();
  const [wire, setWire] = useState(START);
  useTicker(!settled(wire), 32, () => setWire(step));
  const received = wire.cells[CELLS - 1]!;

  return (
    <>
      <svg viewBox="0 0 640 176" width="100%" role="img" aria-label={t({
          en: `Wire: sender ${input(wire) ? 1 : 0}, receiver ${received ? 1 : 0}`,
          ja: `配線：送信側 ${input(wire) ? 1 : 0}、受信側 ${received ? 1 : 0}`,
        })}>
        <defs>
          <filter id="sg-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <text x={WIRE_X0} y={TRACE_HIGH - 10} fontSize={12} fill="var(--muted)">
          <T en="voltage along the wire" ja="配線にそった電圧" />
        </text>
        <line x1={WIRE_X0} x2={WIRE_X1} y1={TRACE_LOW} y2={TRACE_LOW} stroke="var(--line)" strokeDasharray="3 5" />
        <path d={tracePath(wire.cells)} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
        {wire.cells.map((on, i) => (
          <rect key={i} x={WIRE_X0 + i * CELL_W} y={101} width={CELL_W + 0.5} height={8} fill={on ? "var(--accent)" : "var(--off)"} />
        ))}
        <Lamp x={58} on={input(wire)} label={t({ en: "Sender", ja: "送信側" })} />
        <Lamp x={582} on={received} label={t({ en: "Receiver", ja: "受信側" })} />
      </svg>
      <div className="controls">
        <BitSwitch value={wire.level} onToggle={() => setWire((w) => ({ ...w, level: !w.level }))} label={t({ en: "sender", ja: "送信" })} />
        <button type="button" className="btn" disabled={wire.level} onClick={() => setWire((w) => ({ ...w, pulse: PULSE_TICKS }))}>
          <T en="Send a quick pulse" ja="短いパルスを送る" />
        </button>
        <BitSwitch value={received} label={t({ en: "receiver", ja: "受信" })} />
      </div>
    </>
  );
}
