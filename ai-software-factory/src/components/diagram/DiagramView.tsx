import { useId, useLayoutEffect, useRef, useState } from "react";
import { useLang, useT } from "../../i18n";
import { layout, WIDE_WIDTH, type Text } from "./layout";
import type { Diagram } from "./types";

function Label({ t }: { t: Text }) {
  return (
    <text x={t.x} y={t.y} fontSize={t.size} textAnchor="middle" className={t.muted ? "idg-muted" : undefined} data-max={t.maxW}>
      {t.lines.map((l, i) => (
        <tspan key={i} x={t.x} dy={i ? t.lineHeight : 0}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

/** Lays the diagram out left to right when the panel fits it, and top to bottom when it does not. */
export function DiagramView({ diagram }: { diagram: Diagram }) {
  const lang = useLang();
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const [narrow, setNarrow] = useState(false);
  const arrow = useId();

  useLayoutEffect(() => {
    const el = ref.current!;
    const fit = () => setNarrow(el.clientWidth < WIDE_WIDTH);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = layout(diagram, lang, narrow);
  const pad = 4;
  return (
    <figure className="idg" ref={ref}>
      <svg
        width={d.width + 2 * pad}
        height={d.height + 2 * pad}
        viewBox={`${-pad} ${-pad} ${d.width + 2 * pad} ${d.height + 2 * pad}`}
        role="img"
        aria-label={t(diagram.caption)}
      >
        <defs>
          <marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="idg-head" />
          </marker>
        </defs>
        {d.lines.map((l, i) => (
          <g key={i} className={l.arrow === "none" && !l.lost ? "idg-life" : "idg-edge"}>
            <line
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              strokeDasharray={l.dashed ? "5 4" : undefined}
              markerEnd={l.arrow !== "none" ? `url(#${arrow})` : undefined}
              markerStart={l.arrow === "both" ? `url(#${arrow})` : undefined}
            />
            {l.lost && <path className="idg-lost" d={`M${l.x2 - 5},${l.y2 - 5} l10,10 M${l.x2 + 5},${l.y2 - 5} l-10,10`} />}
          </g>
        ))}
        {[...d.boxes, ...d.labels].map((b, i) => (
          <g key={i} className={`idg-box idg-${b.kind}`}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.kind === "label" ? 4 : 8} />
            {b.texts.map((tx, j) => (
              <Label key={j} t={tx} />
            ))}
          </g>
        ))}
      </svg>
      <figcaption>{t(diagram.caption)}</figcaption>
    </figure>
  );
}
