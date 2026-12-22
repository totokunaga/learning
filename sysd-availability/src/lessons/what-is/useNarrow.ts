import { useEffect, useState } from "react";

const QUERY = "(max-width: 600px)";

/** True on phone-sized screens, where SVGs switch to a layout with fewer, larger cells. */
export function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}
