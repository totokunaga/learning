/** Runs in its own process, beside the agent's booking.ts. It reads questions and prints answers. It never receives the right answers. */
import { readFileSync } from "node:fs";
import { canBook } from "./booking.ts";

const questions = JSON.parse(readFileSync(0, "utf8"));
console.log(JSON.stringify(questions.map((q) => canBook(q.existing, q.next))));
