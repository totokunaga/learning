/**
 * Alice and Bob refresh a sports page right after the final whistle (DDIA Figure 9-1).
 * Times are in milliseconds after the leader accepted the final score.
 */

export const REPLICAS = ["leader", "fresh", "lagging"] as const;
export type Replica = (typeof REPLICAS)[number];

/** When each replica has the final score. The lagging follower is 4 seconds behind. */
export const HAS_SCORE_AT: Readonly<Record<Replica, number>> = { leader: 0, fresh: 300, lagging: 4000 };

/** Round trip from the phones to each replica. The leader sits in a datacenter far away. Illustrative values. */
export const ROUND_TRIP_MS: Readonly<Record<Replica, number>> = { leader: 180, fresh: 20, lagging: 20 };

export const TIMELINE_MS = 5000;

export type Read = { readonly at: number; readonly from: Replica };
export type Answer = "final" | "playing";

/** Alice refreshes 1 second after the whistle and reaches the up-to-date follower. */
export const ALICE: Read = { at: 1000, from: "fresh" };

/** The replica answers when the request arrives, half a round trip after the phone sends it. */
export function answer(r: Read): Answer {
  return r.at + ROUND_TRIP_MS[r.from] / 2 >= HAS_SCORE_AT[r.from] ? "final" : "playing";
}

export type Verdict = {
  readonly alice: Answer;
  readonly bob: Answer;
  /** A read that starts after another read has seen the final score must see it too. */
  readonly linearizable: boolean;
  readonly bobWaitsMs: number;
};

export function verdict(bob: Read): Verdict {
  const alice = answer(ALICE);
  const b = answer(bob);
  const startsLater = bob.at > ALICE.at;
  return {
    alice,
    bob: b,
    linearizable: !(startsLater && alice === "final" && b === "playing"),
    bobWaitsMs: ROUND_TRIP_MS[bob.from],
  };
}
