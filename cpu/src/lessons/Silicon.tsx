import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { Fabrication } from "./silicon/Fabrication";
import { Doping } from "./silicon/Doping";
import { ScaleZoom } from "./silicon/Scale";
import { RealPhotos } from "../components/RealPhotos";
import "./Silicon.css";

export default function SiliconLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        A CPU is a flat square of silicon a little smaller than a postage stamp. Silicon is the same element you find
        in ordinary beach sand. Turning sand into a working chip takes a factory about three months and hundreds of
        steps. Let's follow the trip.
      </p>

      <h2>The journey of a chip</h2>
      <p>Here are the big steps. Each picture is much simpler than the real machines, but the order is right.</p>
      <Stage title={{ en: "From beach to chip in 7 steps", ja: "From beach to chip in 7 steps" }} hint={{ en: "Click a step, or press Next to walk through the factory.", ja: "Click a step, or press Next to walk through the factory." }}>
        <Fabrication />
      </Stage>
      <Callout kind="fact">
        <p>
          Chip factories are kept far cleaner than a hospital operating room. One speck of dust is wider than thousands of
          transistors, so a single speck landing on a wafer can ruin a chip.
        </p>
      </Callout>
      <RealPhotos ids={["cleanroom"]} />

      <h2>Inside the crystal</h2>
      <p>
        Zoom far into a wafer and you find atoms lined up in a perfect repeating grid, called a crystal lattice. Each
        silicon atom has 4 outer electrons, called valence electrons. These are the electrons an atom uses to hold onto
        its neighbors. Each silicon atom shares its electrons with 4 neighbors, so every electron ends up locked in a
        bond.
      </p>
      <p>
        Locked electrons can't carry current, so pure silicon is a poor conductor. The trick is <strong>doping</strong>,
        which means replacing a tiny fraction of the silicon atoms with atoms of another element. That turns silicon into a
        semiconductor, a material whose ability to conduct we can control.
      </p>
      <ul>
        <li>
          <strong>n-type.</strong> Phosphorus has 5 outer electrons. Four fit into bonds and one is left over, free to
          move. Extra electrons carry the current.
        </li>
        <li>
          <strong>p-type.</strong> Boron has only 3, so one bond is missing an electron. That gap is called a hole.
          Neighboring electrons hop into the hole, which makes the hole move the opposite way.
        </li>
      </ul>
      <Stage title={{ en: "Silicon's crystal, up close", ja: "Silicon's crystal, up close" }} hint={{ en: "Pick a material, then connect the battery and watch what moves.", ja: "Pick a material, then connect the battery and watch what moves." }}>
        <Doping />
      </Stage>
      <Callout kind="analogy">
        <p>
          A hole moves like an empty seat in a full row at the movies. The person next to it slides over, so the empty
          seat moves one place the other way. Nobody walks the whole row, yet the gap travels from one end to the other.
        </p>
      </Callout>
      <RealPhotos ids={["silicon-crystal", "phosphorus", "boron"]} />
      <p>
        Transistors, the switches in the next lesson, are built by placing n-type and p-type regions right next to each
        other.
      </p>

      <h2>How small is small?</h2>
      <p>
        The smallest parts printed on a modern chip are only a few nanometers wide. A nanometer is a billionth of a
        meter, and a few nanometers is only a couple dozen silicon atoms across. That is hard to picture, so zoom in and
        compare.
      </p>
      <Stage title={{ en: "Zoom into a hair", ja: "Zoom into a hair" }} hint={{ en: "Drag the slider, or press Dive in.", ja: "Drag the slider, or press Dive in." }}>
        <ScaleZoom />
      </Stage>
      <div className="si-scale-photos">
        <RealPhotos ids={["hair-sem", "red-blood-cells", "e-coli", "coronavirus"]} title={{ en: "Under the microscope", ja: "Under the microscope" }} />
      </div>
      <Callout kind="fact">
        <p>
          A modern laptop chip holds tens of billions of transistors. If you counted 20 billion of them at one per
          second, day and night, you would finish in about 630 years.
        </p>
      </Callout>
    </MotionConfig>
  );
}
