import { motion } from "motion/react";
import { useT, type Bi } from "../../../i18n";
import { MAP_ORDER, type Place, type SegmentId } from "./program";

/** A program's address space drawn top to bottom, high addresses first, in a box MAP_W wide and MAP_H tall. */
export const MAP_W = 240;
export const MAP_H = 432;

type Band = { y: number; h: number };
const BANDS: Record<SegmentId, Band> = {
  stack: { y: 26, h: 62 },
  heap: { y: 170, h: 54 },
  bss: { y: 224, h: 44 },
  data: { y: 268, h: 54 },
  text: { y: 322, h: 86 },
};
const GAP: Band = { y: 88, h: 82 };

/** The box a segment fills, in map coordinates. */
export const bandOf = (id: SegmentId): Band => BANDS[id];
const CHIP_X = 102;
const CHIP_H = 24;

export const SEGMENT_COLOR: Record<SegmentId, string> = {
  stack: "var(--accent-2)",
  heap: "var(--warn)",
  bss: "var(--electron)",
  data: "var(--good)",
  text: "var(--accent)",
};

export const SEGMENT_NAME: Record<SegmentId, Bi> = {
  stack: { en: "stack", ja: "スタック", fr: "pile" },
  heap: { en: "heap", ja: "ヒープ", fr: "tas" },
  bss: { en: "BSS", ja: "BSS", fr: "BSS" },
  data: { en: "data", ja: "データ", fr: "données" },
  text: { en: "text", ja: "テキスト", fr: "code" },
};

/** The vertical center of the row a place's chips sit on. The text segment has a code row and a constants row. */
function rowY(p: Place): number {
  const b = BANDS[p.segment];
  if (p.segment !== "text") return b.y + b.h / 2;
  return p.part === "constants" ? b.y + (b.h * 3) / 4 : b.y + b.h / 4;
}

export type Chip = { key: string; place: Place; label: string; lit?: boolean };
export type Box = { x: number; y: number; w: number; h: number };

const textWidth = (s: string) => [...s].reduce((w, ch) => w + (ch.charCodeAt(0) < 128 ? 7.3 : 12.5), 0);

/** Where each chip goes. Chips on the same row flow left to right in the order given. */
export function layoutChips(chips: readonly Chip[]): ReadonlyMap<string, Box> {
  const next = new Map<string, number>();
  const out = new Map<string, Box>();
  for (const c of chips) {
    const row = `${c.place.segment}/${c.place.part ?? ""}`;
    const x = next.get(row) ?? CHIP_X;
    const w = Math.round(textWidth(c.label) + 16);
    out.set(c.key, { x, y: rowY(c.place) - CHIP_H / 2, w, h: CHIP_H });
    next.set(row, x + w + 6);
  }
  return out;
}

export type SegmentLook = { ready: boolean; lit: boolean; note?: string };

export function MemoryMap({
  x = 0,
  y = 0,
  segments,
  chips,
  chipDelay = 0,
  segmentRef,
}: {
  x?: number;
  y?: number;
  segments: Record<SegmentId, SegmentLook>;
  chips: readonly Chip[];
  /** Seconds to wait before a new chip appears, so an arrow or a copy can land first. */
  chipDelay?: number;
  segmentRef?: (id: SegmentId, el: SVGRectElement | null) => void;
}) {
  const t = useT();
  const boxes = layoutChips(chips);
  return (
    <g transform={`translate(${x} ${y})`}>
      <text x={MAP_W / 2} y={14} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
        {t({ en: "▲ high addresses", ja: "▲ 大きいアドレス", fr: "▲ adresses hautes" })}
      </text>
      <text x={MAP_W / 2} y={MAP_H - 6} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
        {t({ en: "▼ low addresses", ja: "▼ 小さいアドレス", fr: "▼ adresses basses" })}
      </text>

      <rect x={1} y={GAP.y + 4} width={MAP_W - 2} height={GAP.h - 8} rx={8} strokeDasharray="4 5" style={{ fill: "none", stroke: "var(--line)" }} />
      <text x={MAP_W / 2} y={GAP.y + GAP.h / 2 + 4} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
        {t({ en: "unused", ja: "未使用", fr: "inutilisé" })}
      </text>
      {segments.stack.ready && (
        <text x={14} y={GAP.y + 20} fontSize={11} style={{ fill: SEGMENT_COLOR.stack }}>
          {t({ en: "↓ grows down", ja: "↓ 下へ伸びる", fr: "↓ grandit vers le bas" })}
        </text>
      )}
      {segments.heap.ready && (
        <text x={14} y={GAP.y + GAP.h - 10} fontSize={11} style={{ fill: SEGMENT_COLOR.heap }}>
          {t({ en: "↑ grows up", ja: "↑ 上へ伸びる", fr: "↑ grandit vers le haut" })}
        </text>
      )}

      {MAP_ORDER.map((id) => {
        const b = BANDS[id];
        const look = segments[id];
        const color = SEGMENT_COLOR[id];
        return (
          <g key={id} style={{ opacity: look.ready ? 1 : 0.4, transition: "opacity .4s" }}>
            <rect
              ref={(el) => segmentRef?.(id, el)}
              x={1}
              y={b.y + 2}
              width={MAP_W - 2}
              height={b.h - 4}
              rx={8}
              strokeWidth={look.lit ? 3 : 1.5}
              strokeDasharray={look.ready ? undefined : "5 4"}
              style={{
                fill: look.ready ? `color-mix(in srgb, ${color} ${look.lit ? 30 : 14}%, var(--panel))` : "var(--panel)",
                stroke: color,
                filter: look.lit ? `drop-shadow(0 0 8px ${color})` : "none",
                transition: "fill .3s, stroke-width .3s",
              }}
            />
            {id === "text" && (
              <>
                <line x1={8} x2={MAP_W - 8} y1={b.y + b.h / 2} y2={b.y + b.h / 2} strokeDasharray="3 4" style={{ stroke: color, opacity: 0.6 }} />
                <text x={12} y={b.y + (b.h * 3) / 4 + 4} fontSize={11} style={{ fill: color }}>
                  {t({ en: "constants", ja: "定数", fr: "constantes" })}
                </text>
              </>
            )}
            <text x={12} y={(id === "text" ? b.y + b.h / 4 : b.y + b.h / 2) + 5} fontSize={14} fontWeight={800} style={{ fill: color }}>
              {t(SEGMENT_NAME[id])}
              {id === "text" && look.ready ? " 🔒" : ""}
            </text>
            {look.note && (
              <text x={MAP_W - 12} y={b.y + b.h / 2 + 4} textAnchor="end" fontSize={11} style={{ fill: "var(--muted)" }}>
                {look.note}
              </text>
            )}
          </g>
        );
      })}

      {chips.map((c) => {
        const box = boxes.get(c.key)!;
        const color = SEGMENT_COLOR[c.place.segment];
        return (
          <motion.g
            key={c.key}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: chipDelay, type: "spring", stiffness: 400, damping: 22 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx={6}
              strokeWidth={c.lit ? 2.5 : 1}
              style={{ fill: "var(--bg)", stroke: c.lit ? "var(--text)" : color }}
            />
            <text x={box.x + box.w / 2} y={box.y + 16} textAnchor="middle" fontSize={12} style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}>
              {c.label}
            </text>
          </motion.g>
        );
      })}
    </g>
  );
}
