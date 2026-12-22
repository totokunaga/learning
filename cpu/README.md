# Inside the CPU

Nine animated lessons that teach CS 101 students how a CPU works. The first lesson covers what a chip is made of, and the last covers how one chip runs many programs. Each lesson ends with a quiz question. Every lesson is in English and Japanese, and the switch at the top of the sidebar changes the language.

1. From sand to silicon: why chips use silicon, fabrication, doping, and the three parts of a chip (transistors, insulation, copper wiring)
2. The transistor: a MOSFET you can switch on with a gate voltage
3. Electric signals and the clock: noise margins, a pulse on a wire, the clock
4. Logic gates: switches in series and parallel, a gate playground
5. Binary and adding numbers: binary counting, half adder, 4-bit ripple-carry adder
6. How memory remembers bits: a latch, registers, the memory hierarchy, cache hit vs. miss
7. Fetch, decode, execute: a toy CPU that runs three programs step by step
8. Pipelining: laundry, then a 4-stage pipeline with hazards
9. Multitasking and multiple cores: round-robin scheduling, context switches, cores

## Run

```sh
bun install
bun run dev      # http://localhost:5173
bun run test     # logic tests, then the check that every string has Japanese
bun run build
```

Lessons are registered in `src/lessons/index.ts`. Each lesson's pure logic lives in its folder under `src/lessons/`, next to its tests.

## Photos

Real-life reference photos come from Wikimedia Commons under free licenses, with a credit line under each one. Each lesson group lists its photos in `src/photos/manifest/<group>.ts`. To add or change a photo, edit the manifest and run:

```sh
bun run photos                                # download every manifest entry and its credit
bun scripts/photos.ts search "quartz sand"    # find candidate files and their licenses
```

`bun run test` fails if a manifest entry was not downloaded or an image in `public/photos/` has no manifest entry.

## Languages

Text lives next to the code that shows it, as `{ en, ja }` pairs. `I18N.md` explains how to write a pair and lists the Japanese terms the lessons use. `bun run lint:i18n` lists any student-facing English that has no Japanese version.
