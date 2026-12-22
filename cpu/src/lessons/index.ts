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
    title: "From sand to silicon",
    tagline: "What a chip is physically made of",
    icon: "🏖️",
    Body: SiliconLesson,
    quiz: {
      question: "Why do engineers add tiny amounts of phosphorus or boron to pure silicon?",
      choices: [
        "To make the chip shinier",
        "To control how easily electricity flows through it",
        "To make the wafer stronger",
        "To cool the chip down",
      ],
      answer: 1,
      explanation:
        "This is called doping. Phosphorus adds free electrons and makes n-type silicon. Boron adds holes and makes p-type silicon. Either way, the silicon now carries current in a way engineers can control.",
    },
  },
  {
    id: "transistor",
    title: "The transistor, a tiny switch",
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
        "A voltage on the gate pulls electrons into a thin channel that connects source and drain, so current can flow. Remove the voltage and the channel disappears, so current stops.",
    },
  },
  {
    id: "signals",
    title: "Electric signals and the clock",
    tagline: "How voltage becomes 0s and 1s",
    icon: "⚡",
    Body: SignalsLesson,
    quiz: {
      question: "A 3 GHz CPU's clock ticks about how many times per second?",
      choices: ["3 thousand", "3 million", "3 billion", "3 trillion"],
      answer: 2,
      explanation: "Giga means billion, so 3 GHz is 3,000,000,000 ticks every second.",
    },
  },
  {
    id: "gates",
    title: "Logic gates",
    tagline: "Wiring switches together to compute yes-or-no answers",
    icon: "🚪",
    Body: GatesLesson,
    quiz: {
      question: "An AND gate outputs 1 when…",
      choices: ["Either input is 1", "Both inputs are 1", "Both inputs are 0", "The inputs differ"],
      answer: 1,
      explanation: "AND outputs 1 only when every input is 1. An output of 1 when the inputs differ is XOR.",
    },
  },
  {
    id: "adder",
    title: "Binary and adding numbers",
    tagline: "How gates do arithmetic",
    icon: "➕",
    Body: AdderLesson,
    quiz: {
      question: "In binary, what is 1 + 1?",
      choices: ["2", "11", "10", "0, with nothing carried"],
      answer: 2,
      explanation: "1 + 1 = 2, and 2 is written 10 in binary. The sum bit is 0, and a 1 carries into the next column.",
    },
  },
  {
    id: "memory",
    title: "How memory remembers bits",
    tagline: "Latches, registers, caches, and RAM",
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
        "Reading from RAM takes about 100 clock cycles. A small cache next to the core holds recently used data, and reading from it takes about 4 cycles.",
    },
  },
  {
    id: "cpu-cycle",
    title: "Fetch, decode, execute",
    tagline: "Step through a toy CPU running a program",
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
      explanation: "The PC holds the address of the next instruction to fetch. A jump instruction writes a new address into it.",
    },
  },
  {
    id: "pipeline",
    title: "Pipelining",
    tagline: "Working on several instructions at once",
    icon: "🏭",
    Body: PipelineLesson,
    quiz: {
      question: "With a 4-stage pipeline running at full speed, roughly how many instructions finish each cycle?",
      choices: ["1/4", "1", "4", "16"],
      answer: 1,
      explanation:
        "Each instruction still takes 4 cycles. Once the pipeline is full, one instruction finishes every cycle, the same way a laundry line finishes one load per step.",
    },
  },
  {
    id: "multitasking",
    title: "Multitasking and multiple cores",
    tagline: "How one chip runs hundreds of programs",
    icon: "🤹",
    Body: MultitaskingLesson,
    quiz: {
      question: "On a single core, how does the OS run many programs 'at the same time'?",
      choices: [
        "It runs them all in the exact same instant",
        "It switches between them thousands of times a second, saving and restoring each one's registers",
        "It merges them into one program",
        "It can't; one program at a time until it quits",
      ],
      answer: 1,
      explanation:
        "The OS gives each program a short time slice. At each context switch it saves one program's registers and loads the next program's registers.",
    },
  },
];
