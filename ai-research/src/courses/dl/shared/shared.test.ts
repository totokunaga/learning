import { describe, expect, it } from "vitest";
import { backward, copyNet, descend, forward, makeNet, predict, zeroGrads, type Act } from "./net";

describe("the shared network", () => {
  const x = [0.7, -1.2];
  const target = 0.4;
  const lossOf = (net: ReturnType<typeof makeNet>) => (predict(net, x)[0]! - target) ** 2;

  it.each<[Act, boolean]>([["relu", false], ["tanh", false], ["sigmoid", true], ["tanh", true]])("finds the same gradient as nudging each weight (%s, skip %s)", (act, skip) => {
    const net = makeNet([2, 3, 3, 1], act, 5, { skip });
    const grads = zeroGrads(net);
    const trace = forward(net, x);
    backward(net, trace, [2 * (trace.a[3]![0]! - target)], grads);
    net.forEach((l, i) => {
      for (const part of ["w", "b"] as const)
        l[part].forEach((_, k) => {
          const h = 1e-5;
          const up = copyNet(net);
          const down = copyNet(net);
          up[i]![part][k]! += h;
          down[i]![part][k]! -= h;
          expect(grads[i]![part][k]).toBeCloseTo((lossOf(up) - lossOf(down)) / (2 * h), 6);
        });
    });
  });

  it("lowers the loss when it steps against the gradient", () => {
    const net = makeNet([2, 4, 1], "tanh", 2);
    const before = lossOf(net);
    for (let i = 0; i < 50; i++) {
      const grads = zeroGrads(net);
      const trace = forward(net, x);
      backward(net, trace, [2 * (trace.a[2]![0]! - target)], grads);
      descend(net, grads, 0.05);
    }
    expect(lossOf(net)).toBeLessThan(before / 100);
  });
});
