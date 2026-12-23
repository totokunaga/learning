import { describe, expect, it } from "vitest";
import {
  TOY_HDD,
  TOY_SSD,
  TOY_WRITE_ORDER,
  addressSlot,
  filledSsd,
  freePages,
  hddBlockCount,
  hddLocate,
  slotAddress,
  ssdLocate,
  ssdWrite,
  trackSizes,
} from "./geometry";
import { capacity, formatEfficiency, platterBytes, reach32, windowsLabel } from "./capacity";
import { INTERFACES, linkMBps, transferSeconds } from "./interfaces";

const BLOCKS = hddBlockCount(TOY_HDD);
const ALL = Array.from({ length: BLOCKS }, (_, lba) => lba);

describe("HDD mapping", () => {
  it("has 40 blocks on 4 tracks, with more sectors on the outer tracks", () => {
    expect(BLOCKS).toBe(40);
    expect(trackSizes(TOY_HDD)).toEqual([12, 12, 8, 8]);
  });

  it("starts at the outer edge and counts around each track before moving in", () => {
    expect(hddLocate(TOY_HDD, 0)).toMatchObject({ track: 0, sector: 0 });
    expect(hddLocate(TOY_HDD, 11)).toMatchObject({ track: 0, sector: 11 });
    expect(hddLocate(TOY_HDD, 12)).toMatchObject({ track: 1, sector: 0 });
    expect(hddLocate(TOY_HDD, 24)).toMatchObject({ track: 2, sector: 0, sectorsPerTrack: 8 });
    expect(hddLocate(TOY_HDD, 39)).toMatchObject({ track: 3, sector: 7 });
  });

  it("gives every block its own spot", () => {
    const spots = new Set(ALL.map((lba) => JSON.stringify(hddLocate(TOY_HDD, lba))));
    expect(spots.size).toBe(BLOCKS);
  });

  it("rejects block numbers past the end", () => {
    expect(() => hddLocate(TOY_HDD, 40)).toThrow(/past the end/);
    expect(() => hddLocate(TOY_HDD, -1)).toThrow(/not a block number/);
  });
});

describe("SSD mapping", () => {
  const ssd = filledSsd(TOY_SSD, TOY_WRITE_ORDER);

  it("writes every logical block once", () => {
    expect([...TOY_WRITE_ORDER].sort((a, b) => a - b)).toEqual(ALL);
  });

  it("finds every block on a different page, with 8 spare pages left", () => {
    const pages = ALL.map((lba) => ssdLocate(TOY_SSD, ssd, lba));
    expect(pages.every((p) => p !== null)).toBe(true);
    expect(new Set(pages.map((p) => JSON.stringify(p))).size).toBe(BLOCKS);
    expect(freePages(ssd)).toBe(8);
  });

  it("puts neighboring logical blocks on unrelated pages", () => {
    const a = ssdLocate(TOY_SSD, ssd, 10)!;
    const b = ssdLocate(TOY_SSD, ssd, 11)!;
    expect(Math.abs(addressSlot(TOY_SSD, a) - addressSlot(TOY_SSD, b))).toBeGreaterThan(1);
  });

  it("spreads back-to-back writes over all chips", () => {
    expect([0, 1, 2, 3].map((slot) => slotAddress(TOY_SSD, slot).chip)).toEqual([0, 1, 2, 3]);
    expect(slotAddress(TOY_SSD, 4)).toEqual({ chip: 0, block: 0, page: 1 });
    for (let slot = 0; slot < 48; slot++) expect(addressSlot(TOY_SSD, slotAddress(TOY_SSD, slot))).toBe(slot);
  });

  it("moves a rewritten block to a new page and leaves the old one invalid", () => {
    const before = ssdLocate(TOY_SSD, ssd, 7)!;
    const write = ssdWrite(TOY_SSD, ssd, 7)!;
    expect(write.from).toEqual(before);
    expect(write.to).not.toEqual(before);
    expect(ssdLocate(TOY_SSD, write.next, 7)).toEqual(write.to);
    expect(write.next.pages[addressSlot(TOY_SSD, before)]).toEqual({ kind: "invalid", lba: 7 });
    expect(ALL.filter((lba) => lba !== 7).every((lba) => ssdLocate(TOY_SSD, write.next, lba) !== null)).toBe(true);
  });

  it("runs out of free pages after 8 rewrites", () => {
    let s = ssd;
    for (let i = 0; i < 8; i++) s = ssdWrite(TOY_SSD, s, i)!.next;
    expect(ssdWrite(TOY_SSD, s, 0)).toBeNull();
  });
});

describe("capacity", () => {
  it("reports the sector counts real drives use", () => {
    expect(capacity(500, 512).blocks).toBe(976_773_168);
    expect(capacity(1000, 512).blocks).toBe(1_953_525_168);
    expect(capacity(2000, 512).blocks).toBe(3_907_029_168);
    expect(capacity(4000, 512).blocks).toBe(7_814_037_168);
    expect(capacity(1000, 4096).blocks).toBe(244_190_646);
  });

  it("holds the same bytes whatever the sector size", () => {
    expect(capacity(1000, 4096).bytes).toBe(capacity(1000, 512).bytes);
  });

  it("shows a 1 TB drive as about 931 GiB", () => {
    const c = capacity(1000, 512);
    expect(c.gigabytes).toBeCloseTo(1000.2, 1);
    expect(Math.floor(c.gibibytes)).toBe(931);
  });

  it("spends less of the platter on overhead with 4096-byte sectors", () => {
    expect(platterBytes(512, 4096)).toBe(4616);
    expect(platterBytes(4096, 4096)).toBe(4211);
    expect(formatEfficiency(512)).toBeCloseTo(0.887, 3);
    expect(formatEfficiency(4096)).toBeCloseTo(0.973, 3);
  });

  it("matches what Windows prints for each drive size", () => {
    expect([500, 1000, 2000, 4000].map((gb) => windowsLabel(capacity(gb as 500, 512).bytes))).toEqual(["465 GB", "931 GB", "1.81 TB", "3.63 TB"]);
  });

  it("reaches 2 TiB with 32-bit block numbers and 512-byte sectors, 16 TiB with 4096", () => {
    expect(reach32(512)).toBe(2 * 1024 ** 4);
    expect(reach32(4096)).toBe(16 * 1024 ** 4);
  });
});

describe("interfaces", () => {
  it("carries 600 MB/s over SATA and about 7.9 GB/s over PCIe 4.0 x4", () => {
    expect(linkMBps(INTERFACES.sata)).toBe(600);
    expect(Math.round(linkMBps(INTERFACES.nvme))).toBe(7877);
  });

  it("copies a 4 GB file at least 13 times faster over NVMe", () => {
    const sata = transferSeconds(INTERFACES.sata, 4e9);
    const nvme = transferSeconds(INTERFACES.nvme, 4e9);
    expect(sata).toBeCloseTo(6.67, 2);
    expect(sata / nvme).toBeGreaterThan(13);
  });
});
