/** What a team needs, in the order it should get it. */
export const ITEMS = ["repetitive", "tests", "specs", "isolation", "review", "fast", "rollback"] as const;
export type Item = (typeof ITEMS)[number];

/** From using somebody else's tool to running your own line. */
export const VERDICTS = ["use-tool", "not-yet", "trial", "build"] as const;
export type Verdict = (typeof VERDICTS)[number];

/** What the team gets told while an item is missing. */
const WITHOUT: Readonly<Record<Item, Exclude<Verdict, "build">>> = {
  repetitive: "use-tool",
  tests: "not-yet",
  specs: "not-yet",
  isolation: "not-yet",
  review: "not-yet",
  fast: "trial",
  rollback: "trial",
};

/** `next` is the one missing item to work on now, or null when the team has them all. */
export type Advice = { verdict: Verdict; next: Item | null };

export function advise(has: ReadonlySet<Item>): Advice {
  const next = ITEMS.find((i) => !has.has(i)) ?? null;
  return { verdict: next ? WITHOUT[next] : "build", next };
}

export type TeamId = "weekend" | "startup" | "slow" | "ready";

const allBut = (...missing: readonly Item[]) => new Set(ITEMS.filter((i) => !missing.includes(i)));

export const TEAMS: readonly { id: TeamId; has: ReadonlySet<Item> }[] = [
  { id: "weekend", has: new Set<Item>(["review"]) },
  { id: "startup", has: allBut("tests", "isolation") },
  { id: "slow", has: allBut("fast") },
  { id: "ready", has: allBut() },
];

export const sameItems = (a: ReadonlySet<Item>, b: ReadonlySet<Item>) => ITEMS.every((i) => a.has(i) === b.has(i));
