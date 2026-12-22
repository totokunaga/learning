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
        { en: "To make the chip shinier", ja: "チップをピカピカにするため" },
        { en: "To control how easily electricity flows through it", ja: "電気の流れやすさを調整するため" },
        { en: "To make the wafer stronger", ja: "ウェハを丈夫にするため" },
        { en: "To cool the chip down", ja: "チップを冷やすため" },
      ],
      answer: 1,
      explanation: {
        en: "This is called doping. Phosphorus adds free electrons and makes n-type silicon. Boron adds holes and makes p-type silicon. Either way, the silicon now carries current in a way engineers can control.",
        ja: "これをドーピングと呼びます。リンは自由電子を増やしてn型シリコンを作り、ホウ素は正孔を増やしてp型シリコンを作ります。どちらの場合も、電流の流れ方を設計どおりに調整できるようになります。",
      },
    },
  },
  {
    id: "transistor",
    title: { en: "The transistor, a tiny switch", ja: "トランジスタ、小さなスイッチ" },
    tagline: { en: "The one building block of every chip", ja: "すべてのチップを作るたった一つの部品" },
    icon: "🔌",
    Body: TransistorLesson,
    quiz: {
      question: {
        en: "In a MOSFET transistor, what turns the switch ON?",
        ja: "MOSFETトランジスタのスイッチをONにするのは何でしょう？",
      },
      choices: [
        { en: "Heating the transistor", ja: "トランジスタを温めること" },
        {
          en: "A voltage on the gate that opens a channel between source and drain",
          ja: "ゲートにかけた電圧が、ソースとドレインの間にチャネルを作ること",
        },
        { en: "Shining light on it", ja: "光を当てること" },
        { en: "Spinning the electrons", ja: "電子を回転させること" },
      ],
      answer: 1,
      explanation: {
        en: "A voltage on the gate pulls electrons into a thin channel that connects source and drain, so current can flow. Remove the voltage and the channel disappears, so current stops.",
        ja: "ゲートに電圧をかけると電子が引き寄せられ、ソースとドレインをつなぐ薄いチャネルができて電流が流れます。電圧をなくすとチャネルが消え、電流は止まります。",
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
        en: "A 3 GHz CPU's clock ticks about how many times per second?",
        ja: "3 GHzのCPUのクロックは、1秒間に約何回刻むでしょう？",
      },
      choices: [
        { en: "3 thousand", ja: "3千回" },
        { en: "3 million", ja: "300万回" },
        { en: "3 billion", ja: "30億回" },
        { en: "3 trillion", ja: "3兆回" },
      ],
      answer: 2,
      explanation: {
        en: "Giga means billion, so 3 GHz is 3,000,000,000 ticks every second.",
        ja: "ギガは10億を表すので、3 GHzは1秒間に3,000,000,000回です。",
      },
    },
  },
  {
    id: "gates",
    title: { en: "Logic gates", ja: "論理ゲート" },
    tagline: {
      en: "Wiring switches together to compute yes-or-no answers",
      ja: "スイッチをつないで「はい・いいえ」を計算する",
    },
    icon: "🚪",
    Body: GatesLesson,
    quiz: {
      question: { en: "An AND gate outputs 1 when…", ja: "ANDゲートが1を出力するのはどんなとき？" },
      choices: [
        { en: "Either input is 1", ja: "どちらかの入力が1のとき" },
        { en: "Both inputs are 1", ja: "両方の入力が1のとき" },
        { en: "Both inputs are 0", ja: "両方の入力が0のとき" },
        { en: "The inputs differ", ja: "2つの入力が異なるとき" },
      ],
      answer: 1,
      explanation: {
        en: "AND outputs 1 only when every input is 1. An output of 1 when the inputs differ is XOR.",
        ja: "ANDはすべての入力が1のときだけ1を出力します。入力が異なるときに1を出力するのはXORです。",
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
      question: { en: "In binary, what is 1 + 1?", ja: "2進数で 1 + 1 はいくつ？" },
      choices: [
        { en: "2", ja: "2" },
        { en: "11", ja: "11" },
        { en: "10", ja: "10" },
        { en: "0, with nothing carried", ja: "0（繰り上がりなし）" },
      ],
      answer: 2,
      explanation: {
        en: "1 + 1 = 2, and 2 is written 10 in binary. The sum bit is 0, and a 1 carries into the next column.",
        ja: "1 + 1 = 2 で、2は2進数で10と書きます。その桁は0になり、1が次の桁へ繰り上がります。",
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
        { en: "RAM is too small", ja: "RAMの容量が小さすぎるから" },
        {
          en: "Reaching RAM is slow, so recently used data is kept close and fast",
          ja: "RAMまでは遠くて遅いので、最近使ったデータを近くの速い場所に置くため",
        },
        { en: "Caches make the CPU cooler", ja: "キャッシュでCPUが冷えるから" },
        { en: "To store the operating system", ja: "OSを保存するため" },
      ],
      answer: 1,
      explanation: {
        en: "Reading from RAM takes about 100 clock cycles. A small cache next to the core holds recently used data, and reading from it takes about 4 cycles.",
        ja: "RAMから読むには約100クロックサイクルかかります。コアのすぐ隣にある小さなキャッシュは最近使ったデータを持っていて、約4サイクルで読めます。",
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
        en: "What does the Program Counter (PC) hold?",
        ja: "プログラムカウンタ（PC）が持っているのは何でしょう？",
      },
      choices: [
        { en: "The result of the last addition", ja: "直前の足し算の結果" },
        { en: "How many programs are running", ja: "動いているプログラムの数" },
        { en: "The memory address of the next instruction", ja: "次の命令のメモリアドレス" },
        { en: "The clock speed", ja: "クロックの速さ" },
      ],
      answer: 2,
      explanation: {
        en: "The PC holds the address of the next instruction to fetch. A jump instruction writes a new address into it.",
        ja: "PCは次にフェッチする命令のアドレスを持っています。ジャンプ命令はPCに新しいアドレスを書き込みます。",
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
        en: "With a 4-stage pipeline running at full speed, roughly how many instructions finish each cycle?",
        ja: "4段のパイプラインが全速で動いているとき、1サイクルあたり約何個の命令が完了するでしょう？",
      },
      choices: [
        { en: "1/4", ja: "1/4" },
        { en: "1", ja: "1" },
        { en: "4", ja: "4" },
        { en: "16", ja: "16" },
      ],
      answer: 1,
      explanation: {
        en: "Each instruction still takes 4 cycles. Once the pipeline is full, one instruction finishes every cycle, the same way a laundry line finishes one load per step.",
        ja: "1つの命令にかかるのは変わらず4サイクルです。でもパイプラインが埋まると、毎サイクル1つの命令が完了します。洗濯の流れ作業で、1ステップごとに1回分が仕上がるのと同じです。",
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
        en: "On a single core, how does the OS run many programs 'at the same time'?",
        ja: "コアが1つしかないとき、OSはどうやって多くのプログラムを「同時に」動かしているのでしょう？",
      },
      choices: [
        { en: "It runs them all in the exact same instant", ja: "すべてをまったく同じ瞬間に実行している" },
        {
          en: "It switches between them thousands of times a second, saving and restoring each one's registers",
          ja: "1秒間に何千回も切り替え、そのたびに各プログラムのレジスタを保存・復元している",
        },
        { en: "It merges them into one program", ja: "全部を1つのプログラムにまとめている" },
        { en: "It can't; one program at a time until it quits", ja: "できない。1つが終わるまで次は動かない" },
      ],
      answer: 1,
      explanation: {
        en: "The OS gives each program a short time slice. At each context switch it saves one program's registers and loads the next program's registers.",
        ja: "OSは各プログラムに短いタイムスライスを割り当てます。コンテキストスイッチのたびに、今のプログラムのレジスタを保存し、次のプログラムのレジスタを読み込みます。",
      },
    },
  },
];
