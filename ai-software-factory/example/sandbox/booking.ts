/** Times are minutes since midnight. */
export type Booking = { room: string; start: number; end: number };

export const canBook = (_existing: readonly Booking[], _next: Booking): boolean => {
  throw new Error("canBook is not written yet");
};
