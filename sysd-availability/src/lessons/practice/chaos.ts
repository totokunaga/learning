export const TIERS = ["lb", "web", "db", "recs"] as const;
export type TierId = (typeof TIERS)[number];

/** A required tier must keep one copy running or the site is down. An optional one has a fallback. */
export const REQUIRED: Readonly<Record<TierId, boolean>> = { lb: true, web: true, db: true, recs: false };

/** How many copies of each tier run. */
export type System = Readonly<Record<TierId, number>>;

export const START: System = { lb: 1, web: 2, db: 1, recs: 1 };
export const MAX_COPIES = 3;

export type Instance = { readonly tier: TierId; readonly index: number };

export const instances = (s: System): readonly Instance[] =>
  TIERS.flatMap((tier) => Array.from({ length: s[tier] }, (_, index) => ({ tier, index })));

export type Health = "up" | "degraded" | "down";

/** What users see when `dead` has stopped and everything else runs. */
export function health(s: System, dead: Instance | null): Health {
  const left = (t: TierId) => s[t] - (dead?.tier === t ? 1 : 0);
  if (TIERS.some((t) => REQUIRED[t] && left(t) === 0)) return "down";
  if (TIERS.some((t) => !REQUIRED[t] && left(t) === 0)) return "degraded";
  return "up";
}

/** Required tiers with one copy. Losing that copy takes the whole site down. */
export const weakSpots = (s: System): readonly TierId[] => TIERS.filter((t) => REQUIRED[t] && s[t] === 1);

export const addSpare = (s: System, t: TierId): System => (s[t] >= MAX_COPIES ? s : { ...s, [t]: s[t] + 1 });
