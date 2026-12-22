import type { Year } from "../era";

/** Who can hold a power. "crown" means the king and the officials who answer only to him. */
export type ActorId = "crown" | "nobles" | "parlement" | "huguenots";
export const ACTORS: readonly ActorId[] = ["crown", "nobles", "parlement", "huguenots"];

export type PowerId = "fortresses" | "armies" | "provinces" | "laws";
export const POWERS: readonly PowerId[] = ["fortresses", "armies", "provinces", "laws"];

/** Who runs the crown's business at each checkpoint: a regent, a chief minister, or the king himself. */
export type RulerId = "marie" | "richelieu" | "mazarin" | "louis" | "orleans";

export type Checkpoint = { readonly year: Year; readonly ruler: RulerId };

/** The moments the student can stop at, in date order. */
export const CHECKPOINTS: readonly Checkpoint[] = [
  { year: 1610, ruler: "marie" },
  { year: 1629, ruler: "richelieu" },
  { year: 1635, ruler: "richelieu" },
  { year: 1648, ruler: "mazarin" },
  { year: 1653, ruler: "mazarin" },
  { year: 1661, ruler: "louis" },
  { year: 1673, ruler: "louis" },
  { year: 1715, ruler: "orleans" },
];

/** Who held each power when Henry IV died in 1610. */
export const START: Record<PowerId, ActorId> = {
  fortresses: "huguenots",
  armies: "nobles",
  provinces: "nobles",
  laws: "parlement",
};

export type Transfer = { readonly year: Year; readonly power: PowerId; readonly to: ActorId };

/** Every change of hands after 1610, in date order. */
export const TRANSFERS: readonly Transfer[] = [
  { year: 1629, power: "fortresses", to: "crown" },
  { year: 1635, power: "provinces", to: "crown" },
  { year: 1648, power: "provinces", to: "nobles" },
  { year: 1653, power: "provinces", to: "crown" },
  { year: 1653, power: "armies", to: "crown" },
  { year: 1673, power: "laws", to: "crown" },
  { year: 1715, power: "laws", to: "parlement" },
];

export function holderAt(power: PowerId, year: Year): ActorId {
  let holder = START[power];
  for (const t of TRANSFERS) if (t.power === power && t.year <= year) holder = t.to;
  return holder;
}

export const powersOf = (actor: ActorId, year: Year): readonly PowerId[] => POWERS.filter((p) => holderAt(p, year) === actor);

/** The powers that changed hands exactly at this year. */
export const movedAt = (year: Year): ReadonlySet<PowerId> => new Set(TRANSFERS.filter((t) => t.year === year).map((t) => t.power));
