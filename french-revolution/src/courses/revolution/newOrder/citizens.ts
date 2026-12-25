/**
 * Who could vote under the Constitution of 1791. The counts are rounded where the sources are:
 * 28 million people and 4,298,360 active citizens (fr.wp, "Constitution française du 3 septembre
 * 1791"), about 3 million passive citizens and electors at about 1% of active citizens (fr.wp,
 * "Citoyen actif"), and 745 deputies (the constitution, Title III, ch. I, sec. I, art. 1).
 */
export const PEOPLE = 28_000_000;
export const ACTIVE = 4_298_360;
export const PASSIVE = 3_000_000;
export const ELECTORS = Math.round(ACTIVE / 100);
export const DEPUTIES = 745;

/** Each dot on the stage stands for this many people. */
export const PER_DOT = 100_000;

/** The sieve, one rule at a time. */
export type Step = "everyone" | "men" | "active" | "electors";
export const STEPS: readonly Step[] = ["everyone", "men", "active", "electors"];

/** What a dot stands for once the rules up to `step` have been applied. */
export type Kind = "excluded" | "passive" | "active";

const dots = (n: number) => Math.round(n / PER_DOT);

/** Every dot's kind at each step, in a fixed order so that each dot keeps its place as the rules change. */
export function sieve(step: Step): Kind[] {
  const total = dots(PEOPLE);
  const men = dots(ACTIVE + PASSIVE);
  const active = dots(ACTIVE);
  return Array.from({ length: total }, (_, i): Kind => {
    if (step === "everyone") return "active";
    if (i >= men) return "excluded";
    if (step === "men") return "active";
    return i < active ? "active" : "passive";
  });
}

/** How many people are still in the running at `step`. */
export const remaining = (step: Step): number =>
  step === "everyone" ? PEOPLE : step === "men" ? ACTIVE + PASSIVE : step === "active" ? ACTIVE : ELECTORS;

/** A share as a whole percentage. */
export const percent = (part: number, whole: number) => Math.round((part / whole) * 100);
