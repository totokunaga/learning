import { powerOfTen } from "../../../components/viz";

/** A number such as 6.3 × 10⁸, or 10⁹ when the leading part is 1. */
export function sci(v: number): string {
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  return m.toFixed(1) === "1.0" ? powerOfTen(10 ** e) : m.toFixed(1) === "10.0" ? powerOfTen(10 ** (e + 1)) : `${m.toFixed(1)} × ${powerOfTen(10 ** e)}`;
}

/** A count in millions, billions, or trillions, with three digits: 405B, 15.6T, or 820M. */
export const short = (v: number) => (v >= 1e12 ? `${(v / 1e12).toPrecision(3)}T` : v >= 1e9 ? `${(v / 1e9).toPrecision(3)}B` : `${(v / 1e6).toPrecision(3)}M`);
