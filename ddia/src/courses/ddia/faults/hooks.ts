import { useEffect, useRef, useState, type RefObject } from "react";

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

const NARROW = "(max-width: 560px)";

/** True on a phone-sized screen, where a wide 3D scene fits in less height. */
export function useNarrow() {
  const [narrow, setNarrow] = useState(() => matchMedia(NARROW).matches);
  useEffect(() => {
    const mq = matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}
