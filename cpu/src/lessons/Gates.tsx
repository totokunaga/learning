import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { GatePlayground } from "./gates/GatePlayground";
import { SwitchCircuits } from "./gates/SwitchCircuits";

export default function GatesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        One transistor is a switch, and a switch on its own can't decide anything. Wire a few of them together, though,
        and they start answering little yes-or-no questions: <em>are both of these on?</em> <em>Is at least one on?</em> A
        circuit that answers one of these questions is called a <strong>logic gate</strong>.
      </p>
      <p>
        We'll use the same code as before: <strong>1</strong> means on (voltage present) and <strong>0</strong> means off.
        Each switch below is a transistor, and the letter next to it names the input that flips it on.
      </p>

      <h2>Switches in a row, switches side by side</h2>
      <SwitchCircuits />
      <Callout kind="analogy">
        <p>
          Series is a hallway with two doors: you get through only if <em>both</em> are open. Parallel is two doors side
          by side: <em>either</em> one will do.
        </p>
      </Callout>

      <h2>The gate family</h2>
      <p>
        Engineers don't draw the switches every time. Each gate gets its own symbol, and we describe it with a{" "}
        <strong>truth table</strong>: a list of every possible input and the output the gate gives for it. Two inputs
        can only be 00, 01, 10, or 11, so the whole table fits in four rows.
      </p>
      <GatePlayground />
      <Callout kind="fact">
        <p>
          <strong>NAND is universal.</strong> Feed the same signal into both inputs of a NAND and you get NOT. Put a NOT
          after a NAND and you get AND. With enough NAND gates you can build every other gate, and from those a whole CPU.
          A NAND takes just four transistors, which is why chip designers love it.
        </p>
      </Callout>
      <p>
        Notice XOR: it says 1 exactly when the inputs <em>differ</em>. That turns out to be the secret ingredient for
        adding numbers, which is where we're headed next.
      </p>
    </MotionConfig>
  );
}
