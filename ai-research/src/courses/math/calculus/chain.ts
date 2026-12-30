/** A model with one parameter: minutes = w × distance. The loss is the squared miss. */
export const DISTANCE = 2;
export const TRUTH = 24;

export const predict = (w: number) => DISTANCE * w;
export const lossOf = (p: number) => (p - TRUTH) ** 2;

export type Link = { from: number; to: number };
export type Chain = {
  /** Where the nudge moves each value. */
  w: Link;
  p: Link;
  loss: Link;
  /** The derivative of each link at the starting point, and their product. */
  dp: number;
  dLoss: number;
  product: number;
  /** The change in the loss divided by the change in w, for this nudge. */
  measured: number;
};

export function nudge(w: number, by: number): Chain {
  const [p0, p1] = [predict(w), predict(w + by)];
  const [l0, l1] = [lossOf(p0), lossOf(p1)];
  const [dp, dLoss] = [DISTANCE, 2 * (p0 - TRUTH)];
  return {
    w: { from: w, to: w + by },
    p: { from: p0, to: p1 },
    loss: { from: l0, to: l1 },
    dp,
    dLoss,
    product: dp * dLoss,
    measured: (l1 - l0) / by,
  };
}
