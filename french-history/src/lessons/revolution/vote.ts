export type Estate = "clergy" | "nobles" | "third";
export type Mode = "estate" | "head";

export const ESTATES: readonly Estate[] = ["clergy", "nobles", "third"];

/** Deputies elected to the Estates-General of 1789. Sources give counts a few dozen apart; these follow Wikipedia's election totals. */
export const DEPUTIES: Record<Estate, number> = { clergy: 302, nobles: 289, third: 611 };
export const TOTAL = DEPUTIES.clergy + DEPUTIES.nobles + DEPUTIES.third;

/** Share of France's roughly 28 million people, in percent. Estimates for the nobles range from about 0.4 to 1.4. */
export const PEOPLE: Record<Estate, number> = { clergy: 0.5, nobles: 1.5, third: 98 };

/** How many deputies of the first two estates vote with the Third. */
export type Allies = { readonly clergy: number; readonly nobles: number };

export const PRESETS = {
  alone: { clergy: 0, nobles: 0 },
  /** By 25 June 1789, 149 clergy deputies and about 40 nobles had joined the Third (French Wikipedia, États généraux de 1789). */
  june: { clergy: 149, nobles: 40 },
} as const satisfies Record<string, Allies>;

export function yesIn(estate: Estate, allies: Allies): number {
  return estate === "third" ? DEPUTIES.third : Math.min(allies[estate], DEPUTIES[estate]);
}

export type Tally = {
  readonly yes: number;
  readonly no: number;
  readonly passed: boolean;
  /** In estate mode, how each estate cast its single vote. */
  readonly byEstate: Record<Estate, boolean>;
};

/** A strict majority wins. A tie counts as a no, in each estate and in the whole hall. */
export function tally(mode: Mode, allies: Allies): Tally {
  const byEstate = {
    clergy: yesIn("clergy", allies) * 2 > DEPUTIES.clergy,
    nobles: yesIn("nobles", allies) * 2 > DEPUTIES.nobles,
    third: true,
  };
  if (mode === "estate") {
    const yes = ESTATES.filter((e) => byEstate[e]).length;
    return { yes, no: 3 - yes, passed: yes >= 2, byEstate };
  }
  const yes = ESTATES.reduce((sum, e) => sum + yesIn(e, allies), 0);
  return { yes, no: TOTAL - yes, passed: yes * 2 > TOTAL, byEstate };
}

export type Seat = { readonly key: string; readonly estate: Estate; readonly yes: boolean; readonly x: number; readonly y: number };

export const HALL = { width: 600, height: 330 } as const;
const SPACING = 9.4;

/** Deputies in a stable order: each estate's yes voters first, so allies keep the same seat key as the sliders move. */
function deputies(allies: Allies) {
  return ESTATES.flatMap((estate) => {
    const yes = yesIn(estate, allies);
    return Array.from({ length: DEPUTIES[estate] }, (_, i) => ({ key: `${estate}${i}`, estate, yes: i < yes }));
  });
}

/** Seat positions for one semicircular hall, sorted from the far left around to the far right. */
export function hemicycle(n: number, cx = HALL.width / 2, cy = HALL.height - 12, inner = 110, outer = 285): readonly (readonly [number, number])[] {
  const rows = Math.floor((outer - inner) / SPACING) + 1;
  const radii = Array.from({ length: rows }, (_, i) => inner + i * SPACING);
  const length = radii.reduce((sum, r) => sum + Math.PI * r, 0);
  const counts = radii.map((r) => Math.floor((n * Math.PI * r) / length));
  for (let i = rows - 1, left = n - counts.reduce((a, b) => a + b, 0); left > 0; i = (i - 1 + rows) % rows, left--) counts[i]! += 1;
  const spots = radii.flatMap((r, row) => {
    const k = counts[row]!;
    return Array.from({ length: k }, (_, j) => {
      const angle = Math.PI - (Math.PI * (j + 0.5)) / k;
      return { angle, x: cx + r * Math.cos(angle), y: cy - r * Math.sin(angle) };
    });
  });
  spots.sort((a, b) => b.angle - a.angle);
  return spots.map((s) => [s.x, s.y] as const);
}

/**
 * Where every deputy sits. Voting by estate, each estate meets in its own block, yes voters at the front.
 * Voting by head, everyone sits in one hall, yes voters on the left and no voters on the right.
 */
export function seats(mode: Mode, allies: Allies): readonly Seat[] {
  const all = deputies(allies);
  if (mode === "head") {
    const order = [...all.filter((d) => d.yes && d.estate === "third"), ...all.filter((d) => d.yes && d.estate !== "third"), ...all.filter((d) => !d.yes)];
    const spots = hemicycle(order.length);
    return order.map((d, i) => ({ ...d, x: spots[i]![0], y: spots[i]![1] }));
  }
  const columns = 18;
  const blockWidth = columns * SPACING;
  const gap = (HALL.width - 3 * blockWidth) / 4;
  return all.map((d) => {
    const block = ESTATES.indexOf(d.estate);
    const i = Number(d.key.slice(d.estate.length));
    const col = i % columns;
    const row = Math.floor(i / columns);
    return { ...d, x: gap + block * (blockWidth + gap) + col * SPACING + SPACING / 2, y: HALL.height - 12 - row * SPACING };
  });
}
