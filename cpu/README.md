# Inside the CPU

An interactive, animated lesson deck for CS 101 students. Nine lessons go from sand to multitasking, and each one ends in a quick check question.

1. From Sand to Silicon: fabrication, the crystal lattice, doping
2. The Transistor: a MOSFET you can switch on with a gate voltage
3. Electric Signals & the Clock: noise margins, a pulse on a wire, the clock
4. Logic Gates: switches in series and parallel, a gate playground
5. Binary & Adding Numbers: binary counting, half adder, 4-bit ripple-carry adder
6. Memory: a latch, registers, the memory hierarchy, cache hit vs. miss
7. Fetch, Decode, Execute: a toy CPU that runs three programs step by step
8. Pipelining: laundry, then a 4-stage pipeline with hazards
9. Multitasking & Multiple Cores: round-robin scheduling, context switches, cores

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # logic tests (adder, gates, latch, cache, CPU, pipeline, scheduler)
npm run build
```

Lessons are registered in `src/lessons/index.ts`. Each lesson's pure logic lives in its folder under `src/lessons/`, next to its tests.
