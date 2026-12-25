/** Two printed accounts of the royal treasury, in millions of livres. */
export type AccountId = "necker1781" | "brienne1788";
export const ACCOUNTS: readonly AccountId[] = ["necker1781", "brienne1788"];

export type Account = {
  receipts: number;
  /** Salaries, pensions, the army and navy, and the interest on the debt: the spending that came back every year. */
  ordinary: number;
  /** One-off spending and repayments of loans, or null where the account left them out. */
  extraordinary: number | null;
  /** New loans and other one-off receipts the account says paid for the gap. */
  covered: number | null;
};

/**
 * Necker, Compte rendu au roi, January 1781: ordinary receipts 264,154,000 against ordinary spending
 * 253,954,000 livres. The war accounts are left out.
 * Brienne, Compte rendu au roi, March 1788: ordinary receipts 231,994,829, ordinary spending
 * 286,834,369, repayments and extraordinary spending 105,897,952, met by 168,130,500 of loans and
 * extraordinary receipts. Both count money reaching the treasury, not the gross budget.
 */
export const ACCOUNT: Readonly<Record<AccountId, Account>> = {
  necker1781: { receipts: 264.154, ordinary: 253.954, extraordinary: null, covered: null },
  brienne1788: { receipts: 231.994829, ordinary: 286.834369, extraordinary: 105.897952, covered: 168.1305 },
};

/** Receipts minus spending. Positive is a surplus. With `all`, extraordinary spending counts too. */
export function balance(a: Account, all: boolean): number {
  return a.receipts - a.ordinary - (all ? a.extraordinary ?? 0 : 0);
}

/** The tallest bar the chart has to fit, so both accounts share one scale. */
export function scaleTop(accounts: readonly Account[]): number {
  return Math.max(...accounts.flatMap((a) => [a.receipts + (a.covered ?? 0), a.ordinary + (a.extraordinary ?? 0)]));
}
