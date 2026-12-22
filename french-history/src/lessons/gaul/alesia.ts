/** Things the siege drawing can show. */
export type Layer = "town" | "cavalry" | "inner" | "outer" | "relief" | "attack" | "surrender";

export type SiegeStepId = "arrive" | "cavalry" | "inner" | "outer" | "relief" | "attack" | "surrender";

export type SiegeStep = { readonly id: SiegeStepId; readonly shows: readonly Layer[] };

/** The siege of Alesia in 52 BC, as Caesar tells it in Gallic War 7.68 to 7.89. */
export const SIEGE: readonly SiegeStep[] = [
  { id: "arrive", shows: ["town"] },
  { id: "cavalry", shows: ["town", "cavalry"] },
  { id: "inner", shows: ["town", "inner"] },
  { id: "outer", shows: ["town", "inner", "outer"] },
  { id: "relief", shows: ["town", "inner", "outer", "relief"] },
  { id: "attack", shows: ["town", "inner", "outer", "relief", "attack"] },
  { id: "surrender", shows: ["town", "inner", "outer", "surrender"] },
];

/** One Roman mile is 1,000 paces, about 1.48 km. */
export const ROMAN_MILE_KM = 1.48;

/** Length of each line in Roman miles, from Gallic War 7.69 and 7.74. */
export const LINE_MILES = { inner: 11, outer: 14 } as const;

export const lineKm = (line: keyof typeof LINE_MILES) => Math.round(LINE_MILES[line] * ROMAN_MILE_KM);

/** Caesar's own counts (7.71, 7.76). Historians think the relief army was much smaller. */
export const CAESAR_COUNTS = { besieged: 80_000, reliefFoot: 250_000, reliefHorse: 8_000 } as const;
