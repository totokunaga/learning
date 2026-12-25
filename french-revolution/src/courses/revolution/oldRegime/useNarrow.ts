import { useEffect, useRef, useState } from "react";

/** True while the element is narrower than `px`, so a drawing can switch to a layout that keeps its text readable. */
export function useNarrow(px: number) {
  const [narrow, setNarrow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setNarrow((e?.contentRect.width ?? px) < px));
    ro.observe(el);
    return () => ro.disconnect();
  }, [px]);
  return [ref, narrow] as const;
}
