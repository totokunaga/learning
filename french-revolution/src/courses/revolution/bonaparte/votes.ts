import type { IsoDate } from "../../../geo/dates";

export type PlebisciteId = "year8" | "year10" | "year12";

/**
 * A national vote on a constitution, as the government proclaimed it. Voters signed yes or no in
 * open registers. `estimatedYes` is a historian's estimate of the yes votes really cast.
 *
 * Official figures: Alphonse Aulard, Histoire politique de la Révolution française (5th ed.,
 * 1921), pp. 711, 750-752, and 774-775, from the Bulletin des lois and the senatus-consultes.
 * Year XII has a second official count, 3,572,329 yes and 2,569 no, from a later report.
 * Estimate: Claude Langlois, "Le plébiscite de l'an VIII ou le coup d'État du 18 pluviôse an
 * VIII", Annales historiques de la Révolution française 44 (1972), nos. 207-209.
 */
export type Plebiscite = { id: PlebisciteId; proclaimed: IsoDate; yes: number; no: number; estimatedYes?: number };

export const PLEBISCITES: readonly Plebiscite[] = [
  { id: "year8", proclaimed: "1800-02-07", yes: 3_011_007, no: 1_562, estimatedYes: 1_550_000 },
  { id: "year10", proclaimed: "1802-08-02", yes: 3_568_885, no: 8_374 },
  { id: "year12", proclaimed: "1804-11-06", yes: 3_521_675, no: 2_579 },
];

/** How many times the estimate the official yes count was, or null without an estimate. */
export const inflation = (p: Plebiscite) => (p.estimatedYes ? p.yes / p.estimatedYes : null);

/** The no votes as a share of all the votes counted, from 0 to 1. */
export const noShare = (p: Plebiscite) => p.no / (p.yes + p.no);

/** The largest yes count, which sets the length of a full bar. */
export const MOST_YES = Math.max(...PLEBISCITES.map((p) => p.yes));
