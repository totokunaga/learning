/**
 * A $100 transfer from account 2 to account 1, as in figure 7-6, written to a log one entry at a time. A crash
 * can cut the log anywhere. On restart the database keeps the writes of transactions whose commit reached the
 * log and drops the rest.
 */

export type Account = "account1" | "account2";
export type Mode = "separate" | "transaction";

export type Entry = { kind: "write"; tx: number; account: Account; value: number } | { kind: "commit"; tx: number };

export const START: Readonly<Record<Account, number>> = { account1: 500, account2: 500 };

export const PLANS: Readonly<Record<Mode, readonly Entry[]>> = {
  // Each write is a transaction of its own, the way a database runs statements outside BEGIN and COMMIT.
  separate: [
    { kind: "write", tx: 1, account: "account2", value: 400 },
    { kind: "commit", tx: 1 },
    { kind: "write", tx: 2, account: "account1", value: 600 },
    { kind: "commit", tx: 2 },
  ],
  transaction: [
    { kind: "write", tx: 1, account: "account2", value: 400 },
    { kind: "write", tx: 1, account: "account1", value: 600 },
    { kind: "commit", tx: 1 },
  ],
};

const apply = (entries: readonly Entry[]) => {
  const out = { ...START };
  for (const e of entries) if (e.kind === "write") out[e.account] = e.value;
  return out;
};

/** The balances in memory once the first `n` entries have run. */
export const memory = (plan: readonly Entry[], n: number) => apply(plan.slice(0, n));

/** The balances after a crash that left the first `n` entries in the log, and which of them survived. */
export function recover(plan: readonly Entry[], n: number) {
  const log = plan.slice(0, n);
  const committed = new Set(log.flatMap((e) => (e.kind === "commit" ? [e.tx] : [])));
  const kept = log.map((e) => committed.has(e.tx));
  return { balances: apply(log.filter((_, i) => kept[i])), kept };
}

export const total = (b: Readonly<Record<Account, number>>) => b.account1 + b.account2;
