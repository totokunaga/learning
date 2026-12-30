import type { ReactNode } from "react";
import { motion } from "motion/react";
import { STATIONS, type Station } from "./stations";

const BOX = "M12 2.2 21 6.6v10.8l-9 4.4-9-4.4V6.6zM5.6 7.7 12 10.8l6.4-3.1L12 4.6zM5 9.6v6.6l6 2.9v-6.6zM19 9.6l-6 2.9v6.6l6-2.9z";
const BUG = "M8.2 6.2a3.8 3.8 0 0 1 7.6 0zM6.8 8h10.4c.5 1.1.8 2.4.8 3.8 0 4.6-2.6 8.2-6 8.2s-6-3.6-6-8.2c0-1.4.3-2.7.8-3.8zM11.3 9.5h1.4V18h-1.4zM2 9l3.4 1.6-.6 1.4L1.5 10.4zM22 9l-3.4 1.6.6 1.4 3.3-1.6zM1.6 14.6h3.6v1.5H1.6zM22.4 14.6h-3.6v1.5h3.6zM3.6 21.4l2.6-2.9 1.1 1-2.6 2.9zM20.4 21.4l-2.6-2.9-1.1 1 2.6 2.9z";

/** The thing that moves along the belt. `id` keeps two belts on one page from sharing it. */
export function Token({ id, kind }: { id: string; kind: "box" | "bug" }) {
  return (
    <motion.span layoutId={id} className={`line-token ${kind}`} transition={{ type: "spring", stiffness: 260, damping: 30 }} aria-hidden>
      <svg viewBox="0 0 24 24">
        <path d={kind === "box" ? BOX : BUG} fill="currentColor" fillRule="evenodd" />
      </svg>
    </motion.span>
  );
}

/** Seven stations on one belt. It runs left to right on a wide screen and top to bottom on a narrow one. */
export function Belt({ machine, slot }: { machine: (s: Station, i: number) => ReactNode; slot: (s: Station, i: number) => ReactNode }) {
  return (
    <ol className="line-belt">
      {STATIONS.map((s, i) => (
        <li key={s.id}>
          {machine(s, i)}
          <span className="line-slot">{slot(s, i)}</span>
        </li>
      ))}
    </ol>
  );
}
