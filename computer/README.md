# Inside the Computer

Three animated courses in one app, taken in order: the CPU, then RAM, then the disk drive. They teach CS 101 students how a computer works, from the silicon in a chip to the files on a drive. Each course builds on the ones before it. Every lesson ends with interview questions that hardware and software engineers get asked. Students answer in their own words, then open the model answer to compare. Every lesson is in English and Japanese, and the switch in the sidebar changes the language.

1. Inside the CPU: silicon, the transistor, signals and the clock, logic gates, binary addition, latches and caches, fetch-decode-execute, pipelining, and multitasking. Two challenges follow: build a register, then build a CPU.
2. Inside RAM: what a RAM stick is made of, the DRAM cell, leaks and refresh, rows and columns, bytes and addresses, virtual memory, a program's memory map, the stack, and the heap.
3. Inside the Disk Drive: what HDDs and SSDs are made of, magnetic bits, spin and seek, the flash cell, pages and blocks, the flash translation layer, sectors and block addresses, file systems, and drive speed.

## Run

```sh
bun install
bun run dev      # http://localhost:5173
bun run test     # logic tests, then the check that every string has Japanese
bun run build
bun scripts/shots.ts http://localhost:5173 cpu/silicon memory/cell   # screenshots in both languages at 1280px and 420px
```

The courses and their order are registered in `src/courses/index.ts`. Each course keeps its lessons in `src/courses/<course>/index.ts`, and each lesson's pure logic lives in its folder there, next to its tests. A page's URL hash is `<course>/<lesson>`, such as `#memory/stack`.

## Photos

Real-life reference photos come from Wikimedia Commons under free licenses, with a credit line under each one. Each lesson group lists its photos in `src/photos/manifest/<group>.ts`. To add or change a photo, edit the manifest and run:

```sh
bun scripts/photos.ts fetch <group>           # download one group's entries and their credits
bun run photos                                # download every group
bun scripts/photos.ts search "quartz sand"    # find candidate files and their licenses
```

`bun run test` fails if a manifest entry was not downloaded or an image in `public/photos/` has no manifest entry.

## Languages

Text lives next to the code that shows it, as `{ en, ja }` pairs. `I18N.md` explains how to write a pair and lists the Japanese terms the lessons use. `bun run lint:i18n` lists any student-facing English that has no Japanese version.
