import { describe, expect, it } from "vitest";
import { encapsulate, fieldsOf, REQUEST, REQUEST_BYTES } from "./layers";
import { arrivalOrder, isWhole, MSS, reassemble, split } from "./split";

describe("encapsulate", () => {
  const layers = encapsulate(REQUEST_BYTES);

  it("counts the trip's request as 51 bytes", () => {
    expect(REQUEST).toBe("GET /hello.html HTTP/1.1\r\nHost: www.example.com\r\n\r\n");
    expect(REQUEST_BYTES).toBe(51);
  });

  it("adds each layer's minimum header and trailer to everything inside it", () => {
    expect(layers.map((l) => [l.id, l.size])).toEqual([
      ["http", 51],
      ["tls", 73],
      ["tcp", 93],
      ["ip", 113],
      ["wifi", 141],
    ]);
  });

  it("writes the server's address in the IP header and only ports in the TCP header", () => {
    const f = fieldsOf(layers);
    expect(f.ip.find((x) => x.key === "dstIp")?.value).toBe("203.0.113.80");
    expect(f.ip.find((x) => x.key === "ipLength")?.value).toBe("113");
    expect(f.tcp.find((x) => x.key === "dstPort")?.value).toBe("443");
    expect(f.tcp.some((x) => x.value.includes("203.0.113.80"))).toBe(false);
  });
});

describe("split and reassemble", () => {
  it("leaves 1,460 bytes of data in a 1,500-byte packet", () => {
    expect(MSS).toBe(1460);
  });

  it("cuts 8,000 bytes into five full segments and one of 700 bytes", () => {
    const s = split(8000, MSS);
    expect(s.map((x) => x.length)).toEqual([1460, 1460, 1460, 1460, 1460, 700]);
    expect(s.map((x) => x.seq)).toEqual([0, 1460, 2920, 4380, 5840, 7300]);
  });

  it("fits a file of exactly one segment in one packet", () => {
    expect(split(1460, MSS)).toHaveLength(1);
    expect(split(1461, MSS)).toHaveLength(2);
  });

  it("mixes the order on the way and restores it by sequence number", () => {
    const sent = split(12000, MSS);
    const arrived = arrivalOrder(sent, 3);
    expect(isWhole(arrived, 12000)).toBe(false);
    expect(new Set(arrived)).toEqual(new Set(sent));
    expect(reassemble(arrived)).toEqual(sent);
    expect(isWhole(reassemble(arrived), 12000)).toBe(true);
  });

  it("never delivers the segments in the order they left", () => {
    const sent = split(3000, MSS);
    for (let seed = 1; seed <= 50; seed++) expect(isWhole(arrivalOrder(sent, seed), 3000)).toBe(false);
  });

  it("gives the same arrival order for the same seed", () => {
    const sent = split(9000, MSS);
    expect(arrivalOrder(sent, 42)).toEqual(arrivalOrder(sent, 42));
  });

  it("notices a missing segment", () => {
    const sent = split(5000, MSS);
    expect(isWhole(sent.filter((s) => s.n !== 2), 5000)).toBe(false);
  });
});
