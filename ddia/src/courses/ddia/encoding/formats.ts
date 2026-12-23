/**
 * Six ways to turn the record from DDIA Example 4-1 (p. 116) into bytes. Each encoder returns the bytes with a label
 * on every one, so a view can color them by what they mean. The layouts follow the book's Figures 4-1 to 4-5.
 */
export type Person = {
  readonly userName: string;
  readonly favoriteNumber: number;
  readonly interests: readonly string[];
};

export type FieldName = keyof Person;

/** What a byte is for. */
export type Role =
  /** A field's name written out as text, as JSON and MessagePack do. */
  | "name"
  /** A field's number, or its type, or both packed in one byte. */
  | "tag"
  /** How many bytes or items follow. */
  | "length"
  /** Part of the data itself. */
  | "value"
  /** Brackets, commas, a map or list header, or an end marker. */
  | "structure";

/** Bytes whose job is narrower than their role, so a view can say exactly what they do. */
export type Detail = "elementType" | "branch" | "intMarker" | "mapHeader" | "end";

export type Byte = { readonly value: number; readonly role: Role; readonly field: FieldName | null; readonly detail?: Detail };

export type FormatId = "json" | "msgpack" | "thriftBinary" | "thriftCompact" | "protobuf" | "avro";
export const FORMATS: readonly FormatId[] = ["json", "msgpack", "thriftBinary", "thriftCompact", "protobuf", "avro"];

/** Field numbers in the Thrift and Protocol Buffers schemas of DDIA Examples 4-2 and 4-3. */
export const TAGS: Readonly<Record<FieldName, number>> = { userName: 1, favoriteNumber: 2, interests: 3 };
const FIELDS: readonly FieldName[] = ["userName", "favoriteNumber", "interests"];

export const BOOK_PERSON: Person = { userName: "Martin", favoriteNumber: 1337, interests: ["daydreaming", "hacking"] };

const utf8 = (s: string) => [...new TextEncoder().encode(s)];

class Out {
  readonly bytes: Byte[] = [];
  put(role: Role, field: FieldName | null, ...values: number[]) {
    for (const value of values) this.bytes.push({ value: value & 0xff, role, field });
  }
  special(detail: Detail, role: Role, field: FieldName | null, value: number) {
    this.bytes.push({ value: value & 0xff, role, field, detail });
  }
}

/** Big-endian, `n` bytes. Uses BigInt so 64-bit values stay exact. */
const bigEndian = (v: number, n: number) => {
  let b = BigInt.asUintN(n * 8, BigInt(v));
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.unshift(Number(b & 0xffn));
    b >>= 8n;
  }
  return out;
};

/** Variable-length integer: 7 bits per byte, low bits first, top bit set on every byte but the last. */
export const varint = (v: number | bigint) => {
  let b = BigInt(v);
  const out: number[] = [];
  do {
    const low = Number(b & 0x7fn);
    b >>= 7n;
    out.push(b > 0n ? low | 0x80 : low);
  } while (b > 0n);
  return out;
};

/** Maps signed to unsigned so that small negative numbers stay short: 0, -1, 1, -2 become 0, 1, 2, 3. */
export const zigzag = (v: number) => {
  const b = BigInt(v);
  return b >= 0n ? b * 2n : -b * 2n - 1n;
};

function json(p: Person): Byte[] {
  const o = new Out();
  const text = (role: Role, field: FieldName | null, s: string) => o.put(role, field, ...utf8(s));
  text("structure", null, "{");
  FIELDS.forEach((f, i) => {
    if (i > 0) text("structure", null, ",");
    text("name", f, JSON.stringify(f));
    text("structure", f, ":");
    if (f === "interests") {
      text("structure", f, "[");
      p.interests.forEach((s, j) => {
        if (j > 0) text("structure", f, ",");
        text("value", f, JSON.stringify(s));
      });
      text("structure", f, "]");
    } else text("value", f, JSON.stringify(p[f]));
  });
  text("structure", null, "}");
  return o.bytes;
}

function msgpackInt(v: number): number[] {
  if (v >= 0 && v < 128) return [v];
  if (v >= 0 && v < 256) return [0xcc, v];
  if (v >= 0 && v < 65536) return [0xcd, ...bigEndian(v, 2)];
  if (v >= 0 && v < 2 ** 32) return [0xce, ...bigEndian(v, 4)];
  if (v >= 0) return [0xcf, ...bigEndian(v, 8)];
  if (v >= -32) return [v & 0xff];
  return [0xd3, ...bigEndian(v, 8)];
}

function msgpackStr(o: Out, role: Role, field: FieldName, s: string) {
  const b = utf8(s);
  if (b.length < 32) o.put("length", field, 0xa0 | b.length);
  else if (b.length < 256) o.put("length", field, 0xd9, b.length);
  else o.put("length", field, 0xda, ...bigEndian(b.length, 2));
  o.put(role, field, ...b);
}

function msgpack(p: Person): Byte[] {
  const o = new Out();
  o.special("mapHeader", "structure", null, 0x80 | FIELDS.length);
  for (const f of FIELDS) {
    msgpackStr(o, "name", f, f);
    if (f === "userName") msgpackStr(o, "value", f, p.userName);
    if (f === "favoriteNumber") {
      const [head, ...rest] = msgpackInt(p.favoriteNumber);
      // A one-byte integer is its own value. Otherwise the first byte names the size.
      if (rest.length) {
        o.special("intMarker", "tag", f, head!);
        o.put("value", f, ...rest);
      } else o.put("value", f, head!);
    }
    if (f === "interests") {
      const n = p.interests.length;
      if (n < 16) o.put("length", f, 0x90 | n);
      else o.put("length", f, 0xdc, ...bigEndian(n, 2));
      for (const s of p.interests) msgpackStr(o, "value", f, s);
    }
  }
  return o.bytes;
}

const THRIFT_TYPE = { string: 11, i64: 10, list: 15 } as const;

function thriftBinary(p: Person): Byte[] {
  const o = new Out();
  const str = (f: FieldName, s: string) => {
    const b = utf8(s);
    o.put("length", f, ...bigEndian(b.length, 4));
    o.put("value", f, ...b);
  };
  const header = (f: FieldName, type: number) => o.put("tag", f, type, ...bigEndian(TAGS[f], 2));
  header("userName", THRIFT_TYPE.string);
  str("userName", p.userName);
  header("favoriteNumber", THRIFT_TYPE.i64);
  o.put("value", "favoriteNumber", ...bigEndian(p.favoriteNumber, 8));
  header("interests", THRIFT_TYPE.list);
  o.special("elementType", "tag", "interests", THRIFT_TYPE.string);
  o.put("length", "interests", ...bigEndian(p.interests.length, 4));
  for (const s of p.interests) str("interests", s);
  o.special("end", "structure", null, 0);
  return o.bytes;
}

const COMPACT_TYPE = { binary: 8, i64: 6, list: 9 } as const;

function thriftCompact(p: Person): Byte[] {
  const o = new Out();
  const str = (f: FieldName, s: string) => {
    const b = utf8(s);
    o.put("length", f, ...varint(b.length));
    o.put("value", f, ...b);
  };
  // Field number goes in as the difference from the previous one, packed with the type into one byte.
  let last = 0;
  const header = (f: FieldName, type: number) => {
    o.put("tag", f, ((TAGS[f] - last) << 4) | type);
    last = TAGS[f];
  };
  header("userName", COMPACT_TYPE.binary);
  str("userName", p.userName);
  header("favoriteNumber", COMPACT_TYPE.i64);
  o.put("value", "favoriteNumber", ...varint(zigzag(p.favoriteNumber)));
  header("interests", COMPACT_TYPE.list);
  const n = p.interests.length;
  if (n < 15) o.put("length", "interests", (n << 4) | COMPACT_TYPE.binary);
  else o.put("length", "interests", 0xf0 | COMPACT_TYPE.binary, ...varint(n));
  for (const s of p.interests) str("interests", s);
  o.special("end", "structure", null, 0);
  return o.bytes;
}

function protobuf(p: Person): Byte[] {
  const o = new Out();
  const key = (f: FieldName, wire: number) => o.put("tag", f, ...varint((TAGS[f] << 3) | wire));
  const str = (f: FieldName, s: string) => {
    const b = utf8(s);
    key(f, 2);
    o.put("length", f, ...varint(b.length));
    o.put("value", f, ...b);
  };
  str("userName", p.userName);
  key("favoriteNumber", 0);
  // int64 in Protocol Buffers is a plain varint, so a negative number takes ten bytes.
  o.put("value", "favoriteNumber", ...varint(BigInt.asUintN(64, BigInt(p.favoriteNumber))));
  // A repeated field is the same tag again for each item.
  for (const s of p.interests) str("interests", s);
  return o.bytes;
}

function avro(p: Person): Byte[] {
  const o = new Out();
  const str = (f: FieldName, s: string) => {
    const b = utf8(s);
    o.put("length", f, ...varint(zigzag(b.length)));
    o.put("value", f, ...b);
  };
  // No field names and no tags. The reader walks the schema in order to know what comes next.
  str("userName", p.userName);
  // favoriteNumber is a union of null and long. Branch 1 means long.
  o.special("branch", "tag", "favoriteNumber", Number(zigzag(1)));
  o.put("value", "favoriteNumber", ...varint(zigzag(p.favoriteNumber)));
  if (p.interests.length) {
    o.put("length", "interests", ...varint(zigzag(p.interests.length)));
    for (const s of p.interests) str("interests", s);
  }
  o.special("end", "structure", "interests", 0);
  return o.bytes;
}

const ENCODERS: Readonly<Record<FormatId, (p: Person) => Byte[]>> = { json, msgpack, thriftBinary, thriftCompact, protobuf, avro };

export const encode = (format: FormatId, p: Person): readonly Byte[] => ENCODERS[format](p);

/** Bytes per role, for a legend or a stacked bar. */
export function breakdown(bytes: readonly Byte[]): Record<Role, number> {
  const out: Record<Role, number> = { name: 0, tag: 0, length: 0, value: 0, structure: 0 };
  for (const b of bytes) out[b.role]++;
  return out;
}

/**
 * True when a byte is a character of text, so a view can draw the letter instead of hex. JSON is all text. The binary
 * formats store strings as text but numbers, tags and lengths as raw bits.
 */
export const isText = (format: FormatId, b: Byte) =>
  b.value >= 0x20 && b.value < 0x7f && (format === "json" || b.role === "name" || (b.role === "value" && b.field !== "favoriteNumber"));

export const hex = (v: number) => v.toString(16).padStart(2, "0");
