import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "quartz-sand",
    file: "File:Osorezan Gokurakuhama Big quartz sand P9151325.JPG",
    alt: { en: "Clear and white grains of quartz sand next to a Japanese 100 yen coin", ja: "Clear and white grains of quartz sand next to a Japanese 100 yen coin" },
    caption: { en: "This is the real version of step 1, quartz sand next to a 100 yen coin. The clear grains are quartz, which is silicon dioxide.", ja: "This is the real version of step 1, quartz sand next to a 100 yen coin. The clear grains are quartz, which is silicon dioxide." },
  },
  {
    id: "purified-silicon",
    file: "File:SiliconCroda.jpg",
    alt: { en: "A shiny, gray, metallic-looking lump of purified silicon on a wooden table", ja: "A shiny, gray, metallic-looking lump of purified silicon on a wooden table" },
    caption: { en: "This is the real version of step 2, a lump of purified silicon. It looks like a gray metal, even though it started out as pale sand.", ja: "This is the real version of step 2, a lump of purified silicon. It looks like a gray metal, even though it started out as pale sand." },
  },
  {
    id: "silicon-ingot",
    file: "File:Monocrystalline silicon ingot.jpg",
    alt: { en: "A dark, shiny cylinder of single-crystal silicon with a cone and a thin stem on top, on display in a museum", ja: "A dark, shiny cylinder of single-crystal silicon with a cone and a thin stem on top, on display in a museum" },
    caption: { en: "This is the real version of step 3, a single-crystal silicon ingot in a museum in Munich. The thin stem on top is where growth started from the seed crystal.", ja: "This is the real version of step 3, a single-crystal silicon ingot in a museum in Munich. The thin stem on top is where growth started from the seed crystal." },
  },
  {
    id: "blank-wafers",
    file: "File:Siliziumwafer.JPG",
    alt: { en: "Two round, blank silicon wafers of different sizes on a marbled surface, the larger one reflecting the room", ja: "Two round, blank silicon wafers of different sizes on a marbled surface, the larger one reflecting the room" },
    caption: { en: "This is the real version of step 4, two polished wafers with nothing printed on them yet. The larger one is so smooth that it reflects the room like a dark mirror.", ja: "This is the real version of step 4, two polished wafers with nothing printed on them yet. The larger one is so smooth that it reflects the room like a dark mirror." },
  },
  {
    id: "photomask",
    file: "File:Semiconductor photomask.jpg",
    alt: { en: "A square glass photomask on a stand, dark around the edges, with a grid of repeated circuit patterns in the middle", ja: "A square glass photomask on a stand, dark around the edges, with a grid of repeated circuit patterns in the middle" },
    caption: { en: "This is the real version of step 5, a photomask. Light passes only through its clear parts, which prints one layer of the circuit onto the wafer.", ja: "This is the real version of step 5, a photomask. Light passes only through its clear parts, which prints one layer of the circuit onto the wafer." },
  },
  {
    id: "silicon-wafer",
    file: "File:Silicon wafer.jpg",
    alt: { en: "A round silicon wafer covered in a grid of hundreds of identical square chips", ja: "A round silicon wafer covered in a grid of hundreds of identical square chips" },
    caption: { en: "This is the real version of step 6, a finished wafer covered in hundreds of identical chips. The saw cuts along the straight lines between them, and each square becomes one die.", ja: "This is the real version of step 6, a finished wafer covered in hundreds of identical chips. The saw cuts along the straight lines between them, and each square becomes one die." },
  },
  {
    id: "cpu-delidded",
    file: "File:Intel@14nm++@CoffeeLake@Coffee Lake-S@i7-8700K@SR3QR DSCx02@VIS.jpg",
    alt: { en: "A square blue-green processor package with a dark rectangular die in the middle and its metal lid removed", ja: "A square blue-green processor package with a dark rectangular die in the middle and its metal lid removed" },
    caption: { en: "This is the real version of step 7, an Intel Core i7 with its metal lid taken off. The dark rectangle is the die, mounted on the package that connects it to the circuit board.", ja: "This is the real version of step 7, an Intel Core i7 with its metal lid taken off. The dark rectangle is the die, mounted on the package that connects it to the circuit board." },
  },
  {
    id: "cleanroom",
    file: "File:Cleanroom - photolithography lab (9150555216).jpg",
    alt: { en: "A worker in a hooded clean room suit, glasses and gloves at a work bench in a room lit with yellow light", ja: "A worker in a hooded clean room suit, glasses and gloves at a work bench in a room lit with yellow light" },
    caption: { en: "This photolithography clean room at a London university lab is lit yellow, because yellow light does not affect the light-sensitive coating from step 5. The suit, hood and gloves keep hair and skin flakes off the wafers.", ja: "This photolithography clean room at a London university lab is lit yellow, because yellow light does not affect the light-sensitive coating from step 5. The suit, hood and gloves keep hair and skin flakes off the wafers." },
  },
  {
    id: "silicon-crystal",
    file: "File:FZU AV CR Silicon Single Crystal A.jpg",
    alt: { en: "A hand holding a shiny, dark gray cone of single-crystal silicon", ja: "A hand holding a shiny, dark gray cone of single-crystal silicon" },
    caption: { en: "This is a piece of single-crystal silicon. Inside it, every atom sits in the same repeating grid as the lattice in the drawing.", ja: "This is a piece of single-crystal silicon. Inside it, every atom sits in the same repeating grid as the lattice in the drawing." },
  },
  {
    id: "phosphorus",
    file: "File:Phosphorus (15 P).jpg",
    alt: { en: "Two dark red-brown lumps of phosphorus inside a glass tube", ja: "Two dark red-brown lumps of phosphorus inside a glass tube" },
    caption: { en: "This is a sample of the element phosphorus in a glass tube. A tiny trace of phosphorus mixed into silicon makes n-type silicon.", ja: "This is a sample of the element phosphorus in a glass tube. A tiny trace of phosphorus mixed into silicon makes n-type silicon." },
  },
  {
    id: "boron",
    file: "File:Boron R105.jpg",
    alt: { en: "Dark gray, glittering chunks of boron in a glass dish", ja: "Dark gray, glittering chunks of boron in a glass dish" },
    caption: { en: "These are chunks of the element boron in a glass dish. A tiny trace of boron mixed into silicon makes p-type silicon.", ja: "These are chunks of the element boron in a glass dish. A tiny trace of boron mixed into silicon makes p-type silicon." },
  },
  {
    id: "hair-sem",
    file: "File:SEM image of a hair by Lola Sõukand.jpg",
    alt: { en: "Gray electron microscope image of the cut end of a single hair, with a 50 micrometer scale bar", ja: "Gray electron microscope image of the cut end of a single hair, with a 50 micrometer scale bar" },
    caption: { en: "This is the cut end of a single hair under a scanning electron microscope. The white bar is 50 micrometers long, about as wide as the hair.", ja: "This is the cut end of a single hair under a scanning electron microscope. The white bar is 50 micrometers long, about as wide as the hair." },
  },
  {
    id: "red-blood-cells",
    file: "File:SEM blood cells.jpg",
    alt: { en: "Black and white electron microscope image of smooth, dimpled, disc-shaped red blood cells and a few fuzzy round white blood cells", ja: "Black and white electron microscope image of smooth, dimpled, disc-shaped red blood cells and a few fuzzy round white blood cells" },
    caption: { en: "This is human blood under a scanning electron microscope. The smooth, dimpled discs are red blood cells, each about 7 micrometers across.", ja: "This is human blood under a scanning electron microscope. The smooth, dimpled discs are red blood cells, each about 7 micrometers across." },
  },
  {
    id: "e-coli",
    file: "File:EscherichiaColi NIAID.jpg",
    alt: { en: "Gray electron microscope image of many rod-shaped E. coli bacteria lying on top of each other", ja: "Gray electron microscope image of many rod-shaped E. coli bacteria lying on top of each other" },
    caption: { en: "These are E. coli bacteria under a scanning electron microscope. The scale bar at the bottom right is 2 micrometers long, about the length of one bacterium.", ja: "These are E. coli bacteria under a scanning electron microscope. The scale bar at the bottom right is 2 micrometers long, about the length of one bacterium." },
  },
  {
    id: "coronavirus",
    file: "File:Novel Coronavirus SARS-CoV-2 (49557550706).jpg",
    alt: { en: "Colorized electron microscope image of more than a dozen round and oval coronavirus particles on a pale blue background", ja: "Colorized electron microscope image of more than a dozen round and oval coronavirus particles on a pale blue background" },
    caption: { en: "This colorized electron microscope image shows coronavirus particles. Each particle is about 100 nanometers across, roughly 20 times as wide as the smallest parts of a transistor.", ja: "This colorized electron microscope image shows coronavirus particles. Each particle is about 100 nanometers across, roughly 20 times as wide as the smallest parts of a transistor." },
  },
  {
    id: "first-transistor",
    file: "File:The First Transistor ever made, built in 1947 - Bell Labs.jpg",
    alt: { en: "A small device of clear plastic, gold foil and wires on a lit display stand", ja: "A small device of clear plastic, gold foil and wires on a lit display stand" },
    caption: { en: "This is the first transistor, built by hand at Bell Labs in 1947. It was made of germanium instead of silicon, but a small signal still controlled a bigger current.", ja: "This is the first transistor, built by hand at Bell Labs in 1947. It was made of germanium instead of silicon, but a small signal still controlled a bigger current." },
  },
  {
    id: "discrete-transistors",
    file: "File:Transistorer (cropped).jpg",
    alt: { en: "Four transistors of different sizes, from a large metal can with two mounting holes to a tiny black surface-mount part", ja: "Four transistors of different sizes, from a large metal can with two mounting holes to a tiny black surface-mount part" },
    caption: { en: "These are single transistors, each sealed in its own package. A CPU packs billions of much smaller transistors onto one die.", ja: "These are single transistors, each sealed in its own package. A CPU packs billions of much smaller transistors onto one die." },
  },
  {
    id: "transistor-die",
    file: "File:2N2222.jpg",
    alt: { en: "Close-up of the gold-colored base of a transistor with its cap removed, showing a tiny purple square of silicon and two thin wires", ja: "Close-up of the gold-colored base of a transistor with its cap removed, showing a tiny purple square of silicon and two thin wires" },
    caption: { en: "This 2N2222 transistor has its metal cap removed. The tiny square in the middle is the silicon die, and two thin wires connect it to the legs.", ja: "This 2N2222 transistor has its metal cap removed. The tiny square in the middle is the silicon die, and two thin wires connect it to the legs." },
  },
  {
    id: "oscilloscope-square-wave",
    file: "File:TDS1002.JPG",
    alt: { en: "A Tektronix oscilloscope whose screen shows a square wave, a line that jumps between a low level and a high level", ja: "A Tektronix oscilloscope whose screen shows a square wave, a line that jumps between a low level and a high level" },
    caption: { en: "An oscilloscope draws a voltage as it changes over time, like the wave in the drawing above. This one shows a square wave, a voltage that jumps between a low level and a high level.", ja: "An oscilloscope draws a voltage as it changes over time, like the wave in the drawing above. This one shows a square wave, a voltage that jumps between a low level and a high level." },
  },
  {
    id: "crystal-oscillator",
    file: "File:Crystal oscillator internals.JPG",
    alt: { en: "An opened metal crystal oscillator on graph paper, showing a thin round quartz disc and a few tiny components on a small board", ja: "An opened metal crystal oscillator on graph paper, showing a thin round quartz disc and a few tiny components on a small board" },
    caption: { en: "This is the inside of a crystal oscillator, the part that keeps a computer's clock steady. The thin round disc is quartz, the same mineral as the sand in lesson 1.", ja: "This is the inside of a crystal oscillator, the part that keeps a computer's clock steady. The thin round disc is quartz, the same mineral as the sand in lesson 1." },
  },
] as const satisfies readonly PhotoSpec[];
