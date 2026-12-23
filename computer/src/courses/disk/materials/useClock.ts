import { useState } from "react";
import { useAnimationFrame } from "motion/react";

/** Seconds since the page loaded, updated every frame while `running`. */
export function useClock(running: boolean): number {
  const [seconds, setSeconds] = useState(0);
  useAnimationFrame((time) => {
    if (running) setSeconds(time / 1000);
  });
  return seconds;
}
