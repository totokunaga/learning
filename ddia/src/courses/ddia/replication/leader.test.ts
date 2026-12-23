import { describe, expect, it } from "vitest";
import {
  CLIENT_MS,
  MAX_WRITES,
  NODES,
  TIMEOUT_MS,
  advance,
  blockers,
  busy,
  create,
  crashLeader,
  lag,
  linkMs,
  lost,
  setLink,
  setMode,
  write,
  type Sim,
} from "./leader";

const settle = (s: Sim) => {
  while (busy(s)) s = advance(s, 50);
  return s;
};
const allAsync = (s: Sim) => setMode(s, 1, "async");

describe("single-leader replication", () => {
  it("copies every write to every follower in the leader's order", () => {
    let s = create();
    for (let i = 0; i < 5; i++) s = advance(write(s), 100);
    s = settle(s);
    expect(s.nodes.map((n) => n.log)).toEqual([[1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]]);
    expect(NODES.map((id) => lag(s, id))).toEqual([0, 0, 0]);
  });

  it("a synchronous follower adds a round trip to it before the client hears back", () => {
    const sync = settle(write(create()));
    expect(sync.confirmed).toEqual([{ write: 1, ms: 2 * CLIENT_MS + 2 * linkMs(0, 1) }]);
    const async = settle(write(allAsync(create())));
    expect(async.confirmed).toEqual([{ write: 1, ms: 2 * CLIENT_MS }]);
  });

  it("an asynchronous follower can be behind when the client already has its answer", () => {
    let s = write(allAsync(create()));
    s = advance(s, 2 * CLIENT_MS);
    expect(s.confirmed.map((c) => c.write)).toEqual([1]);
    expect(lag(s, 2)).toBe(1);
  });

  it("a synchronous follower that cannot be reached stops every write until it is made asynchronous", () => {
    let s = setLink(create(), 1, false);
    s = advance(write(s), 10_000);
    expect(s.confirmed).toEqual([]);
    expect(blockers(s)).toEqual([1]);
    s = settle(setMode(s, 1, "async"));
    expect(s.confirmed.map((c) => c.write)).toEqual([1]);
  });

  it("a follower whose link comes back catches up on everything it missed", () => {
    let s = setLink(allAsync(create()), 2, false);
    for (let i = 0; i < 4; i++) s = advance(write(s), 100);
    s = settle(s);
    expect(lag(s, 2)).toBe(4);
    s = settle(setLink(s, 2, true));
    expect(s.nodes[2]!.log).toEqual([1, 2, 3, 4]);
    expect(lag(s, 2)).toBe(0);
  });

  it("failover waits for the timeout and promotes the follower with the most writes", () => {
    let s = settle(write(allAsync(create())));
    s = setLink(s, 2, false);
    s = settle(write(s));
    s = crashLeader(s);
    expect(s.leader).toBeNull();
    s = advance(s, TIMEOUT_MS - 1);
    expect(s.leader).toBeNull();
    s = advance(s, 1);
    expect(s.leader).toBe(1);
  });

  it("with only asynchronous followers, a crash can lose writes the client was told succeeded", () => {
    let s = allAsync(create());
    s = settle(write(s));
    s = setLink(setLink(s, 1, false), 2, false);
    s = settle(write(write(s)));
    expect(s.confirmed.map((c) => c.write)).toEqual([1, 2, 3]);
    s = setLink(crashLeader(s), 1, true);
    s = settle(s);
    expect(s.leader).toBe(1);
    expect(lost(s)).toEqual([2, 3]);
  });

  it("when the crashed leader had a synchronous follower, no confirmed write is lost", () => {
    for (let seed = 1; seed <= 40; seed++) {
      let s = create();
      let x = seed;
      const rand = () => (x = (x * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
      for (let step = 0; step < 30; step++) {
        const r = rand();
        if (r < 0.5) s = write(s);
        else if (r < 0.7) s = setLink(s, 2, !s.nodes[2]!.linked);
        else if (r < 0.75 && s.leader === 0) s = crashLeader(s);
        s = advance(s, Math.floor(rand() * 900));
      }
      s = settle(s);
      if (s.leader !== null) expect(lost(s), `seed ${seed}`).toEqual([]);
      if (s.leader !== null)
        for (const id of NODES) {
          const log = s.nodes[id]!.log;
          if (s.nodes[id]!.up) expect(s.nodes[s.leader]!.log.slice(0, log.length), `seed ${seed}`).toEqual(log);
        }
    }
  });

  it("a follower that has writes the new leader lacks drops them when it reconnects", () => {
    let s = allAsync(create());
    s = setLink(s, 1, false);
    s = settle(write(write(s)));
    s = setLink(s, 2, false);
    s = setLink(crashLeader(s), 1, true);
    s = settle(s);
    expect(s.leader).toBe(1);
    expect(s.nodes[2]!.log).toEqual([1, 2]);
    s = settle(setLink(s, 2, true));
    expect(s.nodes[2]!.log).toEqual([]);
    s = settle(write(s));
    expect(s.nodes[2]!.log).toEqual(s.nodes[1]!.log);
  });

  it("writes stop at the log's capacity", () => {
    let s = allAsync(create());
    for (let i = 0; i < MAX_WRITES + 3; i++) s = settle(write(s));
    expect(s.nodes[0]!.log).toHaveLength(MAX_WRITES);
  });

  it("writes in flight to a crashed leader fail instead of succeeding", () => {
    let s = write(create());
    s = settle(crashLeader(s));
    expect(s.failed).toEqual([1]);
    expect(s.confirmed).toEqual([]);
  });
});
