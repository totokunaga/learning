import type { Lesson } from "./types";
import SiliconLesson from "./Silicon";
import TransistorLesson from "./Transistor";
import SignalsLesson from "./Signals";
import GatesLesson from "./Gates";
import AdderLesson from "./Adder";
import MemoryLesson from "./Memory";
import CpuCycleLesson from "./CpuCycle";
import PipelineLesson from "./Pipeline";
import MultitaskingLesson from "./Multitasking";

export const lessons: readonly Lesson[] = [
  {
    id: "silicon",
    title: "From Sand to Silicon",
    tagline: "What a chip is physically made of",
    icon: "🏖️",
    Body: SiliconLesson,
    quiz: {
      question: "Why do engineers add tiny amounts of phosphorus or boron to pure silicon?",
      choices: [
        "To make the chip shinier",
        "To control how easily electricity flows through it (doping)",
        "To make the wafer stronger",
        "To cool the chip down",
      ],
      answer: 1,
      explanation:
        "Doping adds extra electrons (n-type, phosphorus) or 'holes' (p-type, boron), turning silicon into a semiconductor whose conductivity we can control.",
    },
  },
  {
    id: "transistor",
    title: "The Transistor: A Tiny Switch",
    tagline: "The one building block of every chip",
    icon: "🔌",
    Body: TransistorLesson,
    quiz: {
      question: "In a MOSFET transistor, what turns the switch ON?",
      choices: [
        "Heating the transistor",
        "A voltage on the gate that opens a channel between source and drain",
        "Shining light on it",
        "Spinning the electrons",
      ],
      answer: 1,
      explanation:
        "A gate voltage pulls charge carriers into a thin channel, connecting source and drain so current can flow. No gate voltage, no channel, no current.",
    },
  },
  {
    id: "signals",
    title: "Electric Signals & the Clock",
    tagline: "How voltage becomes 0s and 1s",
    icon: "⚡",
    Body: SignalsLesson,
    quiz: {
      question: "A 3 GHz CPU's clock ticks about how many times per second?",
      choices: ["3 thousand", "3 million", "3 billion", "3 trillion"],
      answer: 2,
      explanation: "Giga means billion. 3 GHz is 3,000,000,000 ticks every second.",
    },
  },
  {
    id: "gates",
    title: "Logic Gates",
    tagline: "Wiring switches together to make decisions",
    icon: "🚪",
    Body: GatesLesson,
    quiz: {
      question: "An AND gate outputs 1 when…",
      choices: ["Either input is 1", "Both inputs are 1", "Both inputs are 0", "The inputs differ"],
      answer: 1,
      explanation: "AND needs every input to be 1. 'The inputs differ' describes XOR.",
    },
  },
  {
    id: "adder",
    title: "Binary & Adding Numbers",
    tagline: "How gates do arithmetic",
    icon: "➕",
    Body: AdderLesson,
    quiz: {
      question: "In binary, what is 1 + 1?",
      choices: ["2", "11", "10", "0, with nothing carried"],
      answer: 2,
      explanation: "1 + 1 = 2, written 10 in binary: sum bit 0, carry 1 into the next column.",
    },
  },
  {
    id: "memory",
    title: "Memory: Remembering Bits",
    tagline: "Registers, caches, and RAM",
    icon: "🧠",
    Body: MemoryLesson,
    quiz: {
      question: "Why do CPUs have caches?",
      choices: [
        "RAM is too small",
        "Reaching RAM is slow, so recently used data is kept close and fast",
        "Caches make the CPU cooler",
        "To store the operating system",
      ],
      answer: 1,
      explanation:
        "A trip to RAM can cost ~100 cycles. A small, fast cache near the core keeps recently used data a few cycles away.",
    },
  },
  {
    id: "cpu-cycle",
    title: "Fetch, Decode, Execute",
    tagline: "Watch a CPU run a real program",
    icon: "🔁",
    Body: CpuCycleLesson,
    quiz: {
      question: "What does the Program Counter (PC) hold?",
      choices: [
        "The result of the last addition",
        "How many programs are running",
        "The memory address of the next instruction",
        "The clock speed",
      ],
      answer: 2,
      explanation: "The PC points at the next instruction to fetch. Jumps work by writing a new address into it.",
    },
  },
  {
    id: "pipeline",
    title: "Pipelining",
    tagline: "Doing several instructions at once",
    icon: "🏭",
    Body: PipelineLesson,
    quiz: {
      question: "With a 4-stage pipeline running at full speed, roughly how many instructions finish each cycle?",
      choices: ["1/4", "1", "4", "16"],
      answer: 1,
      explanation:
        "Each instruction still takes 4 cycles, but once the pipeline is full one finishes every cycle, like a laundry line.",
    },
  },
  {
    id: "multitasking",
    title: "Multitasking & Multiple Cores",
    tagline: "How one chip runs hundreds of programs",
    icon: "🤹",
    Body: MultitaskingLesson,
    quiz: {
      question: "On a single core, how does the OS run many programs 'at the same time'?",
      choices: [
        "It runs them all in the exact same instant",
        "It rapidly switches between them, saving and restoring each one's registers",
        "It merges them into one program",
        "It can't; one program at a time until it quits",
      ],
      answer: 1,
      explanation:
        "Time slicing with context switches: the OS saves one program's registers, loads another's, and repeats thousands of times a second.",
    },
  },
];
