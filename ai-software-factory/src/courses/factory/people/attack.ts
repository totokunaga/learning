/** Three things an agent may have. Together they let a stranger steal data. */
export const POWERS = ["untrusted", "private", "send"] as const;
export type Power = (typeof POWERS)[number];
export type Powers = Readonly<Record<Power, boolean>>;

export type StepResult = "done" | "blocked" | "not-reached";

/** The attack needs one power per step, in this order. It stops at the first one the agent does not have. */
export function attack(has: Powers): readonly { power: Power; result: StepResult }[] {
  const stop = POWERS.findIndex((p) => !has[p]);
  return POWERS.map((power, i) => ({ power, result: stop === -1 || i < stop ? "done" : i === stop ? "blocked" : "not-reached" }));
}

export const leaks = (has: Powers) => attack(has).every((s) => s.result === "done");
