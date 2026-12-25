import { useEffect, useState } from "react";
import type { France1790 } from "./france1790";

let loaded: France1790 | null = null;

/** The provinces and 1790 departments, loaded on first use so that only the lessons that draw them download them. */
export function useFrance1790(): France1790 | null {
  const [data, setData] = useState(loaded);
  useEffect(() => {
    if (loaded) return;
    let live = true;
    import("./generated/france1790.json").then((m) => {
      loaded = m.default as unknown as France1790;
      if (live) setData(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  return data;
}
