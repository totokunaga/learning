import { describe, expect, it } from "vitest";
import { GPUS, ridge } from "../shared/gpus";
import { idleInWarp, launch, owner, REAL_WARP } from "./grid";
import { attainable, fastest, intensity, layer, limitOf, vectorAdd, WIDTH } from "./roof";

describe("thread grid", () => {
  it("covers every element exactly once, and the extra threads do nothing", () => {
    const l = launch(20, 8);
    expect(l.blocks).toBe(3);
    expect(l.idle).toBe(4);
    const done = l.slots.filter((s) => s.active).map((s) => s.index);
    expect(done).toEqual([...Array(20).keys()]);
  });
  it("finds the thread for an element with blockIdx * blockDim + threadIdx", () => {
    expect(owner(13, 8)).toEqual({ block: 1, thread: 5 });
    const s = launch(20, 8).slots.find((x) => x.index === 13)!;
    expect([s.block, s.thread, s.warp]).toEqual([1, 5, 1]);
  });
  it("names the idle threads of a warp that is only partly used", () => {
    const at = (n: number, i: number) => launch(n, 8).slots.find((x) => x.index === i)!;
    expect(idleInWarp(at(21, 20), 21, 8)).toEqual([5, 7]);
    expect(idleInWarp(at(23, 20), 23, 8)).toEqual([7, 7]);
    expect(idleInWarp(at(20, 13), 20, 8)).toBeNull();
    expect(idleInWarp(at(24, 20), 24, 8)).toBeNull();
  });
  it("launches 3,907 blocks for the million numbers of the program, with 192 idle threads", () => {
    const l = launch(1_000_000, 256, REAL_WARP);
    expect(l.blocks).toBe(3907);
    expect(l.idle).toBe(192);
    expect(l.warpsPerBlock).toBe(8);
  });
});

describe("roofline", () => {
  const h100 = GPUS.h100;
  it("puts the ridge of an H100 near 295 FLOPs per byte", () => expect(ridge(h100)).toBeCloseTo(295.2, 0));
  it("leaves vector addition far below the roof, limited by memory", () => {
    const ai = intensity(vectorAdd(1e6));
    expect(ai).toBeCloseTo(1 / 12);
    expect(limitOf(h100, ai)).toBe("memory");
    expect(attainable(h100, ai) / h100.bf16TFLOPS).toBeLessThan(0.001);
  });
  it("moves a layer from memory-bound to compute-bound as more tokens share the weights", () => {
    expect(intensity(layer(WIDTH, 1))).toBeCloseTo(1, 2);
    expect(limitOf(h100, intensity(layer(WIDTH, 64)))).toBe("memory");
    expect(limitOf(h100, intensity(layer(WIDTH, 512)))).toBe("arithmetic");
    // One token costs about as long as reading the 33.6 MB of weights.
    expect(fastest(h100, layer(WIDTH, 1)) * 1e6).toBeCloseTo(10, 0);
  });
});
