import { useSyncExternalStore } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";
const watch = (changed: () => void) => {
  const query = matchMedia(REDUCE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/** Whether the student asked for reduced motion. Unlike motion's `useReducedMotion`, it follows the setting when it changes while the page is open. */
export const useStill = () => useSyncExternalStore(watch, () => matchMedia(REDUCE).matches);
