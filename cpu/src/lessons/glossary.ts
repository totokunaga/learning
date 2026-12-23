import type { Bi } from "../i18n";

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
    ja: "シリコンでできた、動く部品のない小さなスイッチです。電圧でONとOFFが切りかわり、CPUには何十億個も入っています。",
  },
  transistorGate: {
    en: "The control part of a transistor. The voltage on the gate decides whether current can flow through the transistor.",
    ja: "トランジスタを切り替えるための部分です。ゲートにかかる電圧で、トランジスタに電流が流れるかどうかが決まります。",
  },
  lowK: {
    en: "An insulator that lets a wire disturb its neighbors less than silicon dioxide does, so signals switch faster. The k is the number that measures this effect.",
    ja: "二酸化ケイ素よりも、配線が隣の配線に与える影響が小さい絶縁体です。kはその影響の大きさを表す数で、小さいほど信号が速く切りかわります。",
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
} as const satisfies Record<string, Bi>;
