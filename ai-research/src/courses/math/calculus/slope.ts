/** The curve on the stage. Its derivative is 2x, which a student can check by hand. */
export const curve = (x: number) => x * x;
export const slopeAt = (x: number) => 2 * x;

/** The slope of the straight line through the curve at `a` and at `a + gap`. */
export const slopeBetween = (a: number, gap: number) => (curve(a + gap) - curve(a)) / gap;

/** The slider moves the exponent, so every notch shrinks the gap by about the same factor. Rounded, so the numbers on screen add up. */
export const gapOf = (exponent: number) => Number((10 ** exponent).toPrecision(2));
export const WIDEST = 0.3;
export const NARROWEST = -3;
