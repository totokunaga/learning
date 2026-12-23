/** One band of tracks that all hold the same number of sectors. */
export type Zone = { readonly tracks: number; readonly sectorsPerTrack: number };

/** One platter surface, outer zone first. Outer tracks are longer, so they hold more sectors. */
export type HddGeometry = { readonly zones: readonly Zone[] };

export type HddSpot = { readonly track: number; readonly sector: number; readonly sectorsPerTrack: number };

export const TOY_HDD: HddGeometry = {
  zones: [
    { tracks: 2, sectorsPerTrack: 12 },
    { tracks: 2, sectorsPerTrack: 8 },
  ],
};

/** Sectors per track, from the outer edge (track 0) inward. */
export function trackSizes(g: HddGeometry): readonly number[] {
  return g.zones.flatMap((z) => Array.from({ length: z.tracks }, () => z.sectorsPerTrack));
}

export function hddBlockCount(g: HddGeometry): number {
  return g.zones.reduce((sum, z) => sum + z.tracks * z.sectorsPerTrack, 0);
}

/** The HDD's mapping is arithmetic: count sectors from the outer edge inward, track by track. */
export function hddLocate(g: HddGeometry, lba: number): HddSpot {
  if (!Number.isInteger(lba) || lba < 0) throw new Error(`LBA ${lba} is not a block number`);
  let first = 0;
  let track = 0;
  for (const z of g.zones) {
    const size = z.tracks * z.sectorsPerTrack;
    if (lba < first + size) {
      const offset = lba - first;
      return {
        track: track + Math.floor(offset / z.sectorsPerTrack),
        sector: offset % z.sectorsPerTrack,
        sectorsPerTrack: z.sectorsPerTrack,
      };
    }
    first += size;
    track += z.tracks;
  }
  throw new Error(`LBA ${lba} is past the end of the drive`);
}

export type SsdGeometry = { readonly chips: number; readonly blocksPerChip: number; readonly pagesPerBlock: number };
export type PageAddress = { readonly chip: number; readonly block: number; readonly page: number };

/** 48 pages for 40 logical blocks. The 8 extra pages are spare room for rewrites. */
export const TOY_SSD: SsdGeometry = { chips: 4, blocksPerChip: 3, pagesPerBlock: 4 };

export type PageState =
  | { readonly kind: "free" }
  | { readonly kind: "valid"; readonly lba: number }
  | { readonly kind: "invalid"; readonly lba: number };

/**
 * Every physical page, in the order the controller hands them out. Consecutive slots sit on
 * different chips, so writes that arrive together land on chips that can work at the same time.
 * This list is the whole state. The mapping table is read from it.
 */
export type Ssd = { readonly pages: readonly PageState[] };

export function slotAddress(g: SsdGeometry, slot: number): PageAddress {
  const index = Math.floor(slot / g.chips);
  return { chip: slot % g.chips, block: Math.floor(index / g.pagesPerBlock), page: index % g.pagesPerBlock };
}

export function addressSlot(g: SsdGeometry, a: PageAddress): number {
  return (a.block * g.pagesPerBlock + a.page) * g.chips + a.chip;
}

export function emptySsd(g: SsdGeometry): Ssd {
  return { pages: Array.from({ length: g.chips * g.blocksPerChip * g.pagesPerBlock }, () => ({ kind: "free" }) as const) };
}

export type SsdWrite = { readonly next: Ssd; readonly from: PageAddress | null; readonly to: PageAddress };

/** Writes `lba` to the next free page and marks its old page invalid. Returns null when no free page is left. */
export function ssdWrite(g: SsdGeometry, ssd: Ssd, lba: number): SsdWrite | null {
  const to = ssd.pages.findIndex((p) => p.kind === "free");
  if (to < 0) return null;
  const from = ssd.pages.findIndex((p) => p.kind === "valid" && p.lba === lba);
  const pages = ssd.pages.map((p, slot): PageState => {
    if (slot === to) return { kind: "valid", lba };
    if (slot === from) return { kind: "invalid", lba };
    return p;
  });
  return { next: { pages }, from: from < 0 ? null : slotAddress(g, from), to: slotAddress(g, to) };
}

export function ssdLocate(g: SsdGeometry, ssd: Ssd, lba: number): PageAddress | null {
  const slot = ssd.pages.findIndex((p) => p.kind === "valid" && p.lba === lba);
  return slot < 0 ? null : slotAddress(g, slot);
}

export function freePages(ssd: Ssd): number {
  return ssd.pages.filter((p) => p.kind === "free").length;
}

/** The drive after the operating system wrote every block once, in the given order. */
export function filledSsd(g: SsdGeometry, writeOrder: readonly number[]): Ssd {
  return writeOrder.reduce((ssd, lba) => ssdWrite(g, ssd, lba)?.next ?? ssd, emptySsd(g));
}

const TOY_BLOCKS = hddBlockCount(TOY_HDD);

/** Files arrive at different times, so blocks get written in a scattered order. 17 shares no factor with 40. */
export const TOY_WRITE_ORDER: readonly number[] = Array.from({ length: TOY_BLOCKS }, (_, i) => (i * 17 + 5) % TOY_BLOCKS);
