/**
 * One partition, one producer and one consumer, second by second. The consumer stops during a restart, then catches up if it can.
 */

/** The consumer is down from 10 s to 40 s, for example while a new version is deployed. */
export const OUTAGE = { from: 10, to: 40 } as const;
export const DURATION = 150;
/** The broker deletes messages older than this many seconds. Real brokers keep days of messages. Kafka's default is 7 days. */
export const RETAIN_S = 60;

export type LagInput = {
  /** Messages the producer appends per second. */
  readonly produce: number;
  /** Messages the consumer can process per second while it runs. */
  readonly consume: number;
};

export type Frame = {
  readonly t: number;
  /** Log-end offset. */
  readonly end: number;
  /** The consumer's committed offset. It commits every second. */
  readonly committed: number;
  /** end minus committed, the LAG column of kafka-consumer-groups.sh. */
  readonly lag: number;
  /** Messages deleted so far before the consumer read them. */
  readonly lost: number;
};

export function simulate({ produce, consume }: LagInput): Frame[] {
  const frames: Frame[] = [{ t: 0, end: 0, committed: 0, lag: 0, lost: 0 }];
  let end = 0;
  let pos = 0;
  let lost = 0;
  for (let t = 1; t <= DURATION; t++) {
    end += produce;
    const running = t <= OUTAGE.from || t > OUTAGE.to;
    if (running) pos += Math.min(consume, end - pos);
    const oldest = Math.max(0, end - produce * RETAIN_S);
    if (pos < oldest) {
      lost += oldest - pos;
      pos = oldest;
    }
    frames.push({ t, end, committed: pos, lag: end - pos, lost });
  }
  return frames;
}

export type LagSummary = {
  readonly peak: number;
  /** Seconds after the restart until lag is back to 0, or null if it never gets there. */
  readonly catchUp: number | null;
  readonly lost: number;
};

export function summarize(frames: readonly Frame[]): LagSummary {
  const back = frames.find((f) => f.t > OUTAGE.to && f.lag === 0);
  return {
    peak: Math.max(...frames.map((f) => f.lag)),
    catchUp: back ? back.t - OUTAGE.to : null,
    lost: frames.at(-1)!.lost,
  };
}
