/**
 * Four ways a program can grade a reply to "What is 1/2 + 1/4?". Each one returns 1 or 0, the reward. The answer is
 * 3/4. Real graders, such as the one for the MATH dataset (2021), normalize many more forms than these.
 */
export const ANSWER = { text: "3/4", value: 0.75 } as const;

export const VERIFIERS = ["exact", "contains", "last", "boxed"] as const;
export type VerifierId = (typeof VERIFIERS)[number];

const NUM = String.raw`[-−]?\d+(?:\.\d+)?`;
/** A fraction written \frac{a}{b}, a fraction written a/b, or a plain number. */
const NUMBER = new RegExp(String.raw`\\frac\{(${NUM})\}\{(${NUM})\}|(${NUM})\s*/\s*(${NUM})|(${NUM})`, "g");
const value = (s: string) => Number(s.replace("−", "-"));

/** Every number in the text, in order, with fractions turned into their value. */
export function numbers(text: string): number[] {
  return [...text.matchAll(NUMBER)].map((m) => (m[1] ? value(m[1]) / value(m[2]!) : m[3] ? value(m[3]) / value(m[4]!) : value(m[5]!)));
}

/** What is inside the last \boxed{...}, with nested braces, or null when there is no box. */
export function lastBoxed(text: string): string | null {
  const at = text.lastIndexOf("\\boxed{");
  if (at < 0) return null;
  let depth = 0;
  for (let i = at + "\\boxed".length; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) return text.slice(at + "\\boxed{".length, i);
  }
  return null;
}

/** The value of a box that holds exactly one number, or null. */
export function singleNumber(text: string): number | null {
  const whole = new RegExp(`^(?:${NUMBER.source})$`);
  const t = text.replace(/\s+/g, "");
  return whole.test(t) ? numbers(t)[0]! : null;
}

const same = (x: number | null | undefined) => x !== null && x !== undefined && Math.abs(x - ANSWER.value) < 1e-9;

/** The reward each verifier gives a reply. */
export function check(v: VerifierId, reply: string): 0 | 1 {
  const ok =
    v === "exact"
      ? reply.trim() === ANSWER.text
      : v === "contains"
        ? reply.includes(ANSWER.text)
        : v === "last"
          ? same(numbers(reply).at(-1))
          : same(lastBoxed(reply) === null ? null : singleNumber(lastBoxed(reply)!));
  return ok ? 1 : 0;
}

export type Verdict = "pass" | "fail" | "falsePass" | "falseFail";
/** How a reward compares with the truth: a wrong reply that is rewarded is a false pass. */
export const verdict = (reward: 0 | 1, right: boolean): Verdict => (reward ? (right ? "pass" : "falsePass") : right ? "falseFail" : "fail");
