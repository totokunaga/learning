/**
 * Where the browser looks for a page, in order, and what a load leaves behind.
 *
 * The times are rough orders of magnitude for reading a small file: about a microsecond from
 * memory, about a tenth of a millisecond from flash storage, and about 100 ms for a trip to a
 * server and back. Real numbers vary with the phone and the network.
 */

export const STORES = ["memory", "disk"] as const;
export type Store = (typeof STORES)[number];
export type Source = Store | "network";
export const SOURCES: readonly Source[] = [...STORES, "network"];

export const READ_MS: Readonly<Record<Source, number>> = { memory: 0.001, disk: 0.1, network: 100 };

/** Which caches hold a copy of the page right now. */
export type Copies = Readonly<Record<Store, boolean>>;
export const EMPTY: Copies = { memory: false, disk: false };

export type Load = {
  readonly source: Source;
  /** Every place the browser looked, in order, ending with the one that had the page. */
  readonly looked: readonly Source[];
  readonly ms: number;
  /** The caches after the load. A page that came from farther away is copied into the nearer caches. */
  readonly after: Copies;
};

export function load(copies: Copies): Load {
  const source: Source = STORES.find((s) => copies[s]) ?? "network";
  return {
    source,
    looked: SOURCES.slice(0, SOURCES.indexOf(source) + 1),
    ms: READ_MS[source],
    after: { memory: true, disk: copies.disk || source === "network" },
  };
}

/** What the student can do to the phone between loads. */
export type Chore = "close-app" | "clear-data";

export function apply(copies: Copies, chore: Chore): Copies {
  switch (chore) {
    case "close-app":
      return { ...copies, memory: false };
    case "clear-data":
      return EMPTY;
  }
}
