import type { Bi } from "../../../i18n";
import type { LessonId } from "..";
import { GATES } from "../gates/logic";
import { halfAdd } from "../adder/logic";
import type { Bit, Circuit, Part, PartKind, PinRef, Wire } from "./circuit";

export type LevelId = "not" | "nand" | "half-adder" | "latch" | "d-latch" | "flip-flop" | "register";

/** A level input or output, placed where the level puts it. Its id is also its name in the spec. */
export type Terminal = { id: string; name: Bi; x: number; y: number };

/** Input values to set and the outputs to expect once the circuit settles. An output left out is not checked. */
export type Row = { inputs: Readonly<Record<string, Bit>>; expect: Readonly<Record<string, Bit>> };

/**
 * A truth table runs every row on a fresh circuit. A sequence runs its steps in order on one circuit, so a step can test
 * what the circuit remembers from the steps before it.
 */
export type Spec = { kind: "truth"; rows: readonly Row[] } | { kind: "sequence"; steps: readonly Row[] };

export type Level = {
  id: LevelId;
  lesson: LessonId;
  /** A short name for the level list. */
  name: Bi;
  title: Bi;
  goal: Bi;
  hint: Bi;
  done: Bi;
  palette: readonly PartKind[];
  /** The part this circuit turns into once it works. */
  unlocks?: PartKind;
  rails: boolean;
  inputs: readonly Terminal[];
  outputs: readonly Terminal[];
  spec: Spec;
  /** The parts and wires of one circuit that passes, laid out to fit the board. */
  solution: Circuit;
};

const named = (s: string): Bi => ({ en: s, ja: s, fr: s });
const OUT: Bi = { en: "OUT", ja: "出力", fr: "SORTIE" };

const at = (id: string, x: number, y: number, name: Bi = named(id)): Terminal => ({ id, name, x, y });
const part = (id: string, kind: PartKind, x: number, y: number): Part => ({ id, kind, x, y });

/** "p1.g" names pin g of part p1. A bare id names the only pin of a terminal. */
const ref = (s: string): PinRef => {
  const [p, pin = "pin"] = s.split(".");
  return { part: p!, pin };
};
const wires = (...pairs: readonly (readonly [string, string])[]): Wire[] => pairs.map(([a, b]) => ({ a: ref(a), b: ref(b) }));

const bit = (b: boolean): Bit => (b ? 1 : 0);
const row = (inputs: Record<string, Bit>, expect: Record<string, Bit> = {}): Row => ({ inputs, expect });
const pairs: readonly (readonly [boolean, boolean])[] = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
];

/** One step of the register spec: D3 to D0 as a string of bits, CLK, and the Q3 to Q0 to expect. */
function reg(d: string, clk: Bit, q?: string): Row {
  const bits = (s: string, name: string) => Object.fromEntries([...s].map((c, i) => [`${name}${3 - i}`, Number(c) as Bit]));
  return row({ ...bits(d, "D"), CLK: clk }, q ? bits(q, "Q") : {});
}

const RAILS = { power: { x: 230, y: 5 }, ground: { x: 230, y: 399 } } as const;

export const LEVELS: readonly Level[] = [
  {
    id: "not",
    lesson: "gates",
    name: named("NOT"),
    title: { en: "NOT from two transistors", ja: "2個のトランジスタでNOT", fr: "Un NOT avec deux transistors" },
    goal: {
      en: "Build a NOT gate. OUT must be 1 when A is 0, and 0 when A is 1. You have one pMOS, one nMOS, the power line, and ground.",
      ja: "NOTゲートを作りましょう。Aが0のとき出力は1、Aが1のとき出力は0になる必要があります。使えるのはpMOSとnMOS、電源線、グラウンドです。",
      fr: "Construisez une porte NOT. SORTIE doit valoir 1 quand A vaut 0, et 0 quand A vaut 1. Vous disposez d’un pMOS, d’un nMOS, de la ligne d’alimentation et de la masse.",
    },
    hint: {
      en: "A pMOS turns on when its gate is 0, so put it between the power line and OUT. An nMOS turns on when its gate is 1, so put it between OUT and ground. Then wire A to both transistor gates.",
      ja: "pMOSはゲートが0のときONになるので、電源線と出力の間に置きます。nMOSはゲートが1のときONになるので、出力とグラウンドの間に置きます。最後に、Aを2つのトランジスタのゲートにつなぎます。",
      fr: "Un pMOS conduit quand sa grille est à 0. Placez-le donc entre la ligne d’alimentation et SORTIE. Un nMOS conduit quand sa grille est à 1. Placez-le donc entre SORTIE et la masse. Reliez ensuite A aux grilles des deux transistors.",
    },
    done: {
      en: "That is a CMOS NOT gate, the same pair as in the logic gates lesson. NOT is now a part in your parts box.",
      ja: "これがCMOSのNOTゲートです。論理ゲートのレッスンに出てきた組み合わせと同じです。NOTが部品箱に加わりました。",
      fr: "Voilà une porte NOT CMOS, la même paire que dans la leçon « Les portes logiques ». NOT est maintenant un composant de votre boîte à composants.",
    },
    palette: ["pmos", "nmos"],
    unlocks: "NOT",
    rails: true,
    inputs: [at("A", 15, 195)],
    outputs: [at("OUT", 485, 195, OUT)],
    spec: {
      kind: "truth",
      rows: [false, true].map((a) => row({ A: bit(a) }, { OUT: bit(GATES.NOT.fn(a, false)) })),
    },
    solution: {
      parts: [part("p1", "pmos", 245, 90), part("p2", "nmos", 245, 260)],
      wires: wires(["POWER", "p1.s"], ["p1.d", "p2.d"], ["p1.d", "OUT"], ["p2.s", "GROUND"], ["A", "p1.g"], ["A", "p2.g"]),
    },
  },
  {
    id: "nand",
    lesson: "gates",
    name: named("NAND"),
    title: { en: "NAND from four transistors", ja: "4個のトランジスタでNAND", fr: "Un NAND avec quatre transistors" },
    goal: {
      en: "Build a NAND gate. OUT is 0 only when A and B are both 1. Use two pMOS and two nMOS.",
      ja: "NANDゲートを作りましょう。出力が0になるのは、AとBが両方1のときだけです。pMOSを2個、nMOSを2個使います。",
      fr: "Construisez une porte NAND. SORTIE vaut 0 seulement quand A et B valent tous les deux 1. Utilisez deux pMOS et deux nMOS.",
    },
    hint: {
      en: "Put the two nMOS in series, from OUT to ground, so OUT reaches ground only when both are on. Put the two pMOS in parallel, each from the power line to OUT, so either one can connect OUT to the power line.",
      ja: "2個のnMOSを、出力からグラウンドまで直列につなぎます。こうすると、出力がグラウンドにつながるのは両方ONのときだけです。2個のpMOSは、どちらも電源線と出力の間に並列につなぎます。こうすると、どちらか1個がONなら出力は電源線につながります。",
      fr: "Placez les deux nMOS en série, de SORTIE jusqu’à la masse. Ainsi, SORTIE n’atteint la masse que si les deux conduisent. Placez les deux pMOS en parallèle, chacun entre la ligne d’alimentation et SORTIE. Ainsi, l’un ou l’autre suffit pour relier SORTIE à la ligne d’alimentation.",
    },
    done: {
      en: "NAND is now a part too. AND, OR, and XOR join the parts box as well. Each of them can be built from NANDs, so you can skip wiring them. From here on, you build with gates instead of single transistors.",
      ja: "NANDも部品になりました。AND、OR、XORも部品箱に加わります。どれもNANDだけで作れるので、ここでは配線を省きます。ここからは、トランジスタ1個ずつではなく、ゲートを組み合わせて作ります。",
      fr: "NAND devient un composant, lui aussi. AND, OR et XOR rejoignent également la boîte à composants. Chacune de ces portes peut se construire avec des NAND, vous pouvez donc vous épargner leur câblage. Désormais, vous construisez avec des portes plutôt qu’avec des transistors un par un.",
    },
    palette: ["pmos", "nmos", "NOT"],
    unlocks: "NAND",
    rails: true,
    inputs: [at("A", 15, 170), at("B", 15, 270)],
    outputs: [at("OUT", 485, 180, OUT)],
    spec: {
      kind: "truth",
      rows: pairs.map(([a, b]) => row({ A: bit(a), B: bit(b) }, { OUT: bit(GATES.NAND.fn(a, b)) })),
    },
    solution: {
      parts: [part("p1", "pmos", 95, 70), part("p2", "pmos", 325, 70), part("p3", "nmos", 245, 190), part("p4", "nmos", 245, 295)],
      wires: wires(
        ["POWER", "p1.s"],
        ["POWER", "p2.s"],
        ["p1.d", "p3.d"],
        ["p2.d", "p3.d"],
        ["p3.d", "OUT"],
        ["p3.s", "p4.d"],
        ["p4.s", "GROUND"],
        ["A", "p1.g"],
        ["A", "p3.g"],
        ["B", "p2.g"],
        ["B", "p4.g"],
      ),
    },
  },
  {
    id: "half-adder",
    lesson: "adder",
    name: { en: "Half adder", ja: "半加算器", fr: "Demi-additionneur" },
    title: { en: "A half adder", ja: "半加算器", fr: "Un demi-additionneur" },
    goal: {
      en: "Add two bits. SUM is the ones digit of A + B, and CARRY is the twos digit. In binary, 1 + 1 = 10, so then SUM = 0 and CARRY = 1.",
      ja: "2つのビットを足しましょう。和はA + Bの1の位、繰り上がりは2の位です。2進数では1 + 1 = 10なので、このとき和は0、繰り上がりは1です。",
      fr: "Additionnez deux bits. SOMME est le chiffre de valeur 1 de A + B, et RETENUE le chiffre de valeur 2. En binaire, 1 + 1 = 10, donc dans ce cas SOMME = 0 et RETENUE = 1.",
    },
    hint: {
      en: "SUM is 1 when exactly one input is 1. Which gate does that? CARRY is 1 only when both inputs are 1.",
      ja: "和は、入力のうちちょうど1つが1のときに1になります。そうなるゲートはどれでしょう？繰り上がりは、両方の入力が1のときだけ1になります。",
      fr: "SOMME vaut 1 quand une seule des deux entrées vaut 1. Quelle porte fait cela ? RETENUE vaut 1 seulement quand les deux entrées valent 1.",
    },
    done: {
      en: "That is the half adder from the lesson on adding numbers. Next, you build circuits that remember a bit.",
      ja: "これが、足し算のレッスンに出てきた半加算器です。次は、ビットを覚える回路を作ります。",
      fr: "Voilà le demi-additionneur de la leçon « Le binaire et l’addition ». Vous allez maintenant construire des circuits qui retiennent un bit.",
    },
    palette: ["XOR", "AND", "OR", "NAND"],
    rails: false,
    inputs: [at("A", 15, 110), at("B", 15, 270)],
    outputs: [at("SUM", 485, 110, { en: "SUM", ja: "和", fr: "SOMME" }), at("CARRY", 485, 270, { en: "CARRY", ja: "繰り上がり", fr: "RETENUE" })],
    spec: {
      kind: "truth",
      rows: pairs.map(([a, b]) => {
        const r = halfAdd(a, b);
        return row({ A: bit(a), B: bit(b) }, { SUM: bit(r.sum), CARRY: bit(r.carry) });
      }),
    },
    solution: {
      parts: [part("p1", "XOR", 240, 85), part("p2", "AND", 240, 245)],
      wires: wires(["A", "p1.a"], ["B", "p1.b"], ["A", "p2.a"], ["B", "p2.b"], ["p1.out", "SUM"], ["p2.out", "CARRY"]),
    },
  },
  {
    id: "latch",
    lesson: "memory",
    name: { en: "Latch", ja: "ラッチ", fr: "Verrou" },
    title: { en: "A latch", ja: "ラッチ", fr: "Un verrou" },
    goal: {
      en: "Build a latch that remembers one bit. S = 1 stores a 1 in Q, and R = 1 stores a 0. While both are 0, Q keeps its bit. The memory lesson built it as Q = (S OR Q) AND NOT R.",
      ja: "1ビットを覚えるラッチを作りましょう。S = 1でQに1を、R = 1でQに0を記憶します。両方が0の間、Qはビットを保ちます。メモリのレッスンでは、Q = (S OR Q) AND NOT R として作りました。",
      fr: "Construisez un verrou qui retient un bit. S = 1 range un 1 dans Q, et R = 1 y range un 0. Tant que les deux valent 0, Q garde son bit. La leçon « Comment la mémoire retient les bits » l’a construit ainsi : Q = (S OR Q) AND NOT R.",
    },
    hint: {
      en: "Wire the AND output to Q and also back into one OR input. S goes into the other OR input. NOT R goes into the second AND input.",
      ja: "ANDの出力をQにつなぎ、さらにORの入力の1つにも戻します。ORのもう1つの入力にはSを入れます。ANDの2つ目の入力には、NOT Rを入れます。",
      fr: "Reliez la sortie du AND à Q, et ramenez-la aussi sur une entrée du OR. S va sur l’autre entrée du OR. NOT R va sur la seconde entrée du AND.",
    },
    done: {
      en: "Your latch is now a part with the pins S, R, and Q.",
      ja: "作ったラッチが、S、R、Qのピンを持つ部品になりました。",
      fr: "Votre verrou est maintenant un composant, avec les broches S, R et Q.",
    },
    palette: ["OR", "AND", "NOT", "NAND"],
    unlocks: "LATCH",
    rails: false,
    inputs: [at("S", 15, 105), at("R", 15, 290)],
    outputs: [at("Q", 485, 185)],
    spec: {
      kind: "sequence",
      steps: [
        row({ S: 0, R: 1 }, { Q: 0 }),
        row({ S: 0, R: 0 }, { Q: 0 }),
        row({ S: 1, R: 0 }, { Q: 1 }),
        row({ S: 0, R: 0 }, { Q: 1 }),
        row({ S: 0, R: 1 }, { Q: 0 }),
        row({ S: 0, R: 0 }, { Q: 0 }),
      ],
    },
    solution: {
      parts: [part("p1", "OR", 170, 60), part("p2", "NOT", 170, 280), part("p3", "AND", 330, 160)],
      wires: wires(["S", "p1.b"], ["R", "p2.a"], ["p1.out", "p3.a"], ["p2.out", "p3.b"], ["p3.out", "Q"], ["p3.out", "p1.a"]),
    },
  },
  {
    id: "d-latch",
    lesson: "memory",
    name: { en: "D latch", ja: "Dラッチ", fr: "Verrou D" },
    title: { en: "A D latch", ja: "Dラッチ", fr: "Un verrou D" },
    goal: {
      en: "Build a D latch. While E is 1, Q follows D. While E is 0, Q keeps its bit, whatever D does.",
      ja: "Dラッチを作りましょう。Eが1の間、QはDに従います。Eが0の間は、Dがどう変わってもQはビットを保ちます。",
      fr: "Construisez un verrou D. Tant que E vaut 1, Q suit D. Tant que E vaut 0, Q garde son bit, quoi que fasse D.",
    },
    hint: {
      en: "Put one NOT and two AND gates in front of your latch, so that S = D AND E and R = (NOT D) AND E.",
      ja: "ラッチの前にNOTを1個とANDを2個置き、S = D AND E、R = (NOT D) AND E となるようにつなぎます。",
      fr: "Placez un NOT et deux portes AND devant votre verrou, de sorte que S = D AND E et R = (NOT D) AND E.",
    },
    done: {
      en: "The D latch is now a part with the pins D, E, and Q.",
      ja: "Dラッチが、D、E、Qのピンを持つ部品になりました。",
      fr: "Le verrou D est maintenant un composant, avec les broches D, E et Q.",
    },
    palette: ["LATCH", "AND", "NOT", "OR"],
    unlocks: "DLATCH",
    rails: false,
    inputs: [at("D", 15, 90), at("E", 15, 200)],
    outputs: [at("Q", 485, 195)],
    spec: {
      kind: "sequence",
      steps: [
        row({ D: 0, E: 1 }, { Q: 0 }),
        row({ D: 1, E: 1 }, { Q: 1 }),
        row({ D: 1, E: 0 }, { Q: 1 }),
        row({ D: 0, E: 0 }, { Q: 1 }),
        row({ D: 0, E: 1 }, { Q: 0 }),
        row({ D: 0, E: 0 }, { Q: 0 }),
        row({ D: 1, E: 0 }, { Q: 0 }),
      ],
    },
    solution: {
      parts: [part("p1", "AND", 215, 85), part("p2", "NOT", 110, 285), part("p3", "AND", 215, 250), part("p4", "LATCH", 340, 170)],
      wires: wires(
        ["D", "p1.a"],
        ["E", "p1.b"],
        ["D", "p2.a"],
        ["E", "p3.a"],
        ["p2.out", "p3.b"],
        ["p1.out", "p4.S"],
        ["p3.out", "p4.R"],
        ["p4.Q", "Q"],
      ),
    },
  },
  {
    id: "flip-flop",
    lesson: "memory",
    name: { en: "Flip-flop", ja: "フリップフロップ", fr: "Bascule" },
    title: { en: "A flip-flop", ja: "フリップフロップ", fr: "Une bascule" },
    goal: {
      en: "Build a flip-flop. Q copies D only at the instant CLK rises from 0 to 1. The rest of the time, Q keeps its bit.",
      ja: "フリップフロップを作りましょう。QがDを写し取るのは、CLKが0から1に上がる瞬間だけです。それ以外のときは、Qはビットを保ちます。",
      fr: "Construisez une bascule. Q recopie D seulement à l’instant où CLK passe de 0 à 1. Le reste du temps, Q garde son bit.",
    },
    hint: {
      en: "Use two D latches in a row, with the first latch's Q wired to the second latch's D. Put NOT CLK on the first latch's E and CLK on the second latch's E.",
      ja: "Dラッチを2つ並べ、1つ目のラッチのQを2つ目のラッチのDにつなぎます。1つ目のラッチのEにはNOT CLKを、2つ目のラッチのEにはCLKをつなぎます。",
      fr: "Utilisez deux verrous D l’un après l’autre, en reliant le Q du premier au D du second. Mettez NOT CLK sur le E du premier verrou, et CLK sur le E du second.",
    },
    done: {
      en: "The flip-flop is now a part with the pins D, CLK, and Q.",
      ja: "フリップフロップが、D、CLK、Qのピンを持つ部品になりました。",
      fr: "La bascule est maintenant un composant, avec les broches D, CLK et Q.",
    },
    palette: ["DLATCH", "NOT", "LATCH", "AND"],
    unlocks: "FLIPFLOP",
    rails: false,
    inputs: [at("D", 15, 65), at("CLK", 15, 240)],
    outputs: [at("Q", 485, 125)],
    spec: {
      kind: "sequence",
      steps: [
        row({ D: 0, CLK: 1 }, { Q: 0 }),
        row({ D: 1, CLK: 1 }, { Q: 0 }),
        row({ D: 1, CLK: 0 }, { Q: 0 }),
        row({ D: 1, CLK: 1 }, { Q: 1 }),
        row({ D: 0, CLK: 1 }, { Q: 1 }),
        row({ D: 0, CLK: 0 }, { Q: 1 }),
        row({ D: 0, CLK: 1 }, { Q: 0 }),
      ],
    },
    solution: {
      parts: [part("p1", "NOT", 100, 170), part("p2", "DLATCH", 200, 60), part("p3", "DLATCH", 340, 100)],
      wires: wires(["D", "p2.D"], ["CLK", "p1.a"], ["p1.out", "p2.E"], ["CLK", "p3.E"], ["p2.Q", "p3.D"], ["p3.Q", "Q"]),
    },
  },
  {
    id: "register",
    lesson: "memory",
    name: { en: "Register", ja: "レジスタ", fr: "Registre" },
    title: { en: "A 4-bit register", ja: "4ビットのレジスタ", fr: "Un registre 4 bits" },
    goal: {
      en: "Build a register that stores 4 bits. At each rising edge of CLK, every Q takes its D at the same instant. Real registers hold 8, 32, or 64 bits, but 4 fit on this board. This one also leaves out the WRITE selectors from the memory lesson, so it stores at every rising edge.",
      ja: "4ビットを記憶するレジスタを作りましょう。CLKが立ち上がるたびに、すべてのQが同じ瞬間にそれぞれのDを受け取ります。本物のレジスタは8、32、64ビットなどですが、このボードには4ビットぶんが収まります。また、メモリのレッスンにあったWRITEのセレクタも省いているので、立ち上がりのたびに記憶します。",
      fr: "Construisez un registre qui stocke 4 bits. À chaque front montant de CLK, chaque Q prend la valeur de son D, toutes au même instant. Les vrais registres contiennent 8, 32 ou 64 bits, mais 4 tiennent sur cette plaque. Celui-ci laisse aussi de côté les sélecteurs WRITE de la leçon « Comment la mémoire retient les bits ». Il enregistre donc à chaque front montant.",
    },
    hint: {
      en: "Use one flip-flop per bit. Wire each D input to a flip-flop's D, and that flip-flop's Q to the matching Q output. Then wire the one CLK to all four flip-flops.",
      ja: "1ビットにつきフリップフロップを1個使います。各D入力をフリップフロップのDに、そのフリップフロップのQを対応するQ出力につなぎます。最後に、1本のCLKを4個すべてのフリップフロップにつなぎます。",
      fr: "Utilisez une bascule par bit. Reliez chaque entrée D au D d’une bascule, et le Q de cette bascule à la sortie Q correspondante. Reliez ensuite l’unique CLK aux quatre bascules.",
    },
    done: {
      en: "You built a register from two kinds of transistor. The registers A, B, PC, and IR in the fetch, decode, execute lesson work this way, with a WRITE selector on each bit.",
      ja: "2種類のトランジスタから、レジスタを作り上げました。「フェッチ、デコード、実行」のレッスンに出てくるレジスタA、B、PC、IRも、各ビットにWRITEのセレクタがついているほかは、同じしくみです。",
      fr: "Vous avez construit un registre à partir de deux sortes de transistors. Les registres A, B, PC et IR de la leçon « Charger, décoder, exécuter » fonctionnent ainsi, avec en plus un sélecteur WRITE sur chaque bit.",
    },
    palette: ["FLIPFLOP", "DLATCH", "NOT"],
    rails: false,
    inputs: [at("D3", 15, 15), at("D2", 15, 120), at("D1", 15, 225), at("D0", 15, 330), at("CLK", 15, 395)],
    outputs: [at("Q3", 485, 35), at("Q2", 485, 140), at("Q1", 485, 245), at("Q0", 485, 350)],
    spec: {
      kind: "sequence",
      steps: [
        reg("1010", 0),
        reg("1010", 1, "1010"),
        reg("1010", 0, "1010"),
        reg("0110", 0, "1010"),
        reg("0110", 1, "0110"),
        reg("1111", 1, "0110"),
        reg("1111", 0, "0110"),
      ],
    },
    solution: {
      parts: [0, 1, 2, 3].map((i) => part(`p${i + 1}`, "FLIPFLOP", 220, 10 + i * 105)),
      wires: [3, 2, 1, 0].flatMap((b, i) => wires([`D${b}`, `p${i + 1}.D`], ["CLK", `p${i + 1}.CLK`], [`p${i + 1}.Q`, `Q${b}`])),
    },
  },
];

/** The fixed parts of a level: its inputs, its outputs, and the power line and ground for transistor levels. */
export function terminals(level: Level): Part[] {
  const rails: Part[] = level.rails
    ? [part("POWER", "power", RAILS.power.x, RAILS.power.y), part("GROUND", "ground", RAILS.ground.x, RAILS.ground.y)]
    : [];
  return [
    ...rails,
    ...level.inputs.map((t) => part(t.id, "input", t.x, t.y)),
    ...level.outputs.map((t) => part(t.id, "output", t.x, t.y)),
  ];
}

export const blank = (level: Level): Circuit => ({ parts: terminals(level), wires: [] });

export const solved = (level: Level): Circuit => ({
  parts: [...terminals(level), ...level.solution.parts],
  wires: level.solution.wires,
});

export const steps = (spec: Spec): readonly Row[] => (spec.kind === "truth" ? spec.rows : spec.steps);
