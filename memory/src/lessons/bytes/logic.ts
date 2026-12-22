export type Endian = "little" | "big";

export const INT_BYTES = 4;
export const MAX_U32 = 0xffff_ffff;

/**
 * Where the byte with this significance sits, counted from the lowest address.
 * Significance 0 is the lowest byte of the number, the "ones" place in base 256.
 */
export function offsetOf(significance: number, endian: Endian, size = INT_BYTES): number {
  return endian === "little" ? significance : size - 1 - significance;
}

/** Byte `significance` of an unsigned 32-bit number. */
export function byteAt(n: number, significance: number): number {
  return (n >>> (8 * significance)) & 0xff;
}

/** The 4 bytes of an unsigned 32-bit number in the order they sit in memory, lowest address first. */
export function toBytes(n: number, endian: Endian): readonly number[] {
  const out = new Array<number>(INT_BYTES);
  for (let s = 0; s < INT_BYTES; s++) out[offsetOf(s, endian)] = byteAt(n, s);
  return out;
}

export function fromBytes(bytes: readonly number[], endian: Endian): number {
  return bytes.reduce((n, b, offset) => n + b * 256 ** offsetOf(offset, endian, bytes.length), 0);
}

/** Reads "2026" or "0x7EA". Returns null unless it is a whole number from 0 to 0xFFFFFFFF. */
export function parseNumber(text: string): number | null {
  const s = text.trim().toLowerCase();
  const n = /^0x[0-9a-f]{1,8}$/.test(s) ? parseInt(s.slice(2), 16) : /^[0-9]{1,10}$/.test(s) ? Number(s) : NaN;
  return Number.isInteger(n) && n >= 0 && n <= MAX_U32 ? n : null;
}

export const toHex = (n: number, digits: number) => `0x${n.toString(16).toUpperCase().padStart(digits, "0")}`;
export const toBinary = (byte: number) => byte.toString(2).padStart(8, "0");

/** One character and the bytes UTF-8 uses for it. ASCII characters take exactly one byte. */
export type Glyph = { char: string; bytes: readonly number[] };

export const NUL = 0;
const encoder = new TextEncoder();

export function encodeText(text: string): readonly Glyph[] {
  return [...text].map((char) => ({ char, bytes: [...encoder.encode(char)] }));
}

export const isAscii = (g: Glyph) => g.bytes.length === 1 && g.bytes[0]! < 128;

/** A C string: every character's bytes, then one 0 byte that marks the end. */
export function cString(text: string): readonly number[] {
  return [...encodeText(text).flatMap((g) => g.bytes), NUL];
}

/** One byte of a C string in memory. `char` is null for the terminator. `part` counts bytes within one character. */
export type StringCell = { address: number; byte: number; char: string | null; part: number; of: number };

export function stringCells(text: string, base: number): readonly StringCell[] {
  const chars = encodeText(text).flatMap((g) => g.bytes.map((byte, part) => ({ byte, char: g.char, part, of: g.bytes.length })));
  return [...chars, { byte: NUL, char: null, part: 0, of: 1 }].map((c, i) => ({ ...c, address: base + i }));
}

export type CType = "char" | "int" | "double" | "pointer";
export const C_TYPES: readonly CType[] = ["char", "int", "double", "pointer"];

/** Sizes on 64-bit Linux, macOS, and Windows. */
export const SIZE_OF: Readonly<Record<CType, number>> = { char: 1, int: 4, double: 8, pointer: 8 };

const WRITE: Readonly<Record<CType, (view: DataView, value: number) => void>> = {
  char: (v, n) => v.setUint8(0, n),
  int: (v, n) => v.setInt32(0, n, true),
  double: (v, n) => v.setFloat64(0, n, true),
  pointer: (v, n) => v.setBigUint64(0, BigInt(n), true),
};

/** The bytes of one value of this type, lowest address first, as a little-endian CPU stores them. */
export function encodeValue(type: CType, value: number): readonly number[] {
  const view = new DataView(new ArrayBuffer(SIZE_OF[type]));
  WRITE[type](view, value);
  return [...new Uint8Array(view.buffer)];
}
