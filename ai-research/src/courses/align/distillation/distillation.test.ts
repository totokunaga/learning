import { describe, expect, it } from "vitest";
import { accuracy, bits, GUESSES, LEFT_OUT, PER_CLASS, size, soften, STUDENT, TEACHER, trainStudent, trainTeacher, transferSet } from "./distill";

describe("temperature", () => {
  it("leaves the car almost certain at T = 1, with the truck too small to see", () => {
    const p = soften(1);
    expect(p[0]).toBeGreaterThan(0.99);
    expect(p[1]).toBeLessThan(0.01);
  });
  it("spreads the guess as T grows, and never changes its order", () => {
    const temps = [0.5, 1, 2, 4, 8, 10];
    const spreads = temps.map((t) => bits(soften(t)));
    spreads.slice(1).forEach((b, i) => expect(b).toBeGreaterThan(spreads[i]!));
    for (const t of temps) {
      const p = soften(t);
      p.slice(1).forEach((x, i) => expect(x).toBeLessThan(p[i]!));
    }
    expect(soften(5)[1]).toBeGreaterThan(0.1);
    expect(bits(soften(1000))).toBeCloseTo(Math.log2(GUESSES.length), 2);
  });
});

describe("a student learns from a teacher", () => {
  const teacher = trainTeacher();
  it("has a teacher eight times bigger that gets most test points right", () => {
    expect(Math.round(size(TEACHER) / size(STUDENT))).toBe(8);
    expect(accuracy(teacher)).toBeGreaterThan(0.8);
  });
  it("does better from soft targets than from hard labels with few points", () => {
    for (const n of PER_CLASS) {
      const set = transferSet(n, false);
      const [hard, soft] = [trainStudent(teacher, set, "hard"), trainStudent(teacher, set, "soft")];
      expect(accuracy(soft)).toBeGreaterThan(accuracy(hard) + 0.02);
      expect(accuracy(soft)).toBeGreaterThan(accuracy(teacher) - 0.04);
    }
  });
  it("never answers the left-out class from hard labels, but finds it from soft targets", () => {
    for (const n of PER_CLASS) {
      const set = transferSet(n, true);
      expect(set.some((p) => p.y === LEFT_OUT)).toBe(false);
      expect(accuracy(trainStudent(teacher, set, "hard"), LEFT_OUT)).toBe(0);
      expect(accuracy(trainStudent(teacher, set, "soft"), LEFT_OUT)).toBeGreaterThan(0.6);
    }
  });
});
