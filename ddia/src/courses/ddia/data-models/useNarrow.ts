import { useEffect, useState } from "react";

const QUERY = "(max-width: 560px)";

/** True on phone-width screens, where the Shapes scene lays itself out in columns and needs a taller canvas. */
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
