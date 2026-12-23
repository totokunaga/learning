import type { ReactNode } from "react";
import { BitSwitch } from "../../../components/ui";

const RAIL = 60;
const BIT_HALF = 27;

/** Wires in the drawing should start at this x so each wire begins under its switch at any zoom. */
export const WIRE_START = -RAIL / 2;

export type WiredInput = { name: string; y: number; value: boolean; onToggle: () => void };

export function WiredInputs({
  width,
  height,
  inputs,
  label,
  children,
}: {
  width: number;
  height: number;
  inputs: readonly WiredInput[];
  label: string;
  children: ReactNode;
}) {
  const total = RAIL + width;
  return (
    <div style={{ position: "relative", flex: `1 1 ${total}px`, maxWidth: total }}>
      <svg viewBox={`${-RAIL} 0 ${total} ${height}`} width="100%" role="img" aria-label={label}>
        {children}
      </svg>
      {inputs.map((input) => (
        <div key={input.name} style={{ position: "absolute", left: 0, top: `calc(${(input.y / height) * 100}% - ${BIT_HALF}px)` }}>
          <BitSwitch label={input.name} value={input.value} onToggle={input.onToggle} />
        </div>
      ))}
    </div>
  );
}
