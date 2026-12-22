import { describe, expect, it } from "vitest";
import { BREAKER, CLOSED, call, replay, stateAt } from "./breaker";
import { POLICIES, SIM, allServedAt, delay, rng, simulate, topples } from "./retry";

const SEEDS = [1, 2, 3, 7, 42, 2024];

describe("the retry storm", () => {
  it("is the same run every time for the same seed", () => {
    for (const p of POLICIES) expect(simulate(p, 5)).toEqual(simulate(p, 5));
  });

  it("never loses or invents a client", () => {
    for (const p of POLICIES)
      for (const seed of SEEDS) {
        let served = 0;
        for (const f of simulate(p, seed)) {
          served += f.served;
          expect(served + f.waiting).toBe(SIM.clients);
          expect(f.served).toBeLessThanOrEqual(SIM.capacity);
        }
      }
  });

  it("retrying immediately knocks the recovered server over again and again, so nobody is ever served", () => {
    const frames = simulate("immediate", 1);
    expect(allServedAt(frames)).toBeNull();
    expect(frames.at(-1)!.waiting).toBe(SIM.clients);
    expect(topples(frames)).toBeGreaterThan(5);
  });

  it("a fixed delay keeps every client in step, so the retries arrive as one wave every few seconds", () => {
    const frames = simulate("fixed", 1);
    for (const f of frames) {
      if (f.t % SIM.fixedDelay === 0) expect(f.arrivals).toBe(SIM.clients);
      else expect(f.arrivals).toBe(0);
    }
    expect(allServedAt(frames)).toBeNull();
  });

  it("backoff with jitter keeps the load under capacity after recovery, so every client is served", () => {
    for (const seed of SEEDS) {
      const frames = simulate("backoff", seed);
      expect(topples(frames)).toBe(0);
      const after = frames.filter((f) => f.t >= SIM.outage);
      expect(Math.max(...after.map((f) => f.arrivals))).toBeLessThanOrEqual(SIM.capacity);
      expect(allServedAt(frames)).not.toBeNull();
      expect(allServedAt(frames)!).toBeLessThan(SIM.seconds);
    }
  });

  it("the longest backoff wait doubles with each failure, up to the cap", () => {
    const top = () => 0.999999;
    expect([1, 2, 3, 4, 5, 6, 7].map((a) => delay("backoff", a, top))).toEqual([2, 4, 8, 16, 32, 32, 32]);
    const low = () => 0;
    expect(delay("backoff", 6, low)).toBe(1);
  });

  it("the random generator stays in [0, 1)", () => {
    const r = rng(9);
    for (let i = 0; i < 1000; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe("the circuit breaker", () => {
  const down = (n: number) => Array.from({ length: n }, () => false);
  const up = (n: number) => Array.from({ length: n }, () => true);

  it(`opens after ${BREAKER.threshold} failures in a row`, () => {
    const calls = replay(down(BREAKER.threshold + 1));
    expect(calls.map((c) => c.from)).toEqual(["closed", "closed", "closed", "open"]);
    expect(calls.at(-1)!.outcome).toBe("short-circuit");
  });

  it("a success in between resets the count", () => {
    const calls = replay([false, false, true, false, false]);
    expect(calls.every((c) => c.from === "closed")).toBe(true);
  });

  it("while open, calls fail at once and never reach the service", () => {
    const b = replay(down(BREAKER.threshold)).at(-1)!.next;
    expect(b.state).toBe("open");
    for (let t = 3; t < 3 + BREAKER.cooldown - 1; t++) {
      const c = call(b, t, true);
      expect(c).toMatchObject({ from: "open", outcome: "short-circuit", reached: false });
    }
  });

  it("after the cooldown it lets one trial call through, which closes it if the service is back", () => {
    const opened = replay(down(BREAKER.threshold)).at(-1)!.next;
    const at = BREAKER.threshold - 1 + BREAKER.cooldown;
    expect(stateAt(opened, at)).toBe("half-open");
    const trial = call(opened, at, true);
    expect(trial).toMatchObject({ from: "half-open", outcome: "ok", next: CLOSED });
  });

  it("a failed trial opens it again for another cooldown", () => {
    const opened = replay(down(BREAKER.threshold)).at(-1)!.next;
    const at = BREAKER.threshold - 1 + BREAKER.cooldown;
    const trial = call(opened, at, false);
    expect(trial.next).toEqual({ state: "open", openedAt: at });
    expect(stateAt(trial.next, at + 1)).toBe("open");
  });

  it("during a long outage, only the first failures and one trial per cooldown reach the broken service", () => {
    const seconds = 60;
    const reached = replay(down(seconds)).filter((c) => c.reached).length;
    expect(reached).toBe(BREAKER.threshold + Math.floor((seconds - BREAKER.threshold) / BREAKER.cooldown));
    expect(reached).toBeLessThan(seconds / 4);
  });

  it("when the service heals, the breaker closes within one cooldown and every call succeeds again", () => {
    const calls = replay([...down(10), ...up(10)]);
    const firstOk = calls.findIndex((c) => c.outcome === "ok");
    expect(firstOk - 10).toBeLessThan(BREAKER.cooldown);
    expect(calls.slice(firstOk).every((c) => c.outcome === "ok")).toBe(true);
  });
});
