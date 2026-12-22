import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { NoisyBits } from "./signals/NoisyBits";
import { WireDemo } from "./signals/Wire";
import { Clock } from "./signals/Clock";
import { RealPhotos } from "../components/RealPhotos";
import "./Signals.css";

export default function SignalsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        Transistors switch voltages on and off. To compute anything, those voltages have to mean something. This lesson
        covers how a voltage on a wire becomes a bit, how bits travel, and the clock that keeps billions of switches in
        step.
      </p>

      <h2>Voltage as a bit</h2>
      <p>
        Voltage is electrical pressure, how hard electricity is being pushed along a wire. A chip uses just two levels. A
        wire near the full supply voltage, around 1 volt on a modern chip, means <strong>1</strong>. A wire near 0
        volts means <strong>0</strong>.
      </p>
      <p>
        Real wires are noisy. Nearby wires, heat, and the power supply all push the voltage up and down a little. So
        the chip never asks for an exact value. Anything above a high threshold reads as 1, anything below a low
        threshold reads as 0, and circuits are designed to stay out of the band in between.
      </p>
      <Stage title={{ en: "Sending 8 bits over a noisy wire", ja: "Sending 8 bits over a noisy wire" }} hint={{ en: "Flip the bits, then turn up the noise. The wave gets distorted long before any bit reads wrong.", ja: "Flip the bits, then turn up the noise. The wave gets distorted long before any bit reads wrong." }}>
        <NoisyBits />
      </Stage>
      <Callout kind="idea">
        <p>
          This is why computers are digital. In an analog signal, any noise changes the message. A digital signal only has
          to answer one question, high or low, and a little noise doesn't change the answer.
        </p>
      </Callout>
      <RealPhotos ids={["oscilloscope-square-wave"]} />

      <h2>Signals take time to travel</h2>
      <p>
        When one end of a wire switches from 0 to 1, the far end doesn't change at the same instant. The change travels
        down the wire as a wave. It moves at a good fraction of the speed of light, which is fast but not instant.
      </p>
      <Stage title={{ en: "A pulse traveling down a wire", ja: "A pulse traveling down a wire" }} hint={{ en: "Flip the sender, or send a quick pulse. This is slowed down billions of times.", ja: "Flip the sender, or send a quick pulse. This is slowed down billions of times." }}>
        <WireDemo />
      </Stage>

      <h2>The clock</h2>
      <p>
        A chip has billions of transistors, and their signals arrive at slightly different times. If every part acted
        the moment its inputs changed, some parts would read a bit that was still on its way. The fix is a{" "}
        <strong>clock</strong>, one signal that flips between 0 and 1 at a steady rate and reaches every part of the
        chip.
      </p>
      <p>
        Each time the clock rises from 0 to 1 is a <strong>tick</strong>. On every tick, every storage box in the chip
        saves its input at the same moment. Between ticks, signals have time to travel and settle. Everything in the
        chip moves in step.
      </p>
      <Stage title={{ en: "The clock ticking", ja: "The clock ticking" }} hint={{ en: "Change the clock speed, or pause and step one tick at a time. The boxes only move on a tick.", ja: "Change the clock speed, or pause and step one tick at a time. The boxes only move on a tick." }}>
        <Clock />
      </Stage>
      <p>
        Clock speed is measured in hertz (Hz), meaning ticks per second. One gigahertz (GHz) is a billion ticks per
        second, so a 3 GHz CPU ticks 3,000,000,000 times every second.
      </p>
      <RealPhotos ids={["crystal-oscillator"]} />
      <Callout kind="fact">
        <p>
          At 3 GHz, one tick lasts a third of a nanosecond. In that time, light travels only about 10 cm, about the width
          of your hand. Electrical signals in a chip are slower than light, so designers keep the wires that matter most
          very short.
        </p>
      </Callout>
    </MotionConfig>
  );
}
