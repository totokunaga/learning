/** What one order may spend. `chance` is the chance that one attempt passes, from 0 to 1. `stuck` is the share of orders that no attempt can pass. */
export type Budget = { chance: number; cost: number; cap: number; stuck: number };

export const MAX_CAP = 10;

/** The chance that `n` independent tries all go the same way, when each does with chance `p`. */
export const allOf = (p: number, n: number) => p ** n;

/** The share of orders finished after `attempts` tries, if every attempt is independent of the ones before it. */
export const finishedBy = ({ chance, stuck }: Budget, attempts: number) => (1 - stuck) * (1 - allOf(1 - chance, attempts));

/** How much attempt number `n` adds to the share of finished orders. */
export const gainOf = (b: Budget, n: number) => finishedBy(b, n) - finishedBy(b, n - 1);

export type Outcome = { finished: number; costPerOrder: number; costPerFinished: number };

export function outcome(b: Budget): Outcome {
  const finished = finishedBy(b, b.cap);
  const healthyAttempts = (1 - allOf(1 - b.chance, b.cap)) / b.chance;
  const costPerOrder = b.cost * ((1 - b.stuck) * healthyAttempts + b.stuck * b.cap);
  return { finished, costPerOrder, costPerFinished: costPerOrder / finished };
}
