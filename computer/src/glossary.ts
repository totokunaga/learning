import type { Bi } from "./i18n";

/** Definitions for terms a lesson uses before any lesson has explained them. Show one with `<Term def={GLOSSARY.x}>`. */
export const GLOSSARY = {
  voltage: {
    en: "Electrical pressure. It tells how hard electricity is pushed along a wire, and it is measured in volts (V).",
    ja: "電気の圧力のことです。配線の中で電気がどれだけ強く押されているかを表し、単位はボルト（V）です。",
  },
  electronVolt: {
    en: "Short for electronvolt, a tiny unit of energy. One eV is the energy an electron gains when a voltage of 1 volt speeds it up.",
    ja: "電子ボルトの略で、とても小さなエネルギーの単位です。1 eVは、電子1個を1ボルトの電圧で加速したときに、電子が得るエネルギーです。",
  },
  transistor: {
    en: "A tiny switch made of silicon, with no moving parts. A voltage turns it on or off, and a CPU holds billions of them.",
    ja: "シリコンでできた、動く部品のない小さなスイッチです。電圧でONとOFFが切り替わり、CPUには何十億個も入っています。",
  },
  transistorGate: {
    en: "The control part of a transistor. The voltage on the gate decides whether current can flow through the transistor.",
    ja: "トランジスタを切り替えるための部分です。ゲートにかかる電圧で、トランジスタに電流が流れるかどうかが決まります。",
  },
  lowK: {
    en: "An insulator that lets a wire disturb its neighbors less than silicon dioxide does, so signals switch faster. The k is the number that measures this effect.",
    ja: "二酸化ケイ素よりも、配線が隣の配線に与える影響が小さい絶縁体です。kはその影響の大きさを表す数で、小さいほど信号が速く切り替わります。",
  },
  nanometer: {
    en: "A billionth of a meter, written nm. A human hair is about 80,000 nanometers wide.",
    ja: "10億分の1メートルで、nmと書きます。髪の毛の太さは約80,000ナノメートルです。",
  },
  fieldEffect: {
    en: "Control by an electric field, the push or pull that a voltage creates around it. The gate's field pulls electrons toward it without any current flowing through the gate.",
    ja: "電界のはたらきで操ることです。電界とは、電圧がまわりに生む、電子を引っぱったり押したりする力のことです。ゲートの電界は、ゲートに電流を流さずに電子を引き寄せます。",
  },
  bit: {
    en: "A single 0 or 1. It is the smallest piece of information a computer can store or send.",
    ja: "0か1のどちらか1つの値です。コンピュータが記憶したり送ったりできる、いちばん小さな情報の単位です。",
  },
  analog: {
    en: "A signal that can take any level in a range, so its exact value carries the message. Old telephone lines sent voices this way.",
    ja: "ある範囲のどんな値でもとれる信号で、値そのものが意味を表します。昔の電話線は、声をこの方式で送っていました。",
  },
  overflow: {
    en: "A result too big to fit in the bits that hold it. The last carry has nowhere to go, so the stored number comes out wrong.",
    ja: "計算の結果が大きすぎて、用意したビットに収まらないことです。最後の繰り上がりの行き場がないので、残る数はまちがった値になります。",
  },
  core: {
    en: "The part of a CPU that runs a program, one instruction after another. Most chips today hold several cores, so they can run several programs at the same instant.",
    ja: "CPUの中で、プログラムの命令を1つずつ順に実行する部分です。いまのチップの多くはコアをいくつも持っていて、同じ瞬間に複数のプログラムを動かせます。",
  },
  selector: {
    en: "A circuit that picks one of several inputs and passes it through to its output. A control wire decides which input wins.",
    ja: "いくつかある入力から1つを選んで、そのまま出力へ通す回路です。どの入力を選ぶかは、制御用の線で決まります。",
  },
  controlUnit: {
    en: "The part of the CPU that reads each instruction and tells every other part what to do on each tick.",
    ja: "命令を読み取って、ほかのすべての部品にティックごとに何をするかを指示する、CPUの中の部分です。",
  },
  ssd: {
    en: "Short for solid-state drive. It stores files on flash memory chips and keeps them while the power is off.",
    ja: "ソリッドステートドライブの略です。フラッシュメモリのチップにファイルを保存し、電源を切っても中身は消えません。",
  },
  address: {
    en: "The number of one box in memory. The CPU sends it to say which box it wants to read or write.",
    ja: "メモリの箱1つ1つにつけられた番号です。CPUはこの番号で、どの箱を読み書きするかを指定します。",
  },
  ifStatement: {
    en: 'A part of a program that runs some steps only when a condition is true, such as "if the score is 0, end the game."',
    ja: "条件が成り立つときだけ、決まった処理を実行するプログラムの書き方です。たとえば「点数が0なら、ゲームを終える」のように書きます。",
  },
  motherboard: {
    en: "The main circuit board of a computer. The CPU, the RAM sticks, and the drives all connect to it, and copper wires in the board link them.",
    ja: "コンピュータの中心になる大きな基板です。CPUやRAMスティック、ドライブはすべてここにつながり、基板の中の銅の配線がそれらを結んでいます。",
  },
  dram: {
    en: "Short for dynamic RAM, the kind of RAM a computer uses for its main memory. It stores each bit as a tiny electric charge, as the next two lessons show.",
    ja: "ダイナミックRAMの略で、コンピュータがメインメモリに使う種類のRAMです。次の2つのレッスンで見るように、1ビットを小さな電荷として記憶します。",
  },
  memoryController: {
    en: "The circuit that sends commands to the RAM chips and carries data between RAM and the CPU.",
    ja: "RAMのチップにコマンドを送り、RAMとCPUの間でデータを運ぶ回路です。",
  },
  ddr: {
    en: "A standard for RAM that every maker follows, so a stick from any maker works in a matching slot. DDR4 is its fourth version, and DDR5 is its fifth.",
    ja: "どのメーカーも従っているRAMの規格で、そのおかげでどのメーカーのスティックも、対応するスロットで使えます。DDR4は4代目、DDR5は5代目です。",
  },
  encryptionKey: {
    en: "A secret number that turns the data on a disk into unreadable bytes and back again. While the computer is on, the key is kept in RAM.",
    ja: "ディスクのデータを読めないバイトに変えたり、元に戻したりするための秘密の数です。コンピュータが動いている間、鍵はRAMに置かれています。",
  },
  bank: {
    en: "One of the separate grids of cells inside a DRAM chip. Each bank opens and reads its own rows, as the next lesson shows.",
    ja: "DRAMのチップの中にある、いくつかの独立したセルの格子の1つです。次のレッスンで見るように、バンクはそれぞれ自分の行を開いて読み出します。",
  },
  array: {
    en: "A list of values of the same kind, such as 1,000 numbers, stored one after another at neighboring addresses.",
    ja: "1,000個の数のように、同じ種類の値を、となり合ったアドレスに順番に並べたものです。",
  },
  cacheLine: {
    en: "The block of bytes that the CPU's caches copy from RAM in one piece. Even when the CPU needs one byte, the cache copies the whole line that holds it.",
    ja: "CPUのキャッシュが、RAMからひとまとめに写すバイトのかたまりです。CPUが1バイトしか必要としないときも、キャッシュはそのバイトを含むライン全体を写します。",
  },
  cLanguage: {
    en: "A programming language from the early 1970s. Programmers still use it to write operating systems and other programs that control the hardware directly.",
    ja: "1970年代の初めに作られたプログラミング言語です。OSのように、ハードウェアを直接あつかうプログラムを書くのに、今も使われています。",
  },
  int: {
    en: "The C type for whole numbers, such as 5 or -12. A type is the kind of value something holds, such as a number or a letter.",
    ja: "5や-12のような整数を表す、C言語の型です。型とは、数や文字のような、値の種類のことです。",
  },
  x86: {
    en: "The family of CPUs in most desktop and laptop PCs, made by Intel and AMD. They all run the same set of instructions.",
    ja: "デスクトップPCやノートPCの多くに入っている、IntelやAMDのCPUの系統です。どれも同じ種類の命令を実行します。",
  },
  arm: {
    en: "A family of CPU designs used in almost every phone and in Apple's recent Macs. ARM CPUs run a different set of instructions from x86 CPUs.",
    ja: "ほとんどのスマートフォンや、最近のAppleのMacに使われているCPUの系統です。x86とは別の種類の命令を実行します。",
  },
  packetHeader: {
    en: "A packet is one small piece of a message sent across a network. Its header is the first few bytes, which hold numbers such as where the packet is going.",
    ja: "パケットとは、ネットワークで送るメッセージを小さく分けた1つ分です。ヘッダはその先頭の数バイトで、パケットの行き先などを表す数が入っています。",
  },
  char: {
    en: "The C type for one character, such as the letter A.",
    ja: "Aのような1つの文字を表す、C言語の型です。",
  },
  double: {
    en: "The C type for numbers with a fractional part, such as 3.14.",
    ja: "3.14のような、小数点以下のある数を表すC言語の型です。",
  },
  tree: {
    en: "A table built in levels, where each entry points to a smaller table on the next level down. Addresses that a program never uses need no tables, which saves memory.",
    ja: "段に分かれた表で、各段の項目が1つ下の段の小さな表を指します。プログラムが使わないアドレスの分は表がいらないので、メモリを節約できます。",
  },
  machineCode: {
    en: "A program's instructions stored as binary numbers that the CPU runs directly. The program in the CPU part's fetch, decode, execute lesson was machine code.",
    ja: "CPUがそのまま実行できる、2進数で表した命令です。「CPUのしくみ」の「フェッチ、デコード、実行」のレッスンで動かしたプログラムも機械語です。",
  },
  function: {
    en: "A named piece of a program that does one job. Other code calls it to run it, and when it finishes, it returns to the code that called it.",
    ja: "プログラムの中で、1つの仕事をする名前のついた部分です。ほかのコードから呼び出して動かし、終わると呼び出したところへ戻ります。",
  },
  stringLiteral: {
    en: 'Text written directly in the code between double quotes, such as "Ada".',
    ja: 'コードの中に、"Ada" のようにダブルクォートで囲んで直接書いた文字列です。',
  },
  globalVariable: {
    en: "A variable is a named place in memory that holds a value, such as count. A global variable is written outside every function, so the whole program can use it.",
    ja: "変数とは、count のように名前をつけて値を入れておく、メモリの中の場所です。グローバル変数は関数の外に書くので、プログラムのどこからでも使えます。",
  },
  malloc: {
    en: "A C function that reserves a block of memory of the size you ask for and returns its address. The heap lesson shows how it works.",
    ja: "頼んだ大きさのメモリのブロックを確保して、そのアドレスを返すC言語の関数です。しくみはヒープのレッスンで見ます。",
  },
  localVariable: {
    en: "A variable that belongs to one call of a function. It is made when the call starts and is gone when the function returns.",
    ja: "関数の1回の呼び出しの中だけで使う変数です。呼び出しが始まるときに作られ、関数が戻るとなくなります。",
  },
  process: {
    en: "A running program. Each program that took turns on a core in the CPU part's multitasking lesson was a process.",
    ja: "実行中のプログラムのことです。「CPUのしくみ」の「マルチタスクとマルチコア」のレッスンで、1つのコアを順番に使っていたプログラムの1つ1つがプロセスです。",
  },
  parameter: {
    en: "A value passed to a function when it is called. When main calls sum(3, 4), the parameters a and b start as 3 and 4.",
    ja: "関数を呼ぶときに渡す値です。main が sum(3, 4) を呼ぶと、引数の a と b は3と4から始まります。",
  },
  compiler: {
    en: "The program that turns C code into machine code, the binary instructions a CPU runs.",
    ja: "C言語で書いたプログラムを、CPUが実行できる機械語に変えるプログラムです。",
  },
  allocator: {
    en: "The code behind malloc and free. It keeps track of which bytes of the heap are in use and which are free.",
    ja: "malloc と free の中で動いているプログラムです。ヒープのどのバイトが使用中で、どこが空いているかを管理します。",
  },
  spindle: {
    en: "The shaft at the center of the drive. The platters are fixed to it, and a motor turns it.",
    ja: "ドライブの中心にある軸です。プラッタはこの軸に固定されていて、モーターが軸を回します。",
  },
  track: {
    en: "One of the circles that the bits on a platter run in. The next lesson shows how the head moves from track to track.",
    ja: "プラッタの上でビットが並んでいる円の1つです。ヘッドがトラックからトラックへ動くしくみは、次のレッスンで見ます。",
  },
  voiceCoil: {
    en: "The motor that swings the arm. It is a coil of wire between strong magnets, and the direction of the current through the coil sets which way the arm moves.",
    ja: "アームを動かすモーターです。強い磁石の間に導線のコイルがあり、コイルに流す電流の向きで、アームが動く向きが決まります。",
  },
  rpm: {
    en: "Short for revolutions per minute, the number of full turns in one minute. A platter at 7200 RPM turns 120 times every second.",
    ja: "1分間に何回転するかを表す単位で、毎分回転数ともいいます。7200 RPMのプラッタは、1秒に120回まわります。",
  },
  tunnel: {
    en: "To pass straight through a thin insulator that would normally stop them. Quantum physics allows this, and a high voltage makes it happen far more often.",
    ja: "ふつうなら電子を通さない薄い絶縁体を、電子がすり抜けることです。量子力学で起こる現象で、高い電圧をかけると、ずっと起こりやすくなります。",
  },
  jedec: {
    en: "An industry group that writes standards for memory chips and drives, including DDR4 and DDR5. Chip makers follow them so that their parts work together.",
    ja: "メモリのチップやドライブの規格を決める業界団体です。DDR4やDDR5の規格もここが決めていて、メーカーはそれに従って部品を作ります。",
  },
  clientSsd: {
    en: "An SSD made for a desktop PC or a laptop, not for the large computers in a data center.",
    ja: "データセンターの大きなコンピュータ向けではなく、デスクトップPCやノートPC向けに作られたSSDです。",
  },
  flashPage: {
    en: "The bits that a flash chip reads or writes at one time, about 16 KB in today's chips. It is not the page of virtual memory from the RAM part.",
    ja: "フラッシュのチップが一度に読み書きするビットのまとまりで、いまのチップでは約16 KBです。「RAMのしくみ」で出てきた仮想メモリのページとは別のものです。",
  },
  microsecond: {
    en: "µs is short for microsecond, a millionth of a second. One µs is 1,000 ns.",
    ja: "µsはマイクロ秒の略で、100万分の1秒です。1 µsは1,000 nsです。",
  },
  cylinder: {
    en: "The tracks at the same distance from the center on every platter surface. The heads move together, so they are always over the same cylinder.",
    ja: "すべてのプラッタの面で、中心から同じ距離にあるトラックを集めたものです。ヘッドはそろって動くので、いつも同じシリンダの上にあります。",
  },
  partitionTable: {
    en: "A small table at the start of a drive that splits the drive into parts called partitions. It records the block where each part starts and ends.",
    ja: "ドライブの先頭にある小さな表で、ドライブをパーティションと呼ばれる区画に分けます。それぞれの区画が、どのブロックから始まりどこで終わるかを記録しています。",
  },
  unix: {
    en: "An operating system first built at Bell Labs in 1969. Linux and macOS follow its design.",
    ja: "1969年にベル研究所で作られはじめたOSです。LinuxやmacOSは、その設計を受け継いでいます。",
  },
  nanosecond: {
    en: "A billionth of a second, written ns. Light travels about 30 cm in one nanosecond.",
    ja: "10億分の1秒で、nsと書きます。光は1ナノ秒に約30 cm進みます。",
  },
  linux: {
    en: "A free operating system. It runs most web servers, and Android phones are built on it.",
    ja: "無料で使えるOSです。ほとんどのWebサーバーで動いていて、AndroidのスマートフォンもLinuxをもとに作られています。",
  },
  top: {
    en: "A program that lists the running programs and how much CPU and memory each one uses, updated every few seconds. macOS has the same kind of list in Activity Monitor.",
    ja: "動いているプログラムと、それぞれが使っているCPUとメモリの量を一覧にし、数秒ごとに更新するプログラムです。macOSでは、アクティビティモニタが同じような一覧を表示します。",
  },
} as const satisfies Record<string, Bi>;
