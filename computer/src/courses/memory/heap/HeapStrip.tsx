import { AnimatePresence, motion } from "motion/react";
import { useT } from "../../../i18n";
import type { Block, Heap } from "./allocator";

/** Toy address where the heap starts, so pointers look like real addresses. */
export const HEAP_BASE = 0x1000;
export const addr = (offset: number) => `0x${(HEAP_BASE + offset).toString(16)}`;

export const STRIP_X = 10;
export const STRIP_W = 380;

export type BlockLook = "used" | "leaked" | "marked" | "lit";

/** A heap drawn as one row of blocks, low addresses on the left, with an address ruler below. */
export function HeapStrip({
  heap,
  y,
  h = 56,
  look,
  tag,
  onBlock,
  blockLabel,
}: {
  heap: Heap;
  y: number;
  h?: number;
  look?: (b: Block) => BlockLook;
  tag?: (b: Block) => string | null;
  onBlock?: (b: Block) => void;
  blockLabel?: (b: Block) => string;
}) {
  const t = useT();
  const px = STRIP_W / heap.size;
  const xOf = (offset: number) => STRIP_X + offset * px;
  const ticks = Array.from({ length: heap.size / 8 + 1 }, (_, i) => i * 8);

  return (
    <g>
      {ticks.map((o) => (
        <g key={o}>
          <line x1={xOf(o)} x2={xOf(o)} y1={y + h + 2} y2={y + h + (o % 16 === 0 ? 10 : 6)} style={{ stroke: "var(--muted)" }} />
          {o % 16 === 0 && (
            <text x={xOf(o)} y={y + h + 23} textAnchor={o === 0 ? "start" : o === heap.size ? "end" : "middle"} fontSize={11} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
              {addr(o)}
            </text>
          )}
        </g>
      ))}

      {heap.blocks
        .filter((b) => !b.used)
        .map((b) => (
          <motion.rect
            key={`free-${b.start}`}
            initial={false}
            animate={{ x: xOf(b.start) + 2, width: b.size * px - 4 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            y={y + 2}
            height={h - 4}
            rx={7}
            strokeDasharray="5 4"
            style={{ fill: "var(--bg)", stroke: "var(--line)" }}
          />
        ))}
      {heap.blocks
        .filter((b) => !b.used)
        .map((b) => (
          <text key={`free-t-${b.start}`} x={xOf(b.start + b.size / 2)} y={y + h / 2 + 4} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
            {b.size >= 16 ? t({ en: `free ${b.size} B`, ja: `空き ${b.size}B`, fr: `libre ${b.size} B` }) : t({ en: "free", ja: "空き", fr: "libre" })}
          </text>
        ))}

      <AnimatePresence>
        {heap.blocks
          .filter((b) => b.used)
          .map((b) => {
            const kind = look?.(b) ?? "used";
            const color = kind === "leaked" ? "var(--bad)" : kind === "marked" ? "var(--good)" : "var(--warn)";
            const label = tag?.(b);
            return (
              <motion.g
                key={`used-${b.start}`}
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                style={{ transformBox: "fill-box", transformOrigin: "center", cursor: onBlock ? "pointer" : undefined }}
                onClick={onBlock ? () => onBlock(b) : undefined}
              >
                <rect
                  x={xOf(b.start) + 2}
                  y={y + 2}
                  width={b.size * px - 4}
                  height={h - 4}
                  rx={7}
                  strokeWidth={kind === "lit" || kind === "marked" ? 3 : 1.5}
                  style={{
                    fill: `color-mix(in srgb, ${color} ${kind === "leaked" ? 30 : 22}%, var(--panel))`,
                    stroke: kind === "lit" ? "var(--text)" : color,
                    transition: "fill .3s, stroke .3s",
                  }}
                />
                {blockLabel && (
                  <text x={xOf(b.start + b.size / 2)} y={y + h / 2 - 2} textAnchor="middle" fontSize={16} fontWeight={800} style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}>
                    {blockLabel(b)}
                  </text>
                )}
                <text
                  x={xOf(b.start + b.size / 2)}
                  y={blockLabel ? y + h / 2 + 15 : y + h / 2 + 4}
                  textAnchor="middle"
                  fontSize={11}
                  style={{ fill: label ? color : "var(--muted)", fontWeight: label ? 700 : 400 }}
                >
                  {label ?? `${b.size} B`}
                </text>
              </motion.g>
            );
          })}
      </AnimatePresence>
    </g>
  );
}
