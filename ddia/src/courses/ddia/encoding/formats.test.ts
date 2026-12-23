import { describe, expect, it } from "vitest";
import { BOOK_PERSON, FORMATS, breakdown, encode, hex, varint, zigzag, type FormatId } from "./formats";

const hexOf = (f: FormatId) => encode(f, BOOK_PERSON).map((b) => hex(b.value)).join(" ");

describe("the book's record", () => {
  it("takes the sizes in DDIA pp. 116-122", () => {
    const sizes = Object.fromEntries(FORMATS.map((f) => [f, encode(f, BOOK_PERSON).length]));
    expect(sizes).toEqual({ json: 81, msgpack: 66, thriftBinary: 59, thriftCompact: 34, protobuf: 33, avro: 32 });
  });

  it("matches JSON.stringify byte for byte", () => {
    const text = new TextDecoder().decode(new Uint8Array(encode("json", BOOK_PERSON).map((b) => b.value)));
    expect(text).toBe(JSON.stringify(BOOK_PERSON));
  });

  it("starts each binary format the way the book's figures show", () => {
    expect(hexOf("msgpack").startsWith("83 a8 75 73 65 72 4e 61 6d 65 a6 4d 61 72 74 69 6e ae")).toBe(true);
    expect(hexOf("thriftBinary").startsWith("0b 00 01 00 00 00 06 4d 61 72 74 69 6e 0a 00 02")).toBe(true);
    expect(hexOf("thriftCompact").startsWith("18 06 4d 61 72 74 69 6e 16 f2 14 19 28 0b")).toBe(true);
    expect(hexOf("protobuf").startsWith("0a 06 4d 61 72 74 69 6e 10 b9 0a 1a 0b")).toBe(true);
    expect(hexOf("avro").startsWith("0c 4d 61 72 74 69 6e 02 f2 14 04 16")).toBe(true);
  });

  it("spends JSON's bytes mostly on field names and punctuation", () => {
    const b = breakdown(encode("json", BOOK_PERSON));
    expect(b.name + b.structure).toBeGreaterThan(b.value);
    expect(breakdown(encode("protobuf", BOOK_PERSON)).name).toBe(0);
    expect(breakdown(encode("avro", BOOK_PERSON)).name).toBe(0);
  });
});

describe("variable-length integers", () => {
  it("uses one byte below 128 and two for 1337", () => {
    expect(varint(127)).toEqual([0x7f]);
    expect(varint(1337)).toEqual([0xb9, 0x0a]);
    expect(Number(zigzag(-1))).toBe(1);
    expect(Number(zigzag(1337))).toBe(2674);
  });

  it("grows the record as the number grows, except in fixed-width Thrift Binary", () => {
    const small = { ...BOOK_PERSON, favoriteNumber: 7 };
    const big = { ...BOOK_PERSON, favoriteNumber: 10_000_000_000 };
    expect(encode("protobuf", big).length).toBeGreaterThan(encode("protobuf", small).length);
    expect(encode("thriftBinary", big).length).toBe(encode("thriftBinary", small).length);
  });
});
