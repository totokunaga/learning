import { describe, expect, it } from "vitest";
import { aView, bStateAt, FATES, NORMAL_REPLY_MS, positionAt, simulate } from "./request";

describe("a request into the dark", () => {
  it("gets a reply after one round trip when nothing goes wrong", () => {
    const t = simulate("ok", 400);
    expect(t.seen).toBe("reply");
    expect(t.replyAt).toBe(NORMAL_REPLY_MS);
    expect(t.replyAt).toBe(250);
  });

  it("looks the same to A for every failure: silence until the timeout", () => {
    const views = FATES.filter((f) => f !== "ok").map((f) => aView(simulate(f, 400)));
    for (const v of views) expect(v).toEqual({ seen: "timeout", at: 400 });
  });

  it("lets a longer timeout catch the slow replies, but never the lost ones", () => {
    const late = (["requestQueued", "paused", "replyDelayed"] as const).map((f) => simulate(f, 900));
    for (const t of late) expect(t.seen).toBe("reply");
    const gone = (["requestLost", "crashed", "replyLost"] as const).map((f) => simulate(f, 900));
    for (const t of gone) expect(t.seen).toBe("timeout");
  });

  it("can time out on a healthy node whose reply is just slower than the timeout", () => {
    const t = simulate("ok", 200);
    expect(t.seen).toBe("timeout");
    expect(t.handledAt).not.toBeNull();
    expect(t.replyAt).toBeGreaterThan(t.timeoutMs);
  });

  it("has B do the work in every fate except a lost request or a crash", () => {
    const did = FATES.filter((f) => simulate(f, 400).handledAt !== null);
    expect(did).toEqual(["ok", "requestQueued", "paused", "replyLost", "replyDelayed"]);
  });

  it("moves packets forward along the wire and keeps them between the two nodes", () => {
    for (const f of FATES)
      for (const p of simulate(f, 400).packets) {
        let prev = -1;
        for (let ms = p.keys[0]![0]; ms <= p.keys.at(-1)![0]; ms += 5) {
          const at = positionAt(p, ms)!;
          expect(at).toBeGreaterThanOrEqual(prev);
          expect(at).toBeLessThanOrEqual(1);
          prev = at;
        }
      }
  });

  it("shows B paused while the request waits, then working", () => {
    const t = simulate("paused", 400);
    expect(bStateAt(t, 50)).toBe("idle");
    expect(bStateAt(t, 300)).toBe("paused");
    expect(bStateAt(t, t.handledAt! + 1)).toBe("working");
    expect(bStateAt(simulate("crashed", 400), 300)).toBe("down");
  });

  it("runs past both the timeout and a late reply, so the student sees both", () => {
    const t = simulate("replyDelayed", 300);
    expect(t.endMs).toBeGreaterThan(t.replyAt!);
    expect(t.endMs).toBeGreaterThan(t.timeoutMs);
  });
});
