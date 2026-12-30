import type { Lang } from "../../../i18n";
import { plainBook } from "../../nlp/shared/corpus";
import { SPECS, trainQuality, type QualityModel } from "./crawl";
import { RAW_WEB } from "./pages";

const made = new Map<Lang, QualityModel>();
/**
 * The quality model for one language. Good text is a book whose copyright has ended, "Alice's Adventures in
 * Wonderland" or 杜子春. Bad text is a handful of raw web lines.
 */
export function qualityFor(lang: Lang): QualityModel {
  let m = made.get(lang);
  if (!m) made.set(lang, (m = trainQuality(plainBook[lang].split("\n").filter(Boolean), RAW_WEB[lang], SPECS[lang].gram)));
  return m;
}
