import { describe, expect, it } from "vitest";
import { SIZE_OF, cString, encodeText, encodeValue, fromBytes, isAscii, parseNumber, stringCells, toBinary, toBytes, toHex } from "./logic";

describe("writing a 32-bit number", () => {
  it("puts the lowest byte first on a little-endian CPU, as in the quiz", () => {
    expect(toBytes(0x12345678, "little")).toEqual([0x78, 0x56, 0x34, 0x12]);
  });

  it("puts the highest byte first on a big-endian CPU", () => {
    expect(toBytes(0x12345678, "big")).toEqual([0x12, 0x34, 0x56, 0x78]);
  });

  it("carries into the next byte when the lowest byte passes 255", () => {
    expect(toBytes(255, "little")).toEqual([0xff, 0, 0, 0]);
    expect(toBytes(256, "little")).toEqual([0, 1, 0, 0]);
    expect(toBytes(2026, "big")).toEqual([0, 0, 0x07, 0xea]);
  });

  it("reads back the same number from either byte order", () => {
    for (const n of [0, 1, 255, 256, 2026, 0x12345678, 0xffffffff])
      for (const e of ["little", "big"] as const) expect(fromBytes(toBytes(n, e), e)).toBe(n);
  });

  it("accepts decimal or hex from 0 to 0xFFFFFFFF and rejects the rest", () => {
    expect(parseNumber("2026")).toBe(2026);
    expect(parseNumber(" 0x12345678 ")).toBe(0x12345678);
    expect(parseNumber("0XFF")).toBe(255);
    expect(parseNumber("4294967295")).toBe(0xffffffff);
    for (const bad of ["", "-1", "4294967296", "0x100000000", "1.5", "12abc", "0x"]) expect(parseNumber(bad)).toBeNull();
  });

  it("shows each byte as two hex digits and eight bits", () => {
    expect(toHex(0x7, 2)).toBe("0x07");
    expect(toHex(0x12345678, 8)).toBe("0x12345678");
    expect(toBinary(0xea)).toBe("11101010");
    expect(toBinary(1)).toBe("00000001");
  });
});

describe("writing text", () => {
  it("turns each ASCII character into one byte with its ASCII code", () => {
    expect(encodeText("Hi!").map((g) => g.bytes)).toEqual([[72], [105], [33]]);
    expect(encodeText("A 0").map((g) => g.bytes[0])).toEqual([65, 32, 48]);
  });

  it("ends a C string with a 0 byte", () => {
    expect(cString("Hi")).toEqual([72, 105, 0]);
    expect(cString("")).toEqual([0]);
  });

  it("lays the string out at consecutive addresses, ending in the terminator", () => {
    expect(stringCells("Hi", 200)).toEqual([
      { address: 200, byte: 72, char: "H", part: 0, of: 1 },
      { address: 201, byte: 105, char: "i", part: 0, of: 1 },
      { address: 202, byte: 0, char: null, part: 0, of: 1 },
    ]);
    const jp = stringCells("日", 200);
    expect(jp.map((c) => c.address)).toEqual([200, 201, 202, 203]);
    expect(jp.slice(0, 3).map((c) => [c.char, c.part, c.of])).toEqual([["日", 0, 3], ["日", 1, 3], ["日", 2, 3]]);
  });

  it("needs 3 bytes for a Japanese character, which ASCII does not have", () => {
    const [a] = encodeText("あ");
    expect(a!.bytes).toEqual([0xe3, 0x81, 0x82]);
    expect(isAscii(a!)).toBe(false);
    expect(cString("aあ")).toHaveLength(5);
  });
});

describe("sizes of C types on a 64-bit machine", () => {
  it("are 1, 4, 8, and 8 bytes", () => {
    expect(SIZE_OF).toEqual({ char: 1, int: 4, double: 8, pointer: 8 });
  });

  it("fills exactly that many bytes for each value", () => {
    expect(encodeValue("char", 65)).toEqual([0x41]);
    expect(encodeValue("int", 2026)).toEqual([0xea, 0x07, 0, 0]);
    expect(encodeValue("pointer", 0x7ffe_5c3a_1b20)).toEqual([0x20, 0x1b, 0x3a, 0x5c, 0xfe, 0x7f, 0, 0]);
    const d = encodeValue("double", 3.14);
    expect(d).toHaveLength(8);
    expect(new DataView(new Uint8Array(d).buffer).getFloat64(0, true)).toBe(3.14);
  });
});
