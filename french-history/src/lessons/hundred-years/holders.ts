import type { Bi } from "../../i18n";
import { inside } from "../medieval-map/geometry";
import { LANDS } from "../medieval-map/coast";
import type { Holder } from "./war";

export const HOLDER: Record<Holder, { color: string; name: Bi }> = {
  france: { color: "#3f67c9", name: { en: "King of France", ja: "フランス王" } },
  england: { color: "#c8463f", name: { en: "King of England", ja: "イングランド王" } },
  burgundy: { color: "#9a5cc6", name: { en: "Duke of Burgundy", ja: "ブルゴーニュ公" } },
  brittany: { color: "#8b95a8", name: { en: "Duke of Brittany", ja: "ブルターニュ公" } },
};

/** Great Britain, found as the land ring that holds London, so the map can tint England. */
export const BRITAIN = LANDS.find((ring) => inside([-0.13, 51.5], ring))!;
