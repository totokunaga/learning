import type { Point } from "../../../components/viz";
import { mean } from "../../../lib/math";

/** Sepal length and petal length in cm of the 50 Iris versicolor flowers in Fisher's table. */
const FLOWERS: readonly Point[] = [[7,4.7],[6.4,4.5],[6.9,4.9],[5.5,4],[6.5,4.6],[5.7,4.5],[6.3,4.7],[4.9,3.3],[6.6,4.6],[5.2,3.9],[5,3.5],[5.9,4.2],[6,4],[6.1,4.7],[5.6,3.6],[6.7,4.4],[5.6,4.5],[5.8,4.1],[6.2,4.5],[5.6,3.9],[5.9,4.8],[6.1,4],[6.3,4.9],[6.1,4.7],[6.4,4.3],[6.6,4.4],[6.8,4.8],[6.7,5],[6,4.5],[5.7,3.5],[5.5,3.8],[5.5,3.7],[5.8,3.9],[6,5.1],[5.4,4.5],[6,4.5],[6.7,4.7],[6.3,4.4],[5.6,4.1],[5.5,4],[5.5,4.4],[6.1,4.6],[5.8,4],[5,3.3],[5.6,4.2],[5.7,4.2],[5.7,4.2],[6.2,4.3],[5.1,3],[5.7,4.1]];

export const MEAN: Point = [mean(FLOWERS.map((p) => p[0])), mean(FLOWERS.map((p) => p[1]))];
/** Each flower as its difference from the average flower. */
export const CENTERED: readonly Point[] = FLOWERS.map(([x, y]) => [x - MEAN[0], y - MEAN[1]]);

const along = (deg: number): Point => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
/** Where a point's shadow falls on an axis at this angle, measured from the middle. */
export const shadow = ([x, y]: Point, deg: number) => x * along(deg)[0] + y * along(deg)[1];
export const onAxis = (length: number, deg: number): Point => [length * along(deg)[0], length * along(deg)[1]];

/** The variance of the shadows on an axis at this angle, in square centimeters. */
export const spread = (points: readonly Point[], deg: number) => mean(points.map((p) => shadow(p, deg) ** 2));
/** The share of all the variance that the shadows keep. */
export const kept = (points: readonly Point[], deg: number) => spread(points, deg) / (spread(points, 0) + spread(points, 90));

/** The first principal direction of centered points: the leading eigenvector of their 2 × 2 covariance matrix, as an angle from 0 to 180. */
export function principalAngle(points: readonly Point[]): number {
  const [xx, yy, xy] = [spread(points, 0), spread(points, 90), mean(points.map(([x, y]) => x * y))];
  const deg = (Math.atan2(2 * xy, xx - yy) * 90) / Math.PI;
  return (deg + 180) % 180;
}
