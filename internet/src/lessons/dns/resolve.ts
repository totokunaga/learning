/**
 * How a recursive resolver finds the IP address of www.example.com, and what it remembers.
 *
 * The phone asks one resolver. The resolver reads the name from right to left: a root server
 * points it to the .com servers, a .com server points it to example.com's own server, and that
 * server holds the answer. Every answer comes with a TTL, the number of seconds it may be saved.
 */
import { TRIP } from "../shared/trip";

export const NODES = ["phone", "resolver", "root", "tld", "auth"] as const;
export type Node = (typeof NODES)[number];

/** The part of the name each server is in charge of. */
export const ZONE: Readonly<Record<"root" | "tld" | "auth", string>> = { root: ".", tld: "com.", auth: "example.com." };

/** What the resolver can remember: where the .com servers are, where example.com's server is, and the answer itself. */
export type Fact = "com" | "example.com" | "answer";

/**
 * Seconds each fact may stay saved. The root zone gives the .com referral a TTL of 172,800 seconds (2 days).
 * This demo gives the example.com referral the same, and the answer 300 seconds (5 minutes).
 */
export const TTL: Readonly<Record<Fact, number>> = { com: 172800, "example.com": 172800, answer: 300 };

export type StepId =
  | "phone-asks"
  | "ask-root"
  | "root-refers"
  | "ask-tld"
  | "tld-refers"
  | "ask-auth"
  | "auth-answers"
  | "resolver-answers"
  | "resolver-answers-from-cache";

export type Step = {
  readonly from: Node;
  readonly to: Node;
  readonly kind: "question" | "referral" | "answer";
  /** The message as DNS writes it. */
  readonly record: string;
  /** What the resolver learns when this message arrives. */
  readonly learns?: Fact;
};

const NAME = `${TRIP.host}.`;
const question = `${NAME}  A ?`;

export const STEPS: Readonly<Record<StepId, Step>> = {
  "phone-asks": { from: "phone", to: "resolver", kind: "question", record: question },
  "ask-root": { from: "resolver", to: "root", kind: "question", record: question },
  "root-refers": { from: "root", to: "resolver", kind: "referral", record: "com.  NS  a.gtld-servers.net.", learns: "com" },
  "ask-tld": { from: "resolver", to: "tld", kind: "question", record: question },
  "tld-refers": { from: "tld", to: "resolver", kind: "referral", record: "example.com.  NS  …", learns: "example.com" },
  "ask-auth": { from: "resolver", to: "auth", kind: "question", record: question },
  "auth-answers": {
    from: "auth",
    to: "resolver",
    kind: "answer",
    record: `${NAME}  A  ${TRIP.serverIp}  TTL ${TTL.answer}`,
    learns: "answer",
  },
  "resolver-answers": { from: "resolver", to: "phone", kind: "answer", record: `${NAME}  A  ${TRIP.serverIp}` },
  "resolver-answers-from-cache": { from: "resolver", to: "phone", kind: "answer", record: `${NAME}  A  ${TRIP.serverIp}` },
};

/** When each saved fact expires, in seconds on the demo clock. A missing fact was never learned. */
export type ResolverCache = Readonly<Partial<Record<Fact, number>>>;

export const remaining = (cache: ResolverCache, fact: Fact, now: number) => Math.max(0, (cache[fact] ?? 0) - now);

/** The messages one lookup sends, given what the resolver remembers at time `now`, and what it remembers afterward. */
export function resolve(cache: ResolverCache, now: number): { steps: readonly StepId[]; cache: ResolverCache } {
  const known = (f: Fact) => remaining(cache, f, now) > 0;
  if (known("answer")) return { steps: ["phone-asks", "resolver-answers-from-cache"], cache };

  const steps: StepId[] = ["phone-asks"];
  if (!known("example.com")) {
    if (!known("com")) steps.push("ask-root", "root-refers");
    steps.push("ask-tld", "tld-refers");
  }
  steps.push("ask-auth", "auth-answers", "resolver-answers");

  const learned = { ...cache };
  for (const id of steps) {
    const fact = STEPS[id].learns;
    if (fact) learned[fact] = now + TTL[fact];
  }
  return { steps, cache: learned };
}
