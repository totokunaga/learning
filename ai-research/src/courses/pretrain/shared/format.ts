import { plain, powerOfTen } from "../../../components/viz";

/** A number such as 6.3 × 10⁸, or 10⁹ when the leading part is 1. */
export function sci(v: number): string {
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  return m.toFixed(1) === "1.0" ? powerOfTen(10 ** e) : m.toFixed(1) === "10.0" ? powerOfTen(10 ** (e + 1)) : `${m.toFixed(1)} × ${powerOfTen(10 ** e)}`;
}

/** A count in millions, billions, or trillions, with three digits: 405B, 15.6T, or 820M. */
export const short = (v: number) => (v >= 1e12 ? `${(v / 1e12).toPrecision(3)}T` : v >= 1e9 ? `${(v / 1e9).toPrecision(3)}B` : `${(v / 1e6).toPrecision(3)}M`);

/** Tokens per parameter: 1,875, 20, 1.7, or 0.0032, so a share far below 1 never reads as 0.0. */
export const perParameter = (v: number) => (v >= 10 ? plain(Math.round(v)) : v >= 0.1 ? v.toFixed(1) : v >= 1e-4 ? v.toPrecision(2) : sci(v));
