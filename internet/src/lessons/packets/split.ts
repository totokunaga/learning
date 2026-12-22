/** The most bytes one Ethernet or Wi-Fi packet may carry at the IP layer (RFC 894). */
export const MTU = 1500;
/** Room left for data after a 20-byte IPv4 header and a 20-byte TCP header. */
export const MSS = MTU - 20 - 20;

export type Segment = {
  /** 1-based position in the file, as a student counts them. */
  n: number;
  /** TCP sequence number: the offset of the segment's first byte in the file, counted from 0. */
  seq: number;
  length: number;
};

/** Cuts a file into segments of at most `mss` bytes. */
export function split(bytes: number, mss: number): readonly Segment[] {
  const out: Segment[] = [];
  for (let seq = 0; seq < bytes; seq += mss) out.push({ n: out.length + 1, seq, length: Math.min(mss, bytes - seq) });
  return out;
}

/** A seeded order in which the segments reach the phone, never the order they left in. */
export function arrivalOrder<T>(items: readonly T[], seed: number): readonly T[] {
  const out = [...items];
  let s = seed >>> 0 || 1;
  const rand = () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 2 ** 32;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out.every((x, i) => x === items[i]) ? [...out.slice(1), ...out.slice(0, 1)] : out;
}

/** What the receiver does: put the segments back by sequence number. */
export function reassemble(segments: readonly Segment[]): readonly Segment[] {
  return [...segments].sort((a, b) => a.seq - b.seq);
}

/** True when the segments cover every byte of the file once, in order. */
export function isWhole(segments: readonly Segment[], bytes: number): boolean {
  let next = 0;
  for (const s of segments) {
    if (s.seq !== next) return false;
    next += s.length;
  }
  return next === bytes;
}
