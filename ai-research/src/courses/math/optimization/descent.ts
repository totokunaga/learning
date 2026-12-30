export type CurveId = "bowl" | "valleys";
type Curve = { loss: (x: number) => number; slope: (x: number) => number; /** The lowest places, best first. */ minima: readonly number[] };

/** `bowl` has slope x, so the step is easy to check by hand. `valleys` has a deep valley on the left and a shallow one on the right. */
export const CURVES: Readonly<Record<CurveId, Curve>> = {
  bowl: { loss: (x) => x ** 2 / 2, slope: (x) => x, minima: [0] },
  valleys: {
    loss: (x) => (x ** 2 - 4) ** 2 / 10 + x / 4 + 0.6,
    slope: (x) => (4 * x * (x ** 2 - 4)) / 10 + 1 / 4,
    minima: [-2.07397, 1.91675],
  },
};
/** The top of the hill between the two valleys. */
export const HILLTOP = 0.15722;
export const REACH = 3.8;
export const STEPS = 30;

type Step = { x: number; loss: number; slope: number };
export type Ending = "best" | "local" | "diverged" | "bouncing" | "slow";
type Descent = { path: readonly Step[]; ending: Ending };

/** Gradient descent on one parameter: x ← x - rate × slope. Stops early when it leaves the drawing for good. */
export function descend(id: CurveId, start: number, rate: number): Descent {
  const c = CURVES[id];
  const at = (x: number): Step => ({ x, loss: c.loss(x), slope: c.slope(x) });
  const path = [at(start)];
  while (path.length <= STEPS && Math.abs(path.at(-1)!.x) < 40) {
    const { x, slope } = path.at(-1)!;
    path.push(at(x - rate * slope));
  }
  const end = path.at(-1)!;
  /** The longest of the last few hops says whether it has settled, and hops that keep changing direction say it is bouncing. */
  const tail = path.slice(-6);
  const hops = tail.slice(1).map((s, i) => s.x - tail[i]!.x);
  const hop = Math.max(...hops.map(Math.abs));
  const turns = hops.slice(1).filter((h, i) => Math.sign(h) !== Math.sign(hops[i]!)).length;
  const near = (m: number) => hop < 0.08 && Math.abs(end.x - m) < 0.08;
  const ending: Ending =
    Math.abs(end.x) > REACH && Math.abs(end.x) > Math.abs(start)
      ? "diverged"
      : near(c.minima[0]!)
        ? "best"
        : c.minima.slice(1).some(near)
          ? "local"
          : hop > 0.3 || turns >= 3
            ? "bouncing"
            : "slow";
  return { path, ending };
}
