import { useLayoutEffect, useRef, useState } from "react";

export type Layout = "wide" | "tall";

/** Below this width a scene switches to its tall layout. */
const TALL_BELOW = 560;

/** Tracks the width of the element `ref` points at. Starts at `guess` until the first measure. */
export function useBoxWidth(guess = 720) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(guess);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

/**
 * Measures the box a 3D view sits in and picks its layout and height.
 * The height follows the width at a fixed ratio per layout, so one `fit` frames the scene at every width.
 */
export function useSceneBox(ratio: Readonly<Record<Layout, number>>) {
  const { ref, width } = useBoxWidth();
  const layout: Layout = width < TALL_BELOW ? "tall" : "wide";
  return { ref, layout, height: Math.round(width / ratio[layout]) };
}
