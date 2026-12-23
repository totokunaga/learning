import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const watch = (changed: () => void) => {
  const query = matchMedia(QUERY);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * Whether the student asked for reduced motion. Unlike motion's `useReducedMotion`, it follows the setting when it
 * changes while the page is open, as Scene3D does, so a ticker stops at the same moment the scene holds still.
 */
export const useReducedMotionLive = () => useSyncExternalStore(watch, () => matchMedia(QUERY).matches);
