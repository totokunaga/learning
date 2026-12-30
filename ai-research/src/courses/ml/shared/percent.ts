import { percent } from "../../../components/viz";
import type { Bi } from "../../../i18n";

/** A model is never fully certain, so 0.9997 reads "more than 99%" and not "100%". */
export const hedgedPercent = (p: number): Bi => {
  if (p > 0.99 && p < 1) return { en: "more than 99%", ja: "99%超" };
  if (p < 0.01 && p > 0) return { en: "less than 1%", ja: "1%未満" };
  const text = percent(p);
  return { en: text, ja: text };
};
