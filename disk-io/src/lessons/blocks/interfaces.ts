export type InterfaceId = "sata" | "nvme";

export type Interface = {
  /** Raw signaling rate of the whole link, in gigabits per second. */
  readonly gigabits: number;
  /** Payload bits per bits on the wire: SATA uses 8b/10b, PCIe 4.0 uses 128b/130b. */
  readonly encoding: readonly [payload: number, wire: number];
  /** Command queues the standard allows, and commands per queue. */
  readonly queues: number;
  readonly depth: number;
};

export const INTERFACES: Record<InterfaceId, Interface> = {
  sata: { gigabits: 6, encoding: [8, 10], queues: 1, depth: 32 },
  /** NVMe over PCIe 4.0 with 4 lanes of 16 gigatransfers per second. */
  nvme: { gigabits: 4 * 16, encoding: [128, 130], queues: 65_535, depth: 65_536 },
};

/** The most data the link can carry, in megabytes (10^6 bytes) per second. */
export function linkMBps(i: Interface): number {
  const [payload, wire] = i.encoding;
  return (i.gigabits * 1000 * payload) / wire / 8;
}

/** Seconds to move `bytes` at the link's full speed. Real drives add their own limits on top. */
export const transferSeconds = (i: Interface, bytes: number): number => bytes / (linkMBps(i) * 1e6);
