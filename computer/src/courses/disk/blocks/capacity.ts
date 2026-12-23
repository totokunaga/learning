export const SECTOR_SIZES = [512, 4096] as const;
export type SectorSize = (typeof SECTOR_SIZES)[number];

/** Sizes printed on the box, in decimal gigabytes. */
export const MARKETED_GB = [500, 1000, 2000, 4000] as const;
export type MarketedGb = (typeof MARKETED_GB)[number];

export const GB = 1000 ** 3;
export const GIB = 1024 ** 3;

/**
 * How many blocks a drive sold as `gb` gigabytes reports. Drive makers share one formula
 * (IDEMA LBA1-03), written for 512-byte sectors. A 4096-byte sector holds eight of those.
 */
export function blockCount(gb: MarketedGb, sector: SectorSize): number {
  const sectors512 = 97_696_368 + 1_953_504 * (gb - 50);
  return (sectors512 * 512) / sector;
}

export type Capacity = { readonly blocks: number; readonly bytes: number; readonly gigabytes: number; readonly gibibytes: number };

export function capacity(gb: MarketedGb, sector: SectorSize): Capacity {
  const blocks = blockCount(gb, sector);
  const bytes = blocks * sector;
  return { blocks, bytes, gigabytes: bytes / GB, gibibytes: bytes / GIB };
}

/** The largest disk a 32-bit block number can reach. MBR partition tables store 32-bit block numbers. */
export const reach32 = (sector: SectorSize): number => 2 ** 32 * sector;

/**
 * What Windows Explorer prints: it divides by powers of 1024, keeps three significant digits
 * without rounding up, and still writes "GB" or "TB".
 */
export function windowsLabel(bytes: number): string {
  const gib = bytes / GIB;
  const [value, unit] = gib < 1000 ? [gib, "GB"] : [gib / 1024, "TB"];
  const digits = Math.max(0, 3 - Math.floor(Math.log10(value)) - 1);
  const cut = Math.floor(value * 10 ** digits) / 10 ** digits;
  return `${cut.toFixed(digits)} ${unit}`;
}

/** Bytes each sector spends besides its data: a gap, sync, and address mark, then error-correcting code. */
export const SECTOR_OVERHEAD: Record<SectorSize, { readonly header: number; readonly ecc: number }> = {
  512: { header: 15, ecc: 50 },
  4096: { header: 15, ecc: 100 },
};

/** Platter bytes needed to store `bytes` of data in sectors of `size`. */
export function platterBytes(size: SectorSize, bytes: number): number {
  const { header, ecc } = SECTOR_OVERHEAD[size];
  return (bytes / size) * (header + size + ecc);
}

/** The share of the platter that holds data. */
export const formatEfficiency = (size: SectorSize): number => size / platterBytes(size, size);
