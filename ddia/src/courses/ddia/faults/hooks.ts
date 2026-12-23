import { useEffect, useRef, type RefObject } from "react";

/** Calls `onView` once, the first time the element scrolls into view. */
export function useOnFirstView(ref: RefObject<HTMLElement | null>, onView: () => void) {
  const cb = useRef(onView);
  cb.current = onView;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      cb.current();
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

