import { describe, expect, it } from "vitest";
import { nines, parallel, series } from "../shared/availability";
import { percentText } from "../shared/format";
import { healthCheck, makeLb, send, setChecks, setUp, type Lb, type Mode } from "./lb";
import { allDown, downHours, fleet } from "./spares";

function run(lb: Lb, mode: Mode, requests: number) {
  const to: (number | null)[] = [];
  let failed = 0;
  for (let i = 0; i < requests; i++) {
    const s = send(lb, mode);
    lb = s.lb;
    to.push(s.to);
    if (!s.ok) failed++;
  }
  return { lb, to, failed };
}

describe("a load balancer in front of three servers", () => {
  it("takes turns across all servers while they are healthy", () => {
    const { to, failed } = run(makeLb(3, true), "active-active", 6);
    expect(to).toEqual([0, 1, 2, 0, 1, 2]);
    expect(failed).toBe(0);
  });

  it("without health checks, keeps sending a third of the requests to a crashed server", () => {
    const lb = setUp(makeLb(3, false), 1, false);
    expect(run(healthCheck(lb), "active-active", 30).failed).toBe(10);
  });

  it("with health checks, requests fail only until the next check, then route around the crash", () => {
    const crashed = setUp(makeLb(3, true), 1, false);
    expect(run(crashed, "active-active", 3).failed).toBe(1);
    const after = run(healthCheck(crashed), "active-active", 30);
    expect(after.failed).toBe(0);
    expect(after.to).not.toContain(1);
  });

  it("a restarted server gets requests again only after it passes a check", () => {
    const out = healthCheck(setUp(makeLb(3, true), 2, false));
    const back = setUp(out, 2, true);
    expect(run(back, "active-active", 6).to).not.toContain(2);
    expect(run(healthCheck(back), "active-active", 6).to).toContain(2);
  });

  it("turning health checks off puts every server back in rotation, dead or not", () => {
    const out = healthCheck(setUp(makeLb(3, true), 0, false));
    expect(setChecks(out, false).inRotation).toEqual([true, true, true]);
  });

  it("active-passive sends everything to the primary, and fails over to the standby after a check", () => {
    const lb = makeLb(3, true);
    expect(run(lb, "active-passive", 5).to).toEqual([0, 0, 0, 0, 0]);
    const failedOver = healthCheck(setUp(lb, 0, false));
    expect(run(failedOver, "active-passive", 5)).toMatchObject({ to: [1, 1, 1, 1, 1], failed: 0 });
  });

  it("when every server is down, health checks cannot help", () => {
    let lb = makeLb(2, true);
    lb = healthCheck(setUp(setUp(lb, 0, false), 1, false));
    expect(run(lb, "active-active", 4)).toMatchObject({ to: [null, null, null, null], failed: 4 });
  });
});

describe("spare servers", () => {
  it("the quiz's two 99% servers give 99.99%", () => {
    expect(percentText(parallel([0.99, 0.99]))).toBe("99.99%");
  });

  it("each 99% spare adds two nines", () => {
    expect(nines(parallel([0.99]))).toBeCloseTo(2);
    expect(nines(parallel([0.99, 0.99, 0.99]))).toBeCloseTo(6);
  });

  it("no number of servers beats the one load balancer in front of them", () => {
    for (const n of [1, 2, 3, 5]) expect(series([0.99, parallel(Array(n).fill(0.9))])).toBeLessThan(0.99);
  });

  it("each machine's record has exactly the downtime its availability allows", () => {
    for (const a of [0.9, 0.95, 0.99]) expect(downHours(a, 100, 7).filter(Boolean).length).toBe(Math.round((1 - a) * 100));
  });

  it("the service is down only in hours when every machine is down", () => {
    const rows = fleet(3, 0.5, 100, 3);
    allDown(rows).forEach((down, h) => expect(down).toBe(rows.every((r) => r[h])));
  });

  it("adding a spare never adds a down hour", () => {
    for (let n = 1; n < 5; n++) {
      const before = allDown(fleet(n, 0.8, 100, 11));
      const after = allDown(fleet(n + 1, 0.8, 100, 11));
      after.forEach((down, h) => down && expect(before[h]).toBe(true));
    }
  });
});
