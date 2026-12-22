/** One character read out of UTF-8 bytes. */
export type DecodeStep = {
  /** Index of the character's first byte. */
  readonly start: number;
  readonly bytes: readonly number[];
  readonly char: string;
  readonly codePoint: number;
};

/** How many bytes a character takes, read from the high bits of its first byte (RFC 3629). */
export function sequenceLength(lead: number): 1 | 2 | 3 | 4 | null {
  if (lead < 0x80) return 1;
  if (lead >= 0xc2 && lead < 0xe0) return 2;
  if (lead >= 0xe0 && lead < 0xf0) return 3;
  if (lead >= 0xf0 && lead < 0xf5) return 4;
  return null;
}

const isContinuation = (b: number | undefined) => b !== undefined && (b & 0xc0) === 0x80;

/** Splits bytes into one step per character. Each byte that does not fit a valid pattern becomes U+FFFD. */
export function decodeUtf8Steps(bytes: Uint8Array): readonly DecodeStep[] {
  const steps: DecodeStep[] = [];
  let i = 0;
  while (i < bytes.length) {
    const lead = bytes[i]!;
    const n = sequenceLength(lead);
    const tail = n ? [...bytes.slice(i + 1, i + n)] : [];
    if (!n || tail.length < n - 1 || !tail.every(isContinuation)) {
      steps.push({ start: i, bytes: [lead], char: "\uFFFD", codePoint: 0xfffd });
      i += 1;
      continue;
    }
    const leadBits = n === 1 ? lead : lead & (0xff >> (n + 1));
    const codePoint = tail.reduce((cp, b) => (cp << 6) | (b & 0x3f), leadBits);
    steps.push({ start: i, bytes: [lead, ...tail], char: String.fromCodePoint(codePoint), codePoint });
    i += n;
  }
  return steps;
}

/** Each byte split into the marker bits UTF-8 adds and the bits that carry the character's number. */
export function utf8Bits(bytes: readonly number[]): readonly { readonly marker: string; readonly payload: string }[] {
  const n = bytes.length;
  return bytes.map((b, k) => {
    const bits = b.toString(2).padStart(8, "0");
    const markerLength = n === 1 ? 1 : k === 0 ? n + 1 : 2;
    return { marker: bits.slice(0, markerLength), payload: bits.slice(markerLength) };
  });
}

export const hex2 = (b: number) => b.toString(16).toUpperCase().padStart(2, "0");
export const codePointLabel = (cp: number) => `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
