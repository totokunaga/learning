import { useEffect, useState } from "react";

const QUERY = "(max-width: 560px)";

/**
 * True on phone-width screens. A ThreeView keeps its whole scene in view at any width, so a wide screen needs a
 * taller canvas to show the scene at a useful size, and a narrow one needs a shorter canvas to avoid empty space.
 */
export function useNarrow() {
  const [narrow, setNarrow] = useState(() => matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = matchMedia(QUERY);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}
