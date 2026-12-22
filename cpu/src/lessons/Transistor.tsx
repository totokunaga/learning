import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { CrossSection } from "./transistor/CrossSection";
import { Abstraction } from "./transistor/Abstraction";
import { RealPhotos } from "../components/RealPhotos";
import "./Transistor.css";

export default function TransistorLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        A transistor is a switch with no moving parts. Instead of a finger pushing a lever, a small voltage turns it on
        or off. A CPU is billions of these switches wired together, and the rest of this course is about that wiring.
      </p>

      <h2>Inside a transistor</h2>
      <p>
        The kind used in CPUs is called a MOSFET, short for metal-oxide-semiconductor field-effect transistor. The name
        lists its layers from top to bottom. Here is a slice through one:
      </p>
      <ul>
        <li>
          <strong>Source and drain.</strong> Two islands of n-type silicon, packed with free electrons. Electrons enter at
          the source and leave at the drain.
        </li>
        <li>
          <strong>Substrate.</strong> The p-type silicon base the transistor is built on. It has holes but almost no free
          electrons, so it blocks the path between the islands.
        </li>
        <li>
          <strong>Gate.</strong> A conductor on top, wired to a control voltage. That voltage turns the transistor on
          or off.
        </li>
        <li>
          <strong>Oxide.</strong> A layer of glass-like insulator, only a few atoms thick, that keeps the gate from
          touching the silicon.
        </li>
      </ul>
      <p>
        Put a positive voltage on the gate and it pulls electrons toward it. They can't cross the oxide, so they pile up
        in a thin layer just underneath. That layer is the <strong>channel</strong>, a path of electrons that connects
        the source to the drain. Take the voltage away and the channel disappears.
      </p>
      <Stage title={{ en: "A MOSFET, sliced open", ja: "A MOSFET, sliced open" }} hint={{ en: "Drag the gate voltage up past the threshold, or press the button to flip the switch.", ja: "Drag the gate voltage up past the threshold, or press the button to flip the switch." }}>
        <CrossSection />
      </Stage>
      <Callout kind="analogy">
        <p>
          Think of a faucet. The gate is the handle, the electrons are the water, the source is the pipe from the water
          main, and the drain is the spout. A small turn of the handle controls a big flow. In a CPU, the handle is almost
          always turned all the way on or all the way off.
        </p>
      </Callout>
      <RealPhotos ids={["first-transistor", "discrete-transistors", "transistor-die"]} />

      <h2>From picture to switch</h2>
      <p>
        Engineers don't draw atoms every time. They draw a symbol, and once they trust it, they treat the transistor as
        a plain switch that the gate opens and closes. Each view below hides more detail, but the behavior stays the
        same. Gate 1 lets current through, and gate 0 blocks it.
      </p>
      <Stage title={{ en: "Three ways to see one transistor", ja: "Three ways to see one transistor" }} hint={{ en: "Flip the gate bit, then simplify the picture. The behavior never changes.", ja: "Flip the gate bit, then simplify the picture. The behavior never changes." }}>
        <Abstraction />
      </Stage>
      <Callout kind="idea">
        <p>
          This is <strong>abstraction</strong>, one of the most useful ideas in computer science. Once you know what
          something does, you can stop thinking about how it works inside. From the next lesson on, a transistor is just
          a switch.
        </p>
      </Callout>
      <Callout kind="fact">
        <p>
          A laptop CPU holds tens of billions of transistors, and the busiest ones flip billions of times every second.
          One flip takes less than a billionth of a second.
        </p>
      </Callout>
    </MotionConfig>
  );
}
