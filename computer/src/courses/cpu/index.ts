import type { Lesson } from "../types";
import SiliconLesson from "./Silicon";
import TransistorLesson from "./Transistor";
import SignalsLesson from "./Signals";
import GatesLesson from "./Gates";
import AdderLesson from "./Adder";
import MemoryLesson from "./Memory";
import CpuCycleLesson from "./CpuCycle";
import PipelineLesson from "./Pipeline";
import MultitaskingLesson from "./Multitasking";

export const lessons = [
  {
    id: "silicon",
    title: { en: "From sand to silicon", ja: "砂からシリコンへ" },
    tagline: { en: "What a chip is physically made of", ja: "チップは何でできているのか" },
    icon: "🏖️",
    Body: SiliconLesson,
    quiz: {
      question: {
        en: "Why do engineers add tiny amounts of phosphorus or boron to pure silicon?",
        ja: "純粋なシリコンに、ごく少量のリンやホウ素を加えるのはなぜでしょう？",
      },
      choices: [
        { en: "To turn silicon into an insulator between the wires", ja: "シリコンを配線の間の絶縁体にするため" },
        { en: "To control how easily electricity flows through it", ja: "電気の通しやすさを調整するため" },
        { en: "To make the wafer stronger", ja: "ウェハを丈夫にするため" },
        { en: "To grow the oxide layer on its surface", ja: "表面に酸化膜を育てるため" },
      ],
      answer: 1,
      explanation: {
        en: "This is called doping. Phosphorus adds free electrons and makes n-type silicon. Boron adds holes and makes p-type silicon. Either way, engineers can now control how well the silicon conducts.",
        ja: "これをドーピングと呼びます。リンは自由電子を増やしてn型シリコンを作り、ホウ素は正孔を増やしてp型シリコンを作ります。どちらの場合も、シリコンの電気の通しやすさを調整できるようになります。",
      },
    },
  },
  {
    id: "transistor",
    title: { en: "The transistor, a tiny switch", ja: "トランジスタという小さなスイッチ" },
    tagline: { en: "The basic building block of every chip", ja: "あらゆるチップを形づくる基本の部品" },
    icon: "🔌",
    Body: TransistorLesson,
    quiz: {
      question: {
        en: "In an nMOS transistor, what turns the switch ON?",
        ja: "nMOSトランジスタのスイッチをONにするのは何でしょう？",
      },
      choices: [
        { en: "Pushing current through the oxide into the silicon", ja: "酸化膜を通してシリコンへ電流を流しこむこと" },
        { en: "Putting a positive voltage on the gate", ja: "ゲートにプラスの電圧をかけること" },
        { en: "Putting a voltage on the drain", ja: "ドレインに電圧をかけること" },
        { en: "Connecting the source to ground", ja: "ソースをグラウンドにつなぐこと" },
      ],
      answer: 1,
      explanation: {
        en: "A positive voltage on the gate pulls electrons into a thin channel that connects the source and the drain, so current can flow. No current crosses the oxide. Remove the voltage and the channel disappears, so the current stops.",
        ja: "ゲートにプラスの電圧をかけると電子が引き寄せられ、ソースとドレインをつなぐ薄いチャネルができて電流が流れます。酸化膜を通り抜ける電流はありません。電圧をなくすとチャネルが消え、電流は止まります。",
      },
    },
  },
  {
    id: "signals",
    title: { en: "Electric signals and the clock", ja: "電気信号とクロック" },
    tagline: { en: "How voltage becomes 0s and 1s", ja: "電圧が0と1になるしくみ" },
    icon: "⚡",
    Body: SignalsLesson,
    quiz: {
      question: {
        en: "What sets how short one tick can be?",
        ja: "1ティックをどこまで短くできるかを決めるのは何でしょう？",
      },
      choices: [
        { en: "How many wires carry each number", ja: "1つの数を何本の配線で送るか" },
        { en: "The slowest signal path", ja: "いちばん遅い信号の経路" },
        { en: "The fastest signal path", ja: "いちばん速い信号の経路" },
        { en: "How much noise is on the wires", ja: "配線に乗るノイズの大きさ" },
      ],
      answer: 1,
      explanation: {
        en: "Every signal must arrive and settle before the next tick. If a tick is shorter than the slowest path, the receiver reads a bit that has not arrived yet.",
        ja: "次のティックまでに、すべての信号が届いて落ち着かなければなりません。1ティックがいちばん遅い経路より短いと、受信側はまだ届いていないビットを読んでしまいます。",
      },
    },
  },
  {
    id: "gates",
    title: { en: "Logic gates", ja: "論理ゲート" },
    tagline: {
      en: "Wiring switches together to compute yes-or-no answers",
      ja: "スイッチをつないで「はい・いいえ」の答えを出す",
    },
    icon: "🚪",
    Body: GatesLesson,
    quiz: {
      question: { en: "An AND gate outputs 1 when…", ja: "ANDゲートが1を出力するのはどんなとき？" },
      choices: [
        { en: "At least one input is 1", ja: "少なくとも1つの入力が1のとき" },
        { en: "Both inputs are 1", ja: "両方の入力が1のとき" },
        { en: "Both inputs are 0", ja: "両方の入力が0のとき" },
        { en: "The inputs differ", ja: "2つの入力が異なるとき" },
      ],
      answer: 1,
      explanation: {
        en: "AND outputs 1 only when both inputs are 1. OR outputs 1 when at least one input is 1, and XOR outputs 1 when the inputs differ.",
        ja: "ANDが1を出力するのは、両方の入力が1のときだけです。少なくとも1つの入力が1なら1を出すのはOR、入力が異なるときに1を出すのはXORです。",
      },
    },
  },
  {
    id: "adder",
    title: { en: "Binary and adding numbers", ja: "2進数と足し算" },
    tagline: { en: "How gates do arithmetic", ja: "ゲートが計算をするしくみ" },
    icon: "➕",
    Body: AdderLesson,
    quiz: {
      question: { en: "In binary, what is 1 + 1?", ja: "1 + 1 の答えを2進数で書くと、どうなるでしょう？" },
      choices: [
        { en: "2", ja: "2" },
        { en: "11", ja: "11" },
        { en: "10", ja: "10" },
        { en: "0, with no carry", ja: "0（繰り上がりなし）" },
      ],
      answer: 2,
      explanation: {
        en: "Binary has only the digits 0 and 1, so two is written 10. The sum bit is 0, and a 1 carries into the next column.",
        ja: "2進数には0と1の数字しかないので、2は10と書きます。その桁の和は0になり、1が次の桁へ繰り上がります。",
      },
    },
  },
  {
    id: "memory",
    title: { en: "How memory remembers bits", ja: "メモリがビットを覚えるしくみ" },
    tagline: { en: "Latches, registers, caches, and RAM", ja: "ラッチ、レジスタ、キャッシュ、RAM" },
    icon: "🧠",
    Body: MemoryLesson,
    quiz: {
      question: { en: "Why do CPUs have caches?", ja: "CPUにキャッシュがあるのはなぜでしょう？" },
      choices: [
        { en: "To make up for RAM being too small", ja: "RAMの容量不足を補うため" },
        {
          en: "To keep recently used data close to the core, because reaching RAM is slow",
          ja: "RAMから読むのは遅いので、最近使ったデータをコアの近くに置いておくため",
        },
        { en: "To keep data safe when the power goes off", ja: "電源を切ってもデータを残しておくため" },
        { en: "To store the operating system", ja: "OSを保存するため" },
      ],
      answer: 1,
      explanation: {
        en: "Reading from RAM takes about 100 ns, which is a few hundred clock cycles. A small cache next to the core holds recently used data, and reading from it takes about 4 cycles.",
        ja: "RAMから読むには約100 ns、つまり数百クロックサイクルかかります。コアのすぐ隣にある小さなキャッシュは最近使ったデータを持っていて、約4サイクルで読めます。",
      },
    },
  },
  {
    id: "cpu-cycle",
    title: { en: "Fetch, decode, execute", ja: "フェッチ、デコード、実行" },
    tagline: { en: "Step through a toy CPU running a program", ja: "おもちゃのCPUでプログラムを1ステップずつ動かす" },
    icon: "🔁",
    Body: CpuCycleLesson,
    quiz: {
      question: {
        en: "What does the program counter (PC) hold?",
        ja: "プログラムカウンタ（PC）が持っているのは何でしょう？",
      },
      choices: [
        { en: "The result of the last addition", ja: "直前の足し算の結果" },
        { en: "The instruction being worked on right now", ja: "いま処理している命令" },
        { en: "The memory address of the next instruction", ja: "次の命令のメモリアドレス" },
        { en: "The clock speed", ja: "クロックの速さ" },
      ],
      answer: 2,
      explanation: {
        en: "The PC holds the address of the next instruction to fetch. A jump instruction writes a new address into it. The instruction being worked on right now sits in the IR, not the PC. The result of an addition goes into register A, the accumulator.",
        ja: "PCは次にフェッチする命令のアドレスを持っています。ジャンプ命令はPCに新しいアドレスを書き込みます。いま処理している命令が入るのは、PCではなくIRです。足し算の結果が入るのは、アキュムレータのレジスタAです。",
      },
    },
  },
  {
    id: "pipeline",
    title: { en: "Pipelining", ja: "パイプライン" },
    tagline: { en: "Working on several instructions at once", ja: "いくつもの命令を同時に進める" },
    icon: "🏭",
    Body: PipelineLesson,
    quiz: {
      question: {
        en: "Once a 4-stage pipeline is full, how many instructions finish each cycle?",
        ja: "4段のパイプラインがいっぱいになると、1サイクルに何個の命令が完了するでしょう？",
      },
      choices: [
        { en: "1/4", ja: "1/4" },
        { en: "1", ja: "1" },
        { en: "4", ja: "4" },
        { en: "16", ja: "16" },
      ],
      answer: 1,
      explanation: {
        en: "Each instruction still takes 4 cycles from start to finish. Once the pipeline is full, one instruction finishes every cycle. In the laundry demo, one basket finished every hour in the same way.",
        ja: "1つの命令が始まってから終わるまでには、やはり4サイクルかかります。でもパイプラインがいっぱいになると、毎サイクル1つの命令が完了します。洗濯の例で、1時間ごとに1回分が仕上がったのと同じです。",
      },
    },
  },
  {
    id: "multitasking",
    title: { en: "Multitasking and multiple cores", ja: "マルチタスクとマルチコア" },
    tagline: { en: "How one chip runs hundreds of programs", ja: "1つのチップで何百ものプログラムを動かすしくみ" },
    icon: "🤹",
    Body: MultitaskingLesson,
    quiz: {
      question: {
        en: "On a single core, how does the OS make many programs seem to run at once?",
        ja: "コアが1つしかないとき、OSはどうやって多くのプログラムを同時に動いているように見せているのでしょう？",
      },
      choices: [
        { en: "It runs them all in the exact same instant", ja: "すべてをまったく同じ瞬間に実行している" },
        {
          en: "It switches between them thousands of times a second, saving and loading each one's registers",
          ja: "1秒間に何千回もプログラムを切り替え、そのたびにレジスタを保存したり読み込んだりしている",
        },
        {
          en: "It gives each program its own small part of the core's ALU so they all run together",
          ja: "コアのALUを小さく分けて、各プログラムに1つずつ与えて同時に動かしている",
        },
        { en: "It runs each program to the end before it starts the next", ja: "1つのプログラムを最後まで動かしてから、次を動かしている" },
      ],
      answer: 1,
      explanation: {
        en: "The OS gives each program a short time slice. At each context switch it saves one program's registers and loads the next program's registers. On a simple core, only one program runs at any instant, but the turns are so short that they all seem to run at once.",
        ja: "OSは各プログラムに短いタイムスライスを割り当てます。コンテキストスイッチのたびに、今のプログラムのレジスタを保存し、次のプログラムのレジスタを読み込みます。単純なコアでは、どの瞬間にも動いているのは1つだけです。でも持ち時間がとても短いので、すべてが同時に動いているように見えます。",
      },
    },
  },
] as const satisfies readonly Lesson[];

export type LessonId = (typeof lessons)[number]["id"];
