import { describe, expect, it } from "vitest";
import { ANA, CELEBRITY, RING, TWITTER_2012, fanOutWrites, followees, followers, post, read } from "./fanout";

describe("home timeline fan-out", () => {
  it("has everyone follow the celebrity and each ring user follow four people", () => {
    expect(followers(CELEBRITY)).toHaveLength(RING);
    for (let u = 1; u <= RING; u++) expect(new Set(followees(u)).size).toBe(4);
    expect(followers(ANA)).toHaveLength(3);
  });

  it("builds the timeline at read time: one write per post, one read per followed user", () => {
    expect(post("read", CELEBRITY).writes).toBe(1);
    expect(read("read", 5).reads).toBe(4);
  });

  it("fans out at write time: one write per follower, one read per timeline", () => {
    expect(post("write", CELEBRITY).writes).toBe(RING);
    expect(post("write", ANA).writes).toBe(3);
    expect(read("write", 5).reads).toBe(1);
  });

  it("keeps celebrity posts out of fan-out in the hybrid approach", () => {
    expect(post("hybrid", CELEBRITY).writes).toBe(1);
    expect(post("hybrid", ANA).writes).toBe(3);
    expect(read("hybrid", 5)).toMatchObject({ reads: 2, hops: [{ from: CELEBRITY, to: 5, kind: "fetch" }] });
  });

  it("matches the book's 345k timeline writes per second", () => {
    expect(fanOutWrites(TWITTER_2012.postsPerSecond, TWITTER_2012.averageFollowers)).toBe(345_000);
  });
});
