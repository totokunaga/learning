import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useT, type Bi } from "../../i18n";

export type Box = {
  w: number;
  h: number;
  /** True under 480px. Use fewer columns or shorter labels. */
  narrow: boolean;
};

/**
 * An SVG whose units are real pixels: it measures its own width, so a 12px label is 12px on a phone too.
 * Lay out from `w` and `h`, never from fixed coordinates.
 */
export function Canvas({
  height,
  label,
  children,
  maxWidth = 900,
}: {
  height: number | ((w: number) => number);
  /** Read aloud. Say what the drawing shows. */
  label: Bi;
  children: (box: Box) => ReactNode;
  maxWidth?: number;
}) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = host.current!;
    const read = () => setW(Math.floor(el.clientWidth));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const h = typeof height === "number" ? height : height(w);
  return (
    <div ref={host} className="viz-canvas" style={{ maxWidth }}>
      {/* Before the CSS arrives the box can be a few pixels wide, and a drawing would get negative sizes. */}
      {w >= 120 && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="group" aria-label={t(label)}>
          {children({ w, h, narrow: w < 480 })}
        </svg>
      )}
    </div>
  );
}
