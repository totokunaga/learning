import { describe, expect, it } from "vitest";
import { ackChoices, handshake } from "./handshake";
import { PAGE_HTML } from "../shared/trip";
import { PAGE_PIECES, simulate, snapshot, utf8Length, type NetEvent } from "./lossy";
import { agree, powMod, toyCipher } from "./tls";

describe("three-way handshake", () => {
  it("acknowledges each starting number plus one, and ends with both sides established", () => {
    const steps = handshake(1000, 5000);
    expect(steps.map((s) => s.segment && [s.segment.flag, s.segment.seq, s.segment.ack])).toEqual([
      null,
      ["SYN", 1000, null],
      ["SYN-ACK", 5000, 1001],
      ["ACK", 1001, 5001],
    ]);
    expect(steps.at(-1)).toMatchObject({ phone: "ESTABLISHED", server: "ESTABLISHED" });
    expect(steps[0]).toMatchObject({ phone: "CLOSED", server: "LISTEN" });
  });

  it("wraps around at 2^32", () => {
    const steps = handshake(4294967295, 7);
    expect(steps[2]!.segment!.ack).toBe(0);
    expect(steps[3]!.segment!.seq).toBe(0);
  });

  it("offers three different guesses, one of them right", () => {
    const steps = handshake(1000, 5000);
    expect(ackChoices(steps[1]!, steps[0]!)).toBeNull();
    expect(ackChoices(steps[2]!, steps[1]!)).toEqual([1000, 1001, 5000]);
    expect(ackChoices(steps[3]!, steps[2]!)).toEqual([1001, 5000, 5001]);
  });
});

const PIECES = PAGE_PIECES.map(utf8Length);
const TOTAL = 119;

it("cuts the page into four pieces that add up to all 119 bytes", () => {
  expect(PAGE_PIECES.join("")).toBe(PAGE_HTML);
  expect(PIECES).toEqual([23, 34, 23, 39]);
});
const of = <K extends NetEvent["kind"]>(events: readonly NetEvent[], kind: K) =>
  events.filter((e): e is Extract<NetEvent, { kind: K }> => e.kind === kind);

describe("lossy line", () => {
  it("delivers everything in order with no resends when nothing is lost", () => {
    const events = simulate(PIECES, []);
    expect(of(events, "timeout")).toEqual([]);
    expect(of(events, "send").filter((s) => s.resend)).toEqual([]);
    expect(of(events, "arrive").map((a) => a.ack)).toEqual([23, 57, 80, 119]);
    const end = snapshot(PIECES, events, 1000);
    expect(end).toMatchObject({ done: true, rcvNext: TOTAL, sent: 4, resent: 0, timerLeft: null });
    expect(end.phone).toEqual(["delivered", "delivered", "delivered", "delivered"]);
  });

  it("holds later pieces, repeats the ACK for the gap, then resends after a timeout", () => {
    const events = simulate(PIECES, [{ tx: "1.0", at: 3 }]);
    const arrivals = of(events, "arrive");
    expect(arrivals.map((a) => [a.piece, a.state, a.ack])).toEqual([
      [0, "in-order", 23],
      [2, "held", 23],
      [3, "held", 23],
      [1, "in-order", 119],
    ]);
    expect(of(events, "timeout").map((e) => e.piece)).toEqual([1]);
    expect(of(events, "send").filter((s) => s.resend).map((s) => s.tx)).toEqual(["1.1"]);

    const waiting = snapshot(PIECES, events, 10);
    expect(waiting.phone).toEqual(["delivered", "missing", "held", "held"]);
    expect(waiting.rcvNext).toBe(23);
    expect(snapshot(PIECES, events, 1000)).toMatchObject({ done: true, rcvNext: TOTAL, sent: 5, resent: 1 });
  });

  it("keeps trying when the resend is lost too", () => {
    const first = simulate(PIECES, [{ tx: "1.0", at: 3 }]);
    const resend = of(first, "send").find((s) => s.tx === "1.1")!;
    const events = simulate(PIECES, [{ tx: "1.0", at: 3 }, { tx: "1.1", at: resend.t + 1 }]);
    expect(of(events, "timeout").map((e) => e.piece)).toEqual([1, 1]);
    expect(snapshot(PIECES, events, 1000)).toMatchObject({ done: true, rcvNext: TOTAL, resent: 2 });
  });

  it("never lets the ACK number go down, whatever is lost", () => {
    const drops = [
      { tx: "0.0", at: 2 },
      { tx: "2.0", at: 4 },
      { tx: "3.0", at: 6 },
    ] as const;
    const acks = of(simulate(PIECES, drops), "acked").map((a) => a.ack);
    expect(acks.at(-1)).toBe(TOTAL);
    acks.forEach((a, i) => expect(a).toBeGreaterThanOrEqual(acks[i - 1] ?? 0));
  });

  it("ignores a click that misses the piece's time on the line", () => {
    expect(simulate(PIECES, [{ tx: "1.0", at: 20 }])).toEqual(simulate(PIECES, []));
  });
});

describe("toy key agreement and cipher", () => {
  it("matches the textbook example: secrets 4 and 3 give the shared key 18", () => {
    expect(agree(4, 3)).toEqual({ phonePublic: 4, serverPublic: 10, phoneKey: 18, serverKey: 18 });
  });

  it("gives both sides the same key for every phone secret", () => {
    for (let a = 2; a <= 21; a++) {
      const k = agree(a);
      expect(k.phoneKey).toBe(k.serverKey);
    }
  });

  it("computes powers modulo p", () => {
    expect(powMod(5, 22, 23)).toBe(1);
    expect(powMod(10, 4, 23)).toBe(18);
  });

  it("scrambles the bytes and the same key unscrambles them", () => {
    const plain = new TextEncoder().encode("GET /hello.html HTTP/1.1");
    const secret = toyCipher(plain, 18);
    expect(secret).toHaveLength(plain.length);
    expect([...secret]).not.toEqual([...plain]);
    expect(new TextDecoder().decode(toyCipher(secret, 18))).toBe("GET /hello.html HTTP/1.1");
    expect([...toyCipher(plain, 17)]).not.toEqual([...secret]);
  });
});
