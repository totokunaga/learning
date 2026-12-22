import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { T, useT } from "../../i18n";
import { SSD, SSD_PARTS, type SsdPart } from "./parts";
import { PartButtons, PartCard, partProps } from "./PartCard";

const BOARD = { x: 40, y: 40, w: 560, h: 154 } as const;
const FINGERS = Array.from({ length: 22 }, (_, i) => BOARD.y + 8 + i * 6.4).filter((_, i) => i < 15 || i > 16);
const NAND = [300, 446] as const;
const CELLS = Array.from({ length: 24 }, (_, i) => ({ x: 14 + (i % 6) * 18, y: 18 + Math.floor(i / 6) * 22 }));
const PASSIVES = [
  [190, 56],
  [204, 56],
  [252, 160],
  [266, 160],
  [252, 172],
  [130, 170],
  [144, 170],
  [580, 60],
  [580, 74],
] as const;
/** The path a request takes: in through the connector, through the controller, out to a flash package. */
const ROUTE = "M62 117 H100 M170 117 H200 M232 117 H300";

export function SsdView() {
  const t = useT();
  const reduce = useReducedMotion();
  const [part, setPart] = useState<SsdPart>("nand");
  const props = (id: SsdPart) => partProps(id, t(SSD[id].name), part, setPart);
  const flowing = !reduce && (part === "controller" || part === "connector" || part === "dram");

  return (
    <>
      <PartButtons ids={SSD_PARTS} table={SSD} selected={part} onSelect={setPart} />
      <svg viewBox="0 30 640 176" width="100%" className="mat-svg" role="group" aria-label={t({ en: "An M.2 SSD board seen from above", ja: "上から見たM.2 SSDの基板" })}>
        <g {...props("board")}>
          <path
            d={`M${BOARD.x + 22} ${BOARD.y} H${BOARD.x + BOARD.w} V${BOARD.y + BOARD.h / 2 - 11} A11 11 0 0 0 ${BOARD.x + BOARD.w} ${BOARD.y + BOARD.h / 2 + 11} V${BOARD.y + BOARD.h} H${BOARD.x + 22} Z`}
            fill="#1d6b45"
            stroke="#2f9a63"
            strokeWidth={2}
          />
          {PASSIVES.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={9} height={6} rx={1} fill="#c9b27a" />
          ))}
          <path d={ROUTE} stroke="#e2b34d" strokeOpacity={0.45} strokeWidth={2} fill="none" />
          <path d="M232 100 V70 H446 V80 M232 134 V176 H446 V166" stroke="#e2b34d" strokeOpacity={0.3} strokeWidth={2} fill="none" />
        </g>

        <g {...props("connector")}>
          <rect x={BOARD.x} y={BOARD.y} width={24} height={BOARD.h} fill="#1d6b45" />
          {FINGERS.map((y) => (
            <rect key={y} x={BOARD.x + 2} y={y} width={18} height={4} rx={1} fill="#e8b84a" />
          ))}
          <rect x={BOARD.x - 1} y={BOARD.y + 8 + 15 * 6.4} width={14} height={11} fill="var(--panel)" />
        </g>

        <g {...props("controller")}>
          <rect x={100} y={82} width={70} height={70} rx={4} fill="#1f2433" stroke="#4b5568" />
          <text x={135} y={123} textAnchor="middle" fontSize={16} fill="#9aa6cf" className="mono">
            CTRL
          </text>
        </g>

        <g {...props("dram")}>
          <rect x={200} y={92} width={32} height={52} rx={3} fill="#1f2433" stroke="#4b5568" />
          <text x={216} y={118} textAnchor="middle" fontSize={11} fill="#9aa6cf" className="mono" transform="rotate(-90 216 118)" dominantBaseline="middle">
            DRAM
          </text>
        </g>

        <g {...props("nand")}>
          {NAND.map((x) => (
            <g key={x}>
              <rect x={x} y={60} width={124} height={114} rx={4} fill="#1f2433" stroke="#4b5568" />
              <text x={x + 62} y={166} textAnchor="middle" fontSize={16} fill="#9aa6cf" className="mono">
                NAND
              </text>
              {part === "nand" &&
                CELLS.map((c, i) => (
                  <motion.circle
                    key={i}
                    cx={x + c.x}
                    cy={60 + c.y}
                    r={3.2}
                    fill="var(--electron)"
                    initial={{ opacity: 0.25 }}
                    animate={reduce ? { opacity: (i * 7) % 3 ? 0.9 : 0.25 } : { opacity: [0.25, 0.95, 0.25] }}
                    transition={reduce ? undefined : { duration: 1.8, repeat: Infinity, delay: ((i * 37) % 24) / 12 }}
                  />
                ))}
            </g>
          ))}
        </g>

        {flowing &&
          [0, 0.33, 0.66].map((delay) => (
            <motion.circle
              key={delay}
              r={4}
              fill="var(--accent)"
              initial={{ cx: 62, cy: 117, opacity: 0 }}
              animate={{ cx: [62, 135, 216, 300], cy: 117, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, delay, ease: "linear" }}
            />
          ))}

      </svg>
      <p className="mat-note">
        <T en="Real size: 22 mm × 80 mm, about as long as a finger." ja="実物の大きさは 22 mm × 80 mm で、指1本ぶんくらいの長さです。" />
      </p>
      <PartCard info={SSD[part]} />
    </>
  );
}
