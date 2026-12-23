import type { Lesson } from "../types";
import MaterialsLesson from "./Materials";
import CellLesson from "./Cell";
import RefreshLesson from "./Refresh";
import AddressingLesson from "./Addressing";
import BytesLesson from "./Bytes";
import VirtualLesson from "./Virtual";
import LayoutLesson from "./Layout";
import StackLesson from "./Stack";
import HeapLesson from "./Heap";

export const lessons: readonly Lesson[] = [
  {
    id: "materials",
    title: { en: "What a RAM stick is made of", ja: "RAMスティックは何でできているのか" },
    tagline: { en: "Silicon chips, copper wires, and gold contacts", ja: "シリコンのチップ、銅の配線、金の端子" },
    icon: "🧱",
    Body: MaterialsLesson,
    quiz: {
      question: {
        en: "Why are the contacts along the bottom edge of a RAM stick plated with gold?",
        ja: "RAMスティックの下のふちに並ぶ端子が、金でめっきされているのはなぜでしょう？",
      },
      choices: [
        { en: "Gold stores bits better than silicon", ja: "金はシリコンよりビットをうまく記憶できるから" },
        { en: "Gold does not oxidize, so the contact stays clean and conducts well", ja: "金は酸化しないので、接点がきれいなまま電気をよく通すから" },
        { en: "Gold is a better conductor than copper", ja: "金は銅より電気をよく通すから" },
        { en: "Gold keeps the chips cool", ja: "金がチップを冷やすから" },
      ],
      answer: 1,
      explanation: {
        en: "Copper conducts electricity better than gold, but it slowly oxidizes in air, and the oxide layer blocks current. Gold does not oxidize, so a thin layer of it keeps every contact conducting for years.",
        ja: "じつは銅のほうが金より電気をよく通します。でも銅は空気中で少しずつ酸化し、その酸化した層が電流をさえぎります。金は酸化しないので、薄く金をのせておくだけで、どの端子も何年も電気を通し続けます。",
      },
    },
  },
  {
    id: "cell",
    title: { en: "One bit, one capacitor", ja: "1ビットに1つのコンデンサ" },
    tagline: { en: "How a DRAM cell writes and reads a bit", ja: "DRAMのセルがビットを書き込み、読み出すしくみ" },
    icon: "🔋",
    Body: CellLesson,
    quiz: {
      question: {
        en: "In a DRAM cell, what holds the bit?",
        ja: "DRAMのセルで、ビットを持っているのは何でしょう？",
      },
      choices: [
        { en: "A tiny magnet that points up or down", ja: "上か下を向く小さな磁石" },
        { en: "Electric charge stored in a tiny capacitor", ja: "小さなコンデンサにためた電荷" },
        { en: "A loop of gates whose output goes back into its input", ja: "出力を入力に戻すゲートのループ" },
        { en: "A tiny fuse that is burned out to store a 0", ja: "0を記憶するために焼き切る小さなヒューズ" },
      ],
      answer: 1,
      explanation: {
        en: "A DRAM cell is one transistor and one capacitor. A charged capacitor means 1 and an empty one means 0. The transistor connects the capacitor to the bit line only when the word line turns it on.",
        ja: "DRAMのセルは、トランジスタ1個とコンデンサ1個でできています。コンデンサに電荷がたまっていれば1、空なら0です。トランジスタは、ワード線がONにしたときだけ、コンデンサをビット線につなぎます。",
      },
    },
  },
  {
    id: "refresh",
    title: { en: "Leaks and refresh", ja: "漏れとリフレッシュ" },
    tagline: { en: "Why DRAM loses its bits, and how SRAM differs", ja: "DRAMのビットが消えてしまうわけと、SRAMとの違い" },
    icon: "💧",
    Body: RefreshLesson,
    quiz: {
      question: {
        en: "Why does DRAM need to be refreshed?",
        ja: "DRAMにリフレッシュが必要なのはなぜでしょう？",
      },
      choices: [
        { en: "The capacitors slowly leak their charge, so each row must be read and written back", ja: "コンデンサの電荷が少しずつ漏れるので、各行を読んで書き戻す必要があるから" },
        { en: "The capacitors slowly fill up with extra charge, so each row must be emptied", ja: "コンデンサに余分な電荷が少しずつたまるので、各行を空にする必要があるから" },
        { en: "Reading a row erases it, so the controller must re-read every row it used", ja: "行を読むと消えるので、使った行をすべて読み直す必要があるから" },
        { en: "RAM loses its bits when the power goes off, so each row is copied to the disk", ja: "電源が切れるとRAMのビットは消えるので、各行をディスクに写しておくから" },
      ],
      answer: 0,
      explanation: {
        en: "A normal read already writes its row back, so reads are not the problem. Charge leaks out of every capacitor, even in rows that no program reads, and the weakest cells can lose their bit in well under a second. So the memory controller refreshes every row at least once every 64 ms. It reads the row and writes the same bits back at full charge.",
        ja: "ふつうの読み出しは、その場で行を書き戻すので、問題は読み出しではありません。どのプログラムも読まない行でも、コンデンサからは電荷が漏れていきます。いちばん弱いセルは、1秒もたたないうちにビットを失うことがあります。そこでメモリコントローラは、すべての行を少なくとも64ミリ秒に1回リフレッシュします。行を読み出して、同じビットを満タンの電荷で書き戻すのです。",
      },
    },
  },
  {
    id: "addressing",
    title: { en: "Rows, columns, and the bus", ja: "行、列、そしてバス" },
    tagline: { en: "How a chip uses an address to pick one cell among billions", ja: "チップがアドレスを使って、何十億ものセルから1つを選ぶしくみ" },
    icon: "🗺️",
    Body: AddressingLesson,
    quiz: {
      question: {
        en: "Why is reading from a row that is already open faster than reading from a new row?",
        ja: "すでに開いている行から読むほうが、新しい行から読むより速いのはなぜでしょう？",
      },
      choices: [
        { en: "An open row sits closer to the memory controller", ja: "開いている行は、メモリコントローラに近い場所にあるから" },
        { en: "The row is already copied into the row buffer, so only the column step is left", ja: "その行はもう行バッファに写されているので、残りは列を選ぶ手順だけだから" },
        { en: "The open row's cells still have full charge, so they read faster", ja: "開いている行のセルは電荷が満タンなので速く読めるから" },
        { en: "The CPU's cache already holds that row", ja: "その行は、もうCPUのキャッシュに入っているから" },
      ],
      answer: 1,
      explanation: {
        en: "Opening a row copies the whole row into the sense amplifiers, called the row buffer. While the row stays open, the chip only has to pick a column. A new row means closing the old one and opening the next one first.",
        ja: "行を開くと、その行全体がセンスアンプ、つまり行バッファに写されます。行が開いている間は、チップは列を選ぶだけで済みます。新しい行のときは、まず古い行を閉じて、次の行を開かなければなりません。",
      },
    },
  },
  {
    id: "bytes",
    title: { en: "Bytes and addresses", ja: "バイトとアドレス" },
    tagline: { en: "How numbers and text are stored as bytes", ja: "数や文字がバイトとして記憶されるしくみ" },
    icon: "🔢",
    Body: BytesLesson,
    quiz: {
      question: {
        en: "A little-endian CPU stores the 4-byte number 0x12345678 at address 100. Which byte is at address 100?",
        ja: "リトルエンディアンのCPUが、4バイトの数 0x12345678 をアドレス100に書き込みます。アドレス100に入るバイトはどれでしょう？",
      },
      choices: [
        { en: "0x12", ja: "0x12" },
        { en: "0x34", ja: "0x34" },
        { en: "0x56", ja: "0x56" },
        { en: "0x78", ja: "0x78" },
      ],
      answer: 3,
      explanation: {
        en: "Little-endian puts the lowest byte, the one worth the least, first. In 0x12345678 that byte is 0x78. Addresses 100, 101, 102, and 103 hold 0x78, 0x56, 0x34, and 0x12. x86 and most ARM CPUs work this way.",
        ja: "リトルエンディアンでは、いちばん下の位のバイトを先に置きます。0x12345678 では、それは 0x78 です。アドレス100、101、102、103には、0x78、0x56、0x34、0x12が入ります。x86やほとんどのARMのCPUはこの方式です。",
      },
    },
  },
  {
    id: "virtual",
    title: { en: "Virtual memory", ja: "仮想メモリ" },
    tagline: { en: "Every program gets its own map of RAM", ja: "どのプログラムも自分専用のRAMの地図を持つ" },
    icon: "🪞",
    Body: VirtualLesson,
    quiz: {
      question: {
        en: "Two programs both write to address 0x4000 at the same time. What happens?",
        ja: "2つのプログラムが同時に、どちらもアドレス 0x4000 に書き込みます。どうなるでしょう？",
      },
      choices: [
        { en: "The second program overwrites the first one's data", ja: "2つ目のプログラムが、1つ目のデータを上書きする" },
        { en: "The computer crashes", ja: "コンピュータが止まる" },
        { en: "Each program's page table maps 0x4000 to a different physical frame", ja: "それぞれのページテーブルが、0x4000 を別々の物理フレームに対応させる" },
        { en: "The programs take turns using the address", ja: "2つのプログラムが順番にそのアドレスを使う" },
      ],
      answer: 2,
      explanation: {
        en: "0x4000 is a virtual address. The operating system gives each program its own page table, and the CPU uses it to turn the virtual address into a physical one. The two writes go to different places in RAM.",
        ja: "0x4000 は仮想アドレスです。OSはプログラムごとに専用のページテーブルを用意し、CPUはそれを使って仮想アドレスを物理アドレスに変換します。2つの書き込みは、RAMの別々の場所に入ります。",
      },
    },
  },
  {
    id: "layout",
    title: { en: "A program's memory map", ja: "プログラムのメモリマップ" },
    tagline: { en: "Code, globals, heap, and stack", ja: "コード、グローバル変数、ヒープ、スタック" },
    icon: "🗂️",
    Body: LayoutLesson,
    quiz: {
      question: {
        en: "In C, where does the global variable int count = 5; live while the program runs?",
        ja: "C言語で、グローバル変数 int count = 5; は、プログラムの実行中どこに置かれるでしょう？",
      },
      choices: [
        { en: "The stack", ja: "スタック" },
        { en: "The heap", ja: "ヒープ" },
        { en: "The data segment", ja: "データセグメント" },
        { en: "The text segment", ja: "テキストセグメント" },
      ],
      answer: 2,
      explanation: {
        en: "Globals with a starting value go in the data segment, which the loader fills from the program file. Globals that start at zero go in the BSS segment. The text segment holds the machine code.",
        ja: "初期値のあるグローバル変数はデータセグメントに入ります。データセグメントの中身は、ローダがプログラムのファイルから読み込みます。0から始まるグローバル変数はBSSセグメントに入ります。テキストセグメントには機械語のコードが入ります。",
      },
    },
  },
  {
    id: "stack",
    title: { en: "The stack", ja: "スタック" },
    tagline: { en: "Function calls stack up and pop off", ja: "関数を呼ぶと積み上がり、戻ると取り除かれる" },
    icon: "🥞",
    Body: StackLesson,
    quiz: {
      question: {
        en: "What happens to a function's local variables when the function returns?",
        ja: "関数が戻ると、その関数のローカル変数はどうなるでしょう？",
      },
      choices: [
        { en: "They move to the heap", ja: "ヒープに移される" },
        { en: "They are copied into the caller's frame", ja: "呼んだ側のフレームに写される" },
        { en: "They are popped with the stack frame, and the next call reuses that space", ja: "スタックフレームといっしょに取り除かれ、次に呼ばれた関数がその場所を使い回す" },
        { en: "They stay reserved for that function until the program ends", ja: "プログラムが終わるまで、その関数のために確保されたまま残る" },
      ],
      answer: 2,
      explanation: {
        en: "Returning moves the stack pointer back to where it was before the call. The old bytes are still in RAM for a while, but the space no longer belongs to the function. The next function call writes its own frame over them.",
        ja: "関数が戻ると、スタックポインタは呼び出す前の位置に戻ります。古いバイトはしばらくRAMに残りますが、その場所はもうその関数のものではありません。次に呼ばれた関数が、その上に自分のフレームを書き込みます。",
      },
    },
  },
  {
    id: "heap",
    title: { en: "The heap", ja: "ヒープ" },
    tagline: { en: "Memory you ask for and give back", ja: "自分で借りて、自分で返すメモリ" },
    icon: "🧺",
    Body: HeapLesson,
    quiz: {
      question: { en: "What is a memory leak?", ja: "メモリリークとは何でしょう？" },
      choices: [
        { en: "Charge leaking out of a DRAM capacitor", ja: "DRAMのコンデンサから電荷が漏れること" },
        { en: "Heap memory the program can no longer reach, so it can never be freed", ja: "プログラムがもうたどれなくなり、二度と解放できないヒープのメモリ" },
        { en: "Another program reading your memory", ja: "ほかのプログラムが自分のメモリを読むこと" },
        { en: "A stack that grows into the heap", ja: "スタックが伸びてヒープにぶつかること" },
      ],
      answer: 1,
      explanation: {
        en: "Each malloc reserves a block until free gives it back. If the program loses every pointer to a block without freeing it, the block stays reserved and nothing can reuse it. A program that leaks in a loop grows until it runs out of memory.",
        ja: "mallocで確保したブロックは、freeで返すまで予約されたままです。プログラムが、解放しないままブロックへのポインタをすべて失うと、そのブロックは予約されたまま誰も使えなくなります。ループの中でリークするプログラムは、メモリが足りなくなるまで大きくなり続けます。",
      },
    },
  },
];
