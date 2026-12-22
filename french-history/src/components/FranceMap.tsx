import type { ReactNode } from "react";
import { CORSICA, MAINLAND, MAP_HEIGHT, MAP_WIDTH, pathOf } from "./geo";
import { useT, type Bi } from "../i18n";

/**
 * An SVG of France's present-day outline. Children draw in the same coordinates through `project` from `./geo`.
 * Set `outline={false}` for a period with no France-shaped border, and say in the caption that today's coastline is shown.
 */
export function FranceMap({ label, children, outline = true }: { label: Bi; children?: ReactNode; outline?: boolean }) {
  const t = useT();
  return (
    <svg className="france-map" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label={t(label)}>
      <path className={outline ? "france-land" : "france-land faint"} d={pathOf(MAINLAND)} />
      <path className={outline ? "france-land" : "france-land faint"} d={pathOf(CORSICA)} />
      {children}
    </svg>
  );
}
