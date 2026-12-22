import type { CSSProperties, ReactNode } from "react";
import { toBinary, toHex } from "./logic";

/** Significance 0 is the lowest byte of a number. Each place keeps one color everywhere it shows up. */
export const PLACE_COLOR = ["var(--accent)", "var(--electron)", "var(--accent-2)", "var(--warn)"] as const;

type Props = {
  address: ReactNode;
  byte: number;
  color?: string;
  tag?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
};

/** One byte of memory: its address on top, the byte in hex and in binary below. */
export function ByteCell({ address, byte, color = "var(--muted)", tag, selected, onClick }: Props) {
  const body = (
    <>
      <span className="bytes-cell-addr">{address}</span>
      <span className="bytes-cell-box">
        <span className="bytes-cell-hex">{toHex(byte, 2)}</span>
        <span className="bytes-cell-bin">{toBinary(byte)}</span>
      </span>
      {tag && <span className="bytes-cell-tag">{tag}</span>}
    </>
  );
  const style = { "--c": color } as CSSProperties;
  const className = selected ? "bytes-cell selected" : "bytes-cell";
  return onClick ? (
    <button type="button" className={className} style={style} onClick={onClick} aria-pressed={selected}>
      {body}
    </button>
  ) : (
    <div className={className} style={style}>
      {body}
    </div>
  );
}
