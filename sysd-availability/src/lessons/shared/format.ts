import type { Bi } from "../../i18n";
import { toDuration, type Availability, type DurationUnit } from "./availability";

const UNIT: Record<DurationUnit, Bi> = {
  s: { en: "seconds", ja: "秒" },
  min: { en: "minutes", ja: "分" },
  h: { en: "hours", ja: "時間" },
  d: { en: "days", ja: "日" },
};

function round(value: number): string {
  const digits = value >= 10 ? 0 : value >= 1 ? 1 : 2;
  const scale = 10 ** digits;
  return (Math.round(value * scale + 1e-9) / scale).toFixed(digits);
}

export function durationText(seconds: number): Bi {
  if (seconds > 0 && seconds < 0.01) return { en: "less than 0.01 seconds", ja: "0.01秒未満" };
  const { value, unit } = toDuration(seconds);
  const n = round(value);
  return { en: `${n} ${UNIT[unit].en}`, ja: `${n}${UNIT[unit].ja}` };
}

/** 0.99999 → "99.999%". Keeps enough digits to show every nine. */
export function percentText(a: Availability): string {
  const digits = Math.min(6, Math.max(0, Math.ceil(-Math.log10(1 - a) - 1e-9) - 2));
  return `${(a * 100).toFixed(a >= 1 ? 0 : digits)}%`;
}
