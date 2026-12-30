/** The properties of a change that decide who looks at it before it merges. */
export type Change = {
  /** Touches payments or personal data. */
  sensitive: boolean;
  database: boolean;
  large: boolean;
  /** Easy to roll back. */
  reversible: boolean;
  /** The holdout scenarios check what this change does. */
  covered: boolean;
};

/** From the least careful to the most careful. */
export const ROUTES = ["auto", "reviewer", "specialist"] as const;
export type Route = (typeof ROUTES)[number];

export type RuleId = "sensitive" | "database-stuck" | "database" | "stuck" | "uncovered" | "large";

/** This course's example rules, strictest first. A change that matches none of them merges by itself. */
export const RULES: readonly { id: RuleId; route: Exclude<Route, "auto">; applies: (c: Change) => boolean }[] = [
  { id: "sensitive", route: "specialist", applies: (c) => c.sensitive },
  { id: "database-stuck", route: "specialist", applies: (c) => c.database && !c.reversible },
  { id: "database", route: "reviewer", applies: (c) => c.database },
  { id: "stuck", route: "reviewer", applies: (c) => !c.reversible },
  { id: "uncovered", route: "reviewer", applies: (c) => !c.covered },
  { id: "large", route: "reviewer", applies: (c) => c.large },
];

export type Decision = { route: Route; matched: readonly RuleId[] };

/** Every rule that matches, and the most careful route among them. */
export function decide(change: Change): Decision {
  const matched = RULES.filter((r) => r.applies(change));
  return { route: matched[0]?.route ?? "auto", matched: matched.map((r) => r.id) };
}

export type ExampleId = "back-to-back" | "room-size" | "week-view" | "guest-phones" | "merge-tables";

const SAFE: Change = { sensitive: false, database: false, large: false, reversible: true, covered: true };

/** Changes to the meeting room app. */
export const EXAMPLES: readonly { id: ExampleId; change: Change }[] = [
  { id: "back-to-back", change: SAFE },
  { id: "room-size", change: { ...SAFE, database: true } },
  { id: "week-view", change: { ...SAFE, large: true, covered: false } },
  { id: "guest-phones", change: { ...SAFE, sensitive: true } },
  { id: "merge-tables", change: { ...SAFE, database: true, reversible: false } },
];

export const sameChange = (a: Change, b: Change) => (Object.keys(a) as (keyof Change)[]).every((k) => a[k] === b[k]);
