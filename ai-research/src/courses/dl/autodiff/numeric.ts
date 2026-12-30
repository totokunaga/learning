export type Digits = "float64" | "float32";
const round: Readonly<Record<Digits, (v: number) => number>> = { float64: (v) => v, float32: Math.fround };

/** Where the page measures the slope of `sin`. The true slope there is `cos(1)`. */
export const X = 1;
export const TRUTH = Math.cos(X);

/** `(f(x + h) - f(x)) / h`, with every result rounded to the number type, as a processor does. */
export function difference(h: number, digits: Digits): number {
  const r = round[digits];
  const step = r(h);
  return r(r(r(Math.sin(r(r(X) + step))) - r(Math.sin(r(X)))) / step);
}
export const error = (h: number, digits: Digits) => Math.abs(difference(h, digits) - TRUTH);

/** What spoils the estimate at this step size. */
export type Trouble = "curve" | "rounding" | "best";
export function trouble(h: number, digits: Digits): Trouble {
  const best = digits === "float64" ? 1e-8 : 3e-4;
  return h > best * 30 ? "curve" : h < best / 30 ? "rounding" : "best";
}

/** How many digits after the point match the true slope, for coloring the digits. */
export function matching(guess: number, truth: number): number {
  const [a, b] = [guess.toFixed(12), truth.toFixed(12)];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}
