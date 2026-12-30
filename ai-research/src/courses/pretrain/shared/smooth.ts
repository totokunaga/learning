/** The average of each value and the `k - 1` before it, so a noisy loss curve is easier to read. */
export function smooth(values: readonly number[], k: number): number[] {
  let sum = 0;
  return values.map((v, i) => {
    sum += v - (i >= k ? values[i - k]! : 0);
    return sum / Math.min(i + 1, k);
  });
}
