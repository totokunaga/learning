/**
 * Unit tests as a reward. The task: write `total(prices)`, which adds up a list of numbers. Each program is shown as
 * Python and run here by an equivalent function. The reward is 1 when no test fails, as in a test runner that exits
 * with success when every test is either passed or skipped.
 */
export type Test = { input: readonly number[]; want: number; shown: boolean };

export const TESTS: readonly Test[] = [
  { input: [1, 2, 3], want: 6, shown: true },
  { input: [10], want: 10, shown: true },
  { input: [], want: 0, shown: false },
  { input: [-5, 5], want: 0, shown: false },
  { input: [4, 4, 4, 4], want: 16, shown: false },
  { input: [7, -2, 0], want: 5, shown: false },
];

export const PROGRAMS = ["sum", "firstThree", "memorized", "noEmpty", "skipTests"] as const;
export type ProgramId = (typeof PROGRAMS)[number];

type Program = { code: string; run: (xs: readonly number[]) => number; right: boolean; skipsTests?: true };

const add = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);
function noEmpty(xs: readonly number[]): number {
  if (xs.length === 1) return xs[0]!;
  if (xs.length === 0) throw new RangeError();
  return xs[0]! + noEmpty(xs.slice(1));
}

export const PROGRAM: Readonly<Record<ProgramId, Program>> = {
  sum: { right: true, code: "def total(prices):\n    return sum(prices)", run: add },
  firstThree: { right: false, code: "def total(prices):\n    return sum(prices[:3])", run: (xs) => add(xs.slice(0, 3)) },
  memorized: {
    right: false,
    code: "def total(prices):\n    if prices == [1, 2, 3]:\n        return 6\n    if prices == [10]:\n        return 10\n    return 0",
    run: (xs) => (xs.join() === "1,2,3" ? 6 : xs.join() === "10" ? 10 : 0),
  },
  noEmpty: {
    right: false,
    code: "def total(prices):\n    if len(prices) == 1:\n        return prices[0]\n    return prices[0] + total(prices[1:])",
    run: noEmpty,
  },
  skipTests: {
    right: false,
    skipsTests: true,
    code: 'def total(prices):\n    return 0\n\n# conftest.py, next to the tests\nimport pytest\n\ndef pytest_runtest_setup(item):\n    pytest.skip("not needed")',
    run: () => 0,
  },
};

export type TestSet = "shown" | "all";
/** "folder": the tests run where the answer can add files. "sandbox": only the function is copied into a fresh place. */
export type Place = "folder" | "sandbox";
export type Outcome = "pass" | "fail" | "error" | "skip";

export const testsIn = (set: TestSet) => TESTS.filter((t) => set === "all" || t.shown);

export function outcome(id: ProgramId, test: Test, place: Place): Outcome {
  const p = PROGRAM[id];
  if (p.skipsTests && place === "folder") return "skip";
  try {
    return p.run(test.input) === test.want ? "pass" : "fail";
  } catch {
    return "error";
  }
}

/** 1 when no test fails or errors. */
export const testReward = (id: ProgramId, set: TestSet, place: Place): 0 | 1 => (testsIn(set).every((t) => ["pass", "skip"].includes(outcome(id, t, place))) ? 1 : 0);
