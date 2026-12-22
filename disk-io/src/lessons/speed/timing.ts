import { INTERFACES, linkMBps } from "../blocks/interfaces";

export type Pattern = "sequential" | "random";

/** The operating system reads and writes in 4 KiB blocks. */
export const BLOCK_BYTES = 4096;

/** A typical 7200 RPM desktop hard drive. */
export type HddSpec = { readonly rpm: number; readonly avgSeekMs: number; readonly transferMBps: number };
export const HDD: HddSpec = { rpm: 7200, avgSeekMs: 9, transferMBps: 200 };

/**
 * A 1 TB SSD: 16 flash chips that can each read one 16 KiB page at a time, behind a link.
 * 45 µs per read matches a fast NVMe drive rated at 22,000 random reads per second, one at a time.
 */
export type SsdSpec = { readonly chips: number; readonly pageReadUs: number; readonly pageBytes: number; readonly linkMBps: number };
const FLASH = { chips: 16, pageReadUs: 45, pageBytes: 16 * 1024 } as const;
export const NVME: SsdSpec = { ...FLASH, linkMBps: linkMBps(INTERFACES.nvme) };
/** The same flash behind a SATA link. */
export const SATA_SSD: SsdSpec = { ...FLASH, linkMBps: linkMBps(INTERFACES.sata) };

export const halfTurnMs = (h: HddSpec): number => 60_000 / h.rpm / 2;
const msToMove = (bytes: number, MBps: number): number => (bytes / (MBps * 1e6)) * 1000;

/** One read of a block somewhere else on the disk: move the head, wait half a turn on average, then read. */
export const hddRandomMs = (h: HddSpec): number => h.avgSeekMs + halfTurnMs(h) + msToMove(BLOCK_BYTES, h.transferMBps);

/** One read of one block: the chip reads its page, then the block crosses the link. */
export const ssdRandomMs = (s: SsdSpec): number => s.pageReadUs / 1000 + msToMove(BLOCK_BYTES, s.linkMBps);

/** Reading in order keeps every chip busy with a full page, unless the link is the narrower pipe. */
export const ssdSequentialMBps = (s: SsdSpec): number => Math.min((s.chips * s.pageBytes) / s.pageReadUs, s.linkMBps);

/**
 * When each of `n` reads finishes, in milliseconds from the start. Random reads go one at a time,
 * each waiting for the one before, the way a program reads when each step needs the last result.
 */
export function hddFinishTimes(h: HddSpec, pattern: Pattern, n: number): readonly number[] {
  const access = h.avgSeekMs + halfTurnMs(h);
  const transfer = msToMove(BLOCK_BYTES, h.transferMBps);
  return Array.from({ length: n }, (_, i) => (pattern === "sequential" ? access + (i + 1) * transfer : (i + 1) * (access + transfer)));
}

export function ssdFinishTimes(s: SsdSpec, pattern: Pattern, n: number): readonly number[] {
  if (pattern === "random") return Array.from({ length: n }, (_, i) => (i + 1) * ssdRandomMs(s));
  const perRound = (s.chips * s.pageBytes) / BLOCK_BYTES;
  const link = msToMove(BLOCK_BYTES, s.linkMBps);
  return Array.from({ length: n }, (_, i) => Math.max((Math.floor(i / perRound) + 1) * (s.pageReadUs / 1000), (i + 1) * link));
}

/** Which chip is busy with read `i`. In order, all chips work at once. Scattered, one chip at a time. */
export const busyChips = (s: SsdSpec, pattern: Pattern, i: number): readonly number[] =>
  pattern === "sequential" ? Array.from({ length: s.chips }, (_, c) => c) : [(i * 7) % s.chips];

/** Which block of the set each read fetches, in order. 389 is odd, so the scattered order visits all 1024. */
export function readOrder(pattern: Pattern, n: number): readonly number[] {
  return Array.from({ length: n }, (_, i) => (pattern === "sequential" ? i : (i * 389 + 97) % n));
}

/** How many of the reads have finished by time `t`. Finish times are sorted. */
export function doneBy(finish: readonly number[], t: number): number {
  let lo = 0;
  let hi = finish.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (finish[mid]! <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export type DriveId = "nvme" | "sata" | "hdd";
export type LevelId = "ram" | DriveId;
export const LADDER: readonly LevelId[] = ["ram", "nvme", "sata", "hdd"];
export const DRIVES: readonly DriveId[] = ["hdd", "sata", "nvme"];

/** Time for one random 4 KiB read, one request at a time, in nanoseconds. RAM takes about 100 ns. */
export const LATENCY_NS: Record<LevelId, number> = {
  ram: 100,
  nvme: ssdRandomMs(NVME) * 1e6,
  sata: ssdRandomMs(SATA_SSD) * 1e6,
  hdd: hddRandomMs(HDD) * 1e6,
};

/** Reading one big file in order, in megabytes (10^6 bytes) per second. */
export const SEQUENTIAL_MBPS: Record<DriveId, number> = {
  nvme: ssdSequentialMBps(NVME),
  sata: ssdSequentialMBps(SATA_SSD),
  hdd: HDD.transferMBps,
};

/** Random 4 KiB reads per second, one at a time. */
export const iops = (id: LevelId): number => 1e9 / LATENCY_NS[id];

export type Unit = "second" | "minute" | "hour" | "day";
export type Duration = { readonly n: number; readonly unit: Unit };

/** How long `id` would take if a RAM read took one second. */
export function humanScale(id: LevelId): Duration {
  const seconds = LATENCY_NS[id] / LATENCY_NS.ram;
  if (seconds < 90) return { n: Math.round(seconds), unit: "second" };
  if (seconds < 90 * 60) return { n: Math.round(seconds / 60), unit: "minute" };
  if (seconds < 48 * 3600) return { n: Math.round(seconds / 3600), unit: "hour" };
  return { n: Math.round(seconds / 86400), unit: "day" };
}
