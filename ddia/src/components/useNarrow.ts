import { useEffect, useState } from "react";

const QUERY = "(max-width: 560px)";

/** True on a phone-width screen, so a stage can give its 3D scene a different height or layout. */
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
