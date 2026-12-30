import type { ReactNode } from "react";
import { motion } from "motion/react";
import { SHAPES } from "../../../components/scene/shapes";
import { STATIONS, type Station } from "./stations";

/** The thing that moves along the belt. `id` keeps two belts on one page from sharing it. */
export function Token({ id, kind }: { id: string; kind: "box" | "bug" }) {
  return (
    <motion.span layoutId={id} className={`line-token ${kind}`} transition={{ type: "spring", stiffness: 260, damping: 30 }} aria-hidden>
      <svg viewBox="0 0 24 24">
        <path d={SHAPES[kind]} fill="currentColor" fillRule="evenodd" />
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
