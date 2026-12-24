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
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "The contacts on a RAM stick are copper, coated with nickel and then a thin layer of gold. Why not bare copper? Why not solid gold? And what is the nickel for?",
          ja: "RAMスティックの端子は、銅の上にニッケルを、さらにその上に薄い金を重ねたものです。銅のままにしないのはなぜですか？金だけで作らないのはなぜですか？また、ニッケルは何のためにあるのでしょう？",
        },
        short: {
          en: "Because bare copper oxidizes in air and the oxide blocks current, while solid gold would cost far more and conduct worse than copper. The nickel keeps copper atoms out of the thin gold layer.",
          ja: "銅のままだと空気中で酸化して、その酸化物が電流をさえぎり、金だけで作ると銅より電気を通しにくいうえに、ずっと高くつくからです。そしてニッケルは、銅の原子が薄い金の層に入りこむのを防いでいます。",
        },
        answer: {
          en: "Bare copper reacts with the oxygen in air and grows a thin oxide layer, and that oxide blocks current. A contact's surface must not change, because the contact has to keep conducting for years. Gold does not react with air, so a gold surface stays clean.\n\nCopper conducts electricity better than gold and costs far less, so copper carries the current and the gold only protects the surface. The nickel sits between them because copper atoms would otherwise move into the thin gold layer and spoil it.",
          ja: "銅をそのままにすると、空気中の酸素と反応して表面に薄い酸化物の層ができ、それが電流をさえぎります。端子は何年も電気を通し続けなければならず、表面が変わっては困ります。その点、金は空気と反応しないので、表面がきれいなまま保たれます。\n\nただ、電気は金より銅のほうがよく通り、値段もずっと安く済みます。そこで電流は銅に流し、金は表面を守るためだけに使います。ニッケルを間にはさむのは、そうしないと銅の原子が薄い金の層の中へ移り、金をだめにしてしまうからです。",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "After a PC is moved to another desk, it sometimes fails to start. Taking the RAM stick out and pushing it back in fixes it. What was most likely wrong, and why does this suggest the DRAM chips are fine?",
          ja: "PCを別の机に移してから、ときどき起動しなくなりました。RAMスティックを抜いて差し直すと、また起動するようになります。原因として何がいちばん考えられますか？また、このことからDRAMチップは壊れていないと考えられるのはなぜですか？",
        },
        short: {
          en: "The gold contacts most likely had a bad connection to the slot. Pushing the stick back in fixed it without touching the chips, so the DRAM chips were probably never the problem.",
          ja: "いちばん考えられるのは、金の端子とスロットの接触不良です。チップには手を触れず、差し直しただけで直ったので、DRAMチップはおそらく初めから問題なかったのです。",
        },
        answer: {
          en: "Moving the PC can shake the stick a little out of its slot, and dust or a film on the contacts can block current. If even one contact loses touch, the computer cannot talk to the stick properly, so it fails to start.\n\nThe board, the copper, and the gold only carry power and signals, while the bits live in the DRAM chips. Pushing the stick back in changed only the contacts, not the chips. If it keeps happening, the next step is to try another slot and run a memory test.",
          ja: "PCを動かすとスティックがスロットから少し浮くことがあり、端子についたほこりや汚れが電流をさえぎることもあります。端子が1本でもスロットに触れなくなると、コンピュータはスティックとうまくやりとりできず、起動に失敗します。\n\n基板や銅や金は電力と信号を運ぶだけで、ビットそのものはDRAMチップの中にあります。差し直して変わったのは端子の接触だけで、チップはそのままです。それでも何度も起きるなら、次は別のスロットに差してみて、メモリのテストを実行します。",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "A 16 GB stick holds about 137 billion bits. Why not 128 billion, which is 16 billion bytes times 8?",
          ja: "16 GBのRAMスティックには、およそ1370億ビットが入ります。160億バイトを8倍した1280億ビットにならないのはなぜですか？",
        },
        short: {
          en: "Because a memory GB is 2^30 = 1,073,741,824 bytes, about 7% more than a billion.",
          ja: "メモリの1 GBは10億バイトではなく、それより約7%多い 2^30 = 1,073,741,824 バイトだからです。",
        },
        answer: {
          en: "Memory chips are built from grids whose sides are powers of two, so memory sizes are counted in units of 2^30 = 1,073,741,824 bytes. That unit is strictly called a GiB, but memory makers label it GB.\n\nSo 16 GB is 16 × 1,073,741,824 = about 17.2 billion bytes, and multiplying by 8 gives 137,438,953,472 bits, about 137 billion. The gap between the two units grows with every step from KB to MB to GB, so at GB size it is already about 7%.",
          ja: "メモリチップは、一辺のマスの数が2のべき乗になった格子でできているので、メモリの大きさは 2^30 = 1,073,741,824 バイトを単位に数えます。この単位は正しくはGiBと書きますが、メモリのメーカーはGBと表示しています。\n\nつまり16 GBは 16 × 1,073,741,824 = 約172億バイトで、これに8をかけると 137,438,953,472 ビット、およそ1370億ビットです。2つの単位の差はKB、MB、GBと進むたびに広がり、GBの段階ではもう約7%になります。",
        },
      },
    ],
  },
  {
    id: "cell",
    title: { en: "One bit, one capacitor", ja: "1ビットに1つのコンデンサ" },
    tagline: { en: "How a DRAM cell writes and reads a bit", ja: "DRAMのセルがビットを書き込み、読み出すしくみ" },
    icon: "🔋",
    Body: CellLesson,
    interview: [
      {
        tracks: ["hardware", "software"],
        question: {
          en: "Reading a DRAM cell destroys the bit it holds. Why, and how does the chip make sure the data survives the read?",
          ja: "DRAMのセルを読み出すと、そのセルが記憶しているビットが壊れてしまいます。なぜでしょう？また、読み出したあともデータが残るように、チップはどうしているのでしょう？",
        },
        short: {
          en: "Because the read shares the tiny capacitor's charge with the long bit line, which leaves the cell near half voltage. To keep the data, the sense amplifier turns the small change into a full 0 or 1 and writes it back into the cell.",
          ja: "読み出しでは小さなコンデンサの電荷を長いビット線と分け合い、セルがほぼ半分の電圧になってしまうからです。そこでセンスアンプがその小さな変化をはっきりした0か1に変え、セルに書き戻します。",
        },
        answer: {
          en: "The capacitor is tiny and the bit line is a long wire, so when the transistor connects them, the charge spreads over both. As a result, the bit line's voltage moves only a little, and the capacitor ends up near half voltage, which is neither a clear 0 nor a clear 1.\n\nThe sense amplifier turns the small change on the bit line into a full 0 or 1 and holds it. Then, while the word line is still on, it drives that full value back into the capacitor. So every read ends with a write, and that write-back is part of why a DRAM read takes time.",
          ja: "コンデンサはとても小さく、ビット線は長い配線なので、トランジスタが2つをつなぐと、電荷は両方に広がります。そのため、ビット線の電圧は少ししか動かず、コンデンサはほぼ半分の電圧になって、はっきりした0でも1でもなくなります。\n\nセンスアンプは、ビット線の小さな変化をはっきりした0か1に変えて保持します。そしてワード線がONのうちに、その値をコンデンサに書き戻します。つまり読み出しは毎回、書き込みで終わります。この書き戻しも、DRAMの読み出しに時間がかかる理由の1つです。",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "Before a read, the chip sets the bit line to exactly half voltage. Why half, and not 0 V?",
          ja: "読み出しの前に、チップはビット線をちょうど半分の電圧にしておきます。0 Vではなく半分にするのはなぜですか？",
        },
        short: {
          en: "Because from half voltage a 1 pushes the bit line up and a 0 pulls it down, so the sense amplifier only has to tell which way it moved.",
          ja: "半分にしておくと、1はビット線を押し上げ、0は引き下げるので、センスアンプはどちらに動いたかを見分けるだけで済むからです。",
        },
        answer: {
          en: "A full cell pushes the bit line a little above half, and an empty cell pulls it a little below. So both bits get the same margin against noise.\n\nIf the bit line started at 0 V, an empty cell would change nothing, and a full cell would raise it only slightly. The sense amplifier would then have to tell \"nothing\" from \"a tiny bit\", which is much easier to get wrong.",
          ja: "電荷がたまったセルはビット線を半分より少し上に押し上げ、空のセルは少し下に引き下げます。そのため、どちらのビットもノイズに対して同じだけの余裕を持てます。\n\nビット線を0 Vから始めると、空のセルでは何も変わらず、電荷のあるセルでもほんの少し上がるだけです。するとセンスアンプは「変化なし」と「ほんの少しの変化」を見分けなければならず、ずっとまちがえやすくなります。",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "To fit more bits on a die, a designer wants to shrink each cell's capacitor. What goes wrong if the capacitor gets too small, and what could you do about it?",
          ja: "1つのダイにもっと多くのビットを入れるため、設計者はセルのコンデンサを小さくしたいと考えています。コンデンサを小さくしすぎると、どんな問題が起きますか？また、どんな対策が考えられるでしょう？",
        },
        short: {
          en: "The bit line's signal shrinks until the sense amplifier cannot tell it from noise, so reads fail, and leaks also reach the danger point sooner. The fixes are shorter bit lines, which cost area, or capacitors built as tall cylinders or deep trenches.",
          ja: "ビット線に出る信号が小さくなってセンスアンプがノイズと区別できなくなるので、読み出しが失敗し、漏れで危ない状態になるのも早まります。対策は、面積と引きかえにビット線を短くするか、コンデンサを高い円筒や深い溝の形に作ることです。",
        },
        answer: {
          en: "The signal on the bit line depends on how much charge the cell holds compared with the bit line. A smaller capacitor therefore moves the bit line even less, until the sense amplifier can no longer tell the change from noise. A smaller capacitor also holds less charge, so leaks reach the danger point sooner.\n\nOne fix is shorter bit lines with fewer cells on each, so the cell's charge counts for more. But that costs area, because every bit line needs its own sense amplifier. The other fix real chips use is to keep the capacitance while shrinking the footprint, by building each capacitor as a tall, narrow cylinder that stands up from the silicon or as a deep trench cut into it.",
          ja: "ビット線に出る信号の大きさは、セルの電荷がビット線に比べてどれだけ多いかで決まります。そのため、コンデンサが小さいほどビット線の動きは小さくなり、やがてセンスアンプがノイズと区別できなくなります。また、小さいコンデンサはためられる電荷も少ないので、漏れによって危ない状態になるのも早くなります。\n\n対策の1つは、ビット線を短くして1本につながるセルを減らし、セルの電荷の影響を相対的に大きくすることです。ただし、ビット線ごとにセンスアンプが要るので、そのぶん面積が増えます。本物のチップが使うもう1つの方法は、コンデンサを、シリコンの上に高く立つ細い円筒や、シリコンに深く掘った溝の形に作ることです。こうすれば、シリコン上で占める面積を減らしても容量を保てます。",
        },
      },
    ],
  },
  {
    id: "refresh",
    title: { en: "Leaks and refresh", ja: "漏れとリフレッシュ" },
    tagline: { en: "Why DRAM loses its bits, and how SRAM differs", ja: "DRAMのビットが消えてしまうわけと、SRAMとの違い" },
    icon: "💧",
    Body: RefreshLesson,
    interview: [
      {
        tracks: ["hardware", "software"],
        question: {
          en: "SRAM needs no refresh and is faster than DRAM. Why don't computers use SRAM for all of their memory?",
          ja: "SRAMはリフレッシュが要らず、DRAMより速いメモリです。それなのに、コンピュータがメモリを全部SRAMにしないのはなぜでしょう？",
        },
        short: {
          en: "Because SRAM costs far more per bit, as each SRAM cell takes many times the silicon of a DRAM cell. That is why computers use a little SRAM as cache and a lot of DRAM as main memory.",
          ja: "SRAMのセルはDRAMのセルの何倍ものシリコンを使い、1ビットあたりの値段がずっと高くなるからです。そのため、コンピュータはSRAMを少しだけキャッシュに使い、メインメモリにはたくさんのDRAMを使います。",
        },
        answer: {
          en: "An SRAM cell is six transistors, two NOT gates in a loop plus two that connect it to the bit lines. A DRAM cell is only one transistor and one capacitor. Six transistors take many times more silicon, so the same chip area holds far fewer SRAM bits.\n\nComputers therefore keep a few megabytes of SRAM next to the cores as cache, like the 32 MB of L3 cache on the Ryzen 5 7600, and use gigabytes of DRAM as main memory. Most accesses hit the small fast cache, so the machine gets close to SRAM speed at close to DRAM cost.",
          ja: "SRAMのセルはトランジスタ6個でできています。ループになった2つのNOTゲートと、それをビット線につなぐ2個です。一方、DRAMのセルはトランジスタ1個とコンデンサ1個だけです。トランジスタ6個はずっと多くのシリコンを使うので、同じ面積に入るSRAMのビットははるかに少なくなります。\n\nそこでコンピュータは、数メガバイトのSRAMをキャッシュとしてコアのそばに置き、何ギガバイトものDRAMをメインメモリにします。たとえばRyzen 5 7600には32 MBのL3キャッシュがあります。ほとんどのアクセスは小さく速いキャッシュに当たるので、SRAMに近い速さを、DRAMに近い値段で手に入れられます。",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "DDR4 must refresh every row at least once every 64 ms, and above 85 °C every 32 ms. A server's fans fail and its memory runs hot. What happens to memory performance, and why is the rule set by the weakest cells?",
          ja: "DDR4は、すべての行を少なくとも64ミリ秒に1回、85 °Cを超えると32ミリ秒に1回リフレッシュしなければなりません。サーバーのファンが壊れ、メモリが熱くなりました。メモリの性能はどうなりますか？また、この決まりがいちばん弱いセルに合わせてあるのはなぜですか？",
        },
        short: {
          en: "Memory slows a little on average and some reads take much longer, because refresh runs twice as often and each refresh blocks its bank. The rule follows the weakest cells because the controller cannot tell which cells are weak, and one cell that leaks below half before its refresh becomes a permanent error.",
          ja: "リフレッシュの回数が2倍になり、その間はバンクが使えないので、平均の速さが少し落ち、ずっと時間のかかる読み出しも出てきます。いちばん弱いセルに合わせるのは、コントローラにはどのセルが弱いかわからず、リフレッシュの前に半分を下回るセルが1つでもあると誤りが固定されてしまうからです。",
        },
        answer: {
          en: "Above 85 °C the controller must refresh twice as often. While a bank refreshes, the CPU cannot read or write it, so twice the refresh means more moments when a request has to wait.\n\nMost cells would keep their bit far longer than 64 ms, but if even one weak cell drops below half before its row is refreshed, refresh writes the wrong bit back at full charge and the error becomes permanent. Heat makes charge leak faster, which is why the interval shrinks above 85 °C.",
          ja: "85 °Cを超えると、コントローラは2倍の頻度でリフレッシュしなければなりません。バンクがリフレッシュしている間、CPUはそのバンクを読むことも書くこともできないので、リフレッシュが2倍になれば、要求が待たされることも増えます。\n\nほとんどのセルは64ミリ秒よりずっと長くビットを保てます。しかし、弱いセルが1つでも、その行がリフレッシュされる前に半分を下回ると、リフレッシュはまちがったビットを満タンの電荷で書き戻してしまい、誤りが固定されます。熱くなると電荷が速く漏れるので、85 °Cを超えたら間隔を短くしなければならないのです。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A laptop with full-disk encryption is stolen while it is asleep, not shut down. Why could the attacker still get the encryption key, and what would you change to stop that?",
          ja: "ディスク全体を暗号化したノートPCが、電源を切った状態ではなくスリープ中に盗まれました。攻撃者がそれでも暗号化の鍵を手に入れられるかもしれないのはなぜですか？また、それを防ぐには何を変えればよいでしょう？",
        },
        short: {
          en: "Because a sleeping laptop holds the key in DRAM, and DRAM keeps much of its data for seconds to minutes after the power is cut. The fix is to make sure the key is not in RAM when an attacker gets the machine.",
          ja: "スリープ中は鍵がDRAMの中にあり、DRAMは電源が切れても数秒から数分はデータの多くを保つからです。そのため、対策はマシンが攻撃者の手に渡ったときに、鍵がRAMに残っていないようにすることです。",
        },
        answer: {
          en: "While the laptop sleeps, the key sits in DRAM so the disk can be read the moment it wakes. DRAM does not lose its bits the instant power stops, and a Princeton team showed in 2008 that it keeps much of its data for seconds to minutes, longer when chilled. So an attacker can cut the power, restart the machine into their own program or move the chips to another computer, and read the key out of memory. This is called a cold boot attack.\n\nTo stop it, shut down or hibernate instead of sleeping, so the key is gone, and ask for the password at power-on before the key is loaded again.",
          ja: "スリープ中は、復帰したらすぐディスクを読めるように、鍵がDRAMの中に置かれています。ところが、DRAMは電源が切れた瞬間にビットを失うわけではありません。2008年にはプリンストン大学のチームが、データの多くが数秒から数分残り、冷やすともっと長く残ることを示しました。そのため攻撃者は、電源を切ってから自分のプログラムでコンピュータを起動し直すか、チップを別のコンピュータに移すかして、メモリから鍵を読み出せます。これをコールドブート攻撃と呼びます。\n\n防ぐには、スリープではなくシャットダウンか休止状態にして鍵を消し、電源を入れたときにパスワードを求めてから鍵を読み込むようにします。",
        },
      },
    ],
  },
  {
    id: "addressing",
    title: { en: "Rows, columns, and the bus", ja: "行、列、そしてバス" },
    tagline: { en: "How a chip uses an address to pick one cell among billions", ja: "チップがアドレスを使って、何十億ものセルから1つを選ぶしくみ" },
    icon: "🗺️",
    Body: AddressingLesson,
    interview: [
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Two programs each read 1 GB from RAM, and both miss the cache on every read. One reads the addresses in order, the other at random. Why is the in-order program still faster, even though neither one gets help from the cache?",
          ja: "2つのプログラムが、それぞれRAMから1 GBを読みます。どちらも読むたびにキャッシュミスになりますが、片方はアドレスの順に読み、もう片方はでたらめな順に読みます。キャッシュの助けはどちらにもないのに、順に読むほうがそれでも速いのはなぜでしょう？",
        },
        short: {
          en: "Because in-order reads mostly hit a row that is already open in the DRAM chips' row buffer, and a row hit needs only a Read. Random reads, on the other hand, are row misses, and each takes about three times as long.",
          ja: "順に読むと、ほとんどの読み出しがDRAMチップの行バッファですでに開いている行に当たり、Readだけで済む行ヒットになるからです。一方、でたらめな順だと行ミスになり、およそ3倍の時間がかかります。",
        },
        answer: {
          en: "A row in this course's DDR4 chips is 8,192 bits, or 1 KB per chip, so across a stick of 8 chips one row holds 8 KB, which is 128 cache lines. When a program reads in order, the first miss opens the row with Activate, and the next lines in the same row are row hits that need only a Read.\n\nRandom reads almost always land in a different row, so each one is a row miss that needs Precharge, Activate, and Read. At about 14 ns per command, that is roughly three times as long as a hit. Real controllers and CPUs widen the gap further, because they can see an in-order pattern coming and start the next reads early.",
          ja: "このコースのDDR4チップでは、1行が8,192ビット、つまりチップ1つあたり1 KBです。8個のチップがのったスティック全体では1行が8 KBになり、これはキャッシュライン128本分です。順に読むと、最初のミスでActivateが行を開き、同じ行にある次のラインは行ヒットになるので、Readだけで済みます。\n\nでたらめな順に読むと、ほとんどの場合は別の行に当たります。そのためどれも行ミスになり、Precharge、Activate、Readが必要です。コマンド1つに約14 nsかかるとすると、ヒットのおよそ3倍の時間になります。本物のメモリコントローラやCPUは、順に読むパターンを見抜いて次の読み出しを先に始められるので、差はさらに広がります。",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "A DDR4-3200 stick can deliver 25.6 GB/s. Suppose a program reads one 64-byte line at a time, each from a different row of the same bank, and waits for each read to finish. Roughly what bandwidth does it get?",
          ja: "DDR4-3200のスティックは、毎秒25.6 GBのデータを送れます。あるプログラムが64バイトのラインを1本ずつ、毎回同じバンクの別の行から読み、読み終わるまで次を待つとします。このプログラムは、だいたい毎秒どれくらい読めるでしょう？",
        },
        short: {
          en: "It gets about 1.4 GB/s, roughly one eighteenth of the 25.6 GB/s peak.",
          ja: "毎秒約1.4 GBで、最大値である毎秒25.6 GBの18分の1ほどです。",
        },
        answer: {
          en: "Every read is a row miss, so it needs Precharge, Activate, and Read at about 14 ns each, or about 42 ns. The burst itself is short, with 8 transfers at 3,200 million per second taking 2.5 ns. So each 64-byte line costs about 44.5 ns, and 64 bytes ÷ 44.5 ns is about 1.4 GB/s.\n\nThe 25.6 GB/s peak assumes the bus never rests. Reaching it takes many reads in flight at once, mostly row hits, spread across the 16 banks so one bank can open a row while another sends data. This estimate also leaves out the trip through the CPU and the memory controller, which makes a real miss slower still.",
          ja: "どの読み出しも行ミスなので、Precharge、Activate、Readがそれぞれ約14 ns、合わせて約42 nsかかります。バースト自体は短く、毎秒32億回の速さで8回転送しても2.5 nsです。つまり64バイトのライン1本に約44.5 nsかかり、64バイト ÷ 44.5 ns でおよそ毎秒1.4 GBになります。\n\n毎秒25.6 GBという最大値は、バスが一度も休まない場合の値です。この値に近づけるには、たくさんの読み出しを同時に進め、その多くを行ヒットにし、16個のバンクに散らして、あるバンクが行を開いている間に別のバンクがデータを送る必要があります。また、この見積もりにはCPUとメモリコントローラを通る時間が入っていないので、実際のミスはもっと遅くなります。",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "After a read, a memory controller can leave the row open or close it right away. When is each choice better?",
          ja: "読み出しのあと、メモリコントローラは行を開いたままにすることも、すぐに閉じることもできます。それぞれ、どんなときに有利でしょう？",
        },
        short: {
          en: "Leave the row open when the next access to that bank will probably be in the same row, as with in-order reads. Close it right away when the next access will probably be in a different row.",
          ja: "そのバンクへの次のアクセスが同じ行に来そうなとき、たとえば順に読むときは、開いたままにするのが有利です。反対に、次のアクセスが別の行に来そうなときは、すぐ閉じるほうが有利です。",
        },
        answer: {
          en: "If the next access to that bank is in the open row, it is a row hit and needs only a Read. Programs that read in order get many of these, which is why controllers usually leave rows open and group waiting reads to the same row.\n\nScattered reads, or many cores sharing the memory, make a different row likely. In that case, a closed bank needs only Activate and Read, which skips the Precharge a row miss would need. The bank can do that Precharge while it is idle, so it stays out of the wait.",
          ja: "そのバンクへの次のアクセスが開いている行に来れば、行ヒットになり、Readだけで済みます。順に読むプログラムではこれが多く起きるので、コントローラはふつう行を開いたままにし、同じ行への読み出しをまとめて処理します。\n\nばらばらな場所を読むプログラムや、たくさんのコアが1つのメモリを使う場合は、次のアクセスが別の行に来やすくなります。このとき、閉じたバンクならActivateとReadだけで済み、行ミスで必要になるPrechargeを省けます。Prechargeはバンクの手が空いている間に済ませておけるので、待ち時間には入りません。",
        },
      },
    ],
  },
  {
    id: "bytes",
    title: { en: "Bytes and addresses", ja: "バイトとアドレス" },
    tagline: { en: "How numbers and text are stored as bytes", ja: "数や文字がバイトとして記憶されるしくみ" },
    icon: "🔢",
    Body: BytesLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "A program on an x86 laptop writes an int to a file by copying its 4 bytes. A program on a big-endian machine reads the file and gets 16,777,216 instead of 1. What went wrong, and how should the file format be designed?",
          ja: "x86のノートPCで動くプログラムが、intの4バイトをそのままファイルに書き込みました。そのファイルをビッグエンディアンのマシンで動くプログラムが読むと、1ではなく16,777,216になりました。何がまちがっていたのでしょう？また、ファイルの形式はどう決めるべきですか？",
        },
        short: {
          en: "The two machines store the bytes of an int in opposite orders. So the file format should fix one byte order, and every program should convert to it when writing and from it when reading.",
          ja: "2つのマシンでは、intのバイトを並べる順番が逆なのです。そのため、ファイルの形式でバイトの順番を1つに決め、どのプログラムも書くときにはその順番に変換し、読むときにはその順番から戻すようにすべきです。",
        },
        answer: {
          en: "x86 is little-endian, so 1 is stored as 01 00 00 00, lowest byte first. But the big-endian reader takes the first byte as the highest one and gets 0x01000000, which is 16,777,216.\n\nMany formats choose big-endian, the order internet protocols use. In C, functions such as htonl and ntohl do the swap, and they do nothing on a machine that already uses that order. Copying raw bytes from memory only works when both sides happen to agree.",
          ja: "x86はリトルエンディアンなので、1は下の位のバイトから 01 00 00 00 と書かれます。ところが、ビッグエンディアンのマシンは最初のバイトをいちばん上の位とみなすので、0x01000000、つまり16,777,216と読みます。\n\n形式としては、インターネットのプロトコルと同じビッグエンディアンを選ぶものが多くあります。C言語では htonl や ntohl のような関数が入れ替えをしてくれ、もともとその順番のマシンでは何もしません。メモリのバイトをそのまま写す方法は、たまたま両方の順番が同じときしか使えません。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A C program reads a name from the network into a char array and calls strlen on it. Sometimes strlen returns a huge number or the program crashes. And for the name 日本, it returns 6. Explain both.",
          ja: "C言語のプログラムが、ネットワークから名前を読んでcharの配列に入れ、strlenを呼びます。ときどきstrlenがとても大きな数を返したり、プログラムが落ちたりします。また、名前が「日本」のときは6を返します。両方の理由を説明してください。",
        },
        short: {
          en: "Without a null terminator at the end of the data, strlen keeps reading past the end of the array. The 6, though, is correct, because strlen counts bytes, not characters.",
          ja: "データの最後にヌル終端の0がないと、strlenは配列の終わりを越えて読み続けてしまいます。一方、6が返るのはstrlenが文字ではなくバイトを数えるからで、こちらは正しい動作です。",
        },
        answer: {
          en: "strlen knows nothing about the array's size. It only walks forward byte by byte until it finds a 0, the null terminator. But data from the network does not have to end with one. If it is missing, strlen keeps reading past the end of the array into whatever bytes come next, so it returns a big number, or crashes when it walks into memory the program may not touch. The fix is to always add the 0 yourself and use the length the network gave you.\n\nIn UTF-8, most Japanese characters take 3 bytes, so 日本 is 6 bytes. Code that needs the number of characters has to decode the UTF-8.",
          ja: "strlenは配列の大きさを知らず、0、つまりヌル終端が見つかるまで、1バイトずつ先へ進むだけです。ところが、ネットワークから来たデータの最後に0があるとはかぎりません。0がなければ、strlenは配列の終わりを越えて、その先にあるバイトを読み続けます。その結果、大きな数を返すか、プログラムが触れてはいけないメモリに入って落ちます。対策は、受け取った長さを使い、0を必ず自分で付けることです。\n\nUTF-8では、ほとんどの日本語の文字が3バイトなので、「日本」は6バイトです。文字の数が必要なら、UTF-8をデコードして数えなければなりません。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "A linked list node holds one int and a pointer to the next node. On a 64-bit machine, how big is a node, and what does that mean for a list of a million ints compared with a plain array?",
          ja: "連結リストのノードが、int 1つと次のノードへのポインタを持っています。64ビットのマシンでは、ノード1つは何バイトになるでしょう？また、100万個のintを持つリストは、ふつうの配列と比べてどうなりますか？",
        },
        short: {
          en: "A node takes at least 12 bytes and usually 16. A list of a million ints then takes about 16 MB against 4 MB for an array, and walking it causes far more cache misses.",
          ja: "ノード1つは少なくとも12バイト、ふつうは16バイトです。そのため、100万個のintのリストは、配列なら4 MBで済むところが約16 MBになり、たどるときのキャッシュミスもずっと多くなります。",
        },
        answer: {
          en: "The int is 4 bytes and the pointer is 8, because a 64-bit machine stores every address in 64 bits. On top of that, the compiler normally adds 4 bytes of padding so the pointer starts at an address that is a multiple of 8.\n\nThat means only a quarter of each node is data. A 64-byte cache line holds 16 ints from an array but only 4 nodes, and the nodes may be scattered across RAM, so walking the list causes far more cache misses and row misses.",
          ja: "64ビットのマシンはどのアドレスも64ビットで持つので、intの4バイトに対してポインタは8バイトです。さらにコンパイラは、ポインタが8の倍数のアドレスから始まるように、ふつう4バイトのすき間を入れます。\n\nつまり、ノードのうちデータは4分の1だけです。64バイトのキャッシュラインには、配列ならintが16個入りますが、ノードは4つしか入りません。しかもノードはRAMのあちこちに散らばっていることがあるので、リストをたどるとキャッシュミスも行ミスもずっと多くなります。",
        },
      },
    ],
  },
  {
    id: "virtual",
    title: { en: "Virtual memory", ja: "仮想メモリ" },
    tagline: { en: "Every program gets its own map of RAM", ja: "どのプログラムも自分専用のRAMの地図を持つ" },
    icon: "🪞",
    Body: VirtualLesson,
    interview: [
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Every memory access needs its virtual address translated, and the page tables live in RAM. With a 4-level table, why isn't every access five times slower? When does translation become a real cost?",
          ja: "メモリにアクセスするたびに仮想アドレスを変換する必要があり、しかもページテーブルはRAMの中にあります。テーブルが4段あるのに、すべてのアクセスが5倍遅くならないのはなぜですか？また、変換が本当に重くなるのはどんなときでしょう？",
        },
        short: {
          en: "Because the CPU keeps recent translations in the TLB, and nearly every access finds its translation there. Translation becomes a real cost when a program touches more pages than the TLB can hold.",
          ja: "CPUが最近使った変換をTLBに覚えておき、ほとんどのアクセスはそこで変換が見つかるからです。変換が本当に重くなるのは、プログラムがTLBに入りきらないほど多くのページを触るときです。",
        },
        answer: {
          en: "The TLB is a small cache of page-to-frame entries. One entry covers a whole 4 KB page, which is 64 cache lines, and programs tend to reuse the same pages. So nearly every access finds its translation in the TLB and pays nothing extra. Only a TLB miss walks the tree, with up to 4 extra memory reads.\n\nFor example, random lookups in a table of many gigabytes touch more pages than the TLB can hold, so many accesses pay for a walk. A common fix is huge pages, such as the 2 MB pages x86 supports, so one TLB entry covers 512 times as much memory.",
          ja: "TLBは、ページとフレームの対応を入れておく小さなキャッシュです。1つの項目が4 KBのページ全体、つまりキャッシュライン64本分を受け持ちます。しかも、プログラムは同じページを何度も使うことがよくあります。そのため、ほとんどのアクセスはTLBで変換が見つかり、余分な時間はかかりません。ページテーブルの木をたどって最大4回の余分な読み出しをするのは、TLBミスのときだけです。\n\nたとえば、何ギガバイトもある表をばらばらに引くと、TLBに入りきらないほど多くのページを触るので、多くのアクセスで木をたどることになります。よくある対策はヒュージページです。x86なら2 MBのページを使え、1つの項目が512倍の範囲を受け持てます。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A server becomes very slow when its memory fills up. CPU use is low, but the disk is busy all the time. What is going on, and what would you do?",
          ja: "あるサーバーは、メモリがいっぱいになると非常に遅くなります。CPUの使用率は低いのに、ディスクはずっと忙しく動いています。何が起きていて、どう対処しますか？",
        },
        short: {
          en: "The OS has run out of RAM and is moving pages out to disk and back, so the server mostly waits on page faults. The real fix is to make the working set, the memory the server actually uses, fit in RAM.",
          ja: "RAMが足りなくなったOSが、ページをディスクに追い出しては読み戻しているので、サーバーはページフォールトを待ってばかりいます。根本的な対策は、サーバーが実際に使うメモリをRAMに収めることです。",
        },
        answer: {
          en: "Each time the server touches a page that was moved out, a page fault stops it while the OS reads the page back, often pushing some other page out to make room. The disk is far slower than RAM, so the CPU spends most of its time waiting, which is why CPU use is low and the disk is busy.\n\nFirst find out why memory grows, such as a leak or a cache with no size limit. Then use less memory, run fewer processes on the machine, or add RAM.",
          ja: "サーバーが追い出されたページに触れるたびにページフォールトが起き、OSがページを読み戻す間、サーバーは止まります。空きを作るために、OSが別のページを追い出すこともよくあります。ディスクはRAMよりはるかに遅いので、CPUはほとんどの時間を待って過ごします。CPUの使用率が低いのにディスクが忙しいのは、そのためです。\n\nまず、リークや大きさに上限のないキャッシュなど、メモリが増える理由を調べます。そのうえで使うメモリを減らすか、マシンで動かすプロセスを減らすか、RAMを増やします。",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "Why does the OS map memory in fixed 4 KB pages, instead of mapping each byte separately or giving each program one big block of RAM?",
          ja: "OSがメモリを4 KBという決まった大きさのページ単位で対応させるのはなぜですか？1バイトずつ対応させたり、プログラムごとに大きなかたまりを1つ渡したりしないのはなぜでしょう？",
        },
        short: {
          en: "Because 4 KB pages sit between two extremes that both fail. A per-byte map would be larger than the memory it maps, and one block per program would leave RAM full of gaps too small to use.",
          ja: "4 KBのページは、どちらもうまくいかない両極端の間をとったものだからです。1バイトずつ対応させる表はメモリより大きくなり、プログラムごとに1つのかたまりを渡すと、RAMが小さすぎて使えないすき間だらけになります。",
        },
        answer: {
          en: "Mapping every byte would need a table entry per byte, and each entry is bigger than the byte it maps, so the table would be larger than the memory. With 4 KB pages, by contrast, one entry covers 4,096 bytes. The low 12 bits of the address, the offset, pass through unchanged, and only the page number needs a lookup.\n\nOne big block per program is the other extreme. Each program would need a single free run of RAM as big as its largest possible size, and RAM would soon be cut into gaps too small to use. The OS also could not load parts of a program only when they are used, or move one unused part out to disk. Pages let any frame hold any page, so free RAM is always usable.",
          ja: "1バイトずつ対応させると、1バイトごとに表の項目が必要になります。しかも項目のほうが対応させるバイトより大きいので、表がメモリより大きくなってしまいます。一方、4 KBのページなら、1つの項目で4,096バイトを受け持てます。アドレスの下の12ビット、つまりオフセットはそのまま使い、調べるのはページ番号だけで済みます。\n\nプログラムごとに大きなかたまりを渡すのは、もう一方の極端です。どのプログラムも、いちばん大きくなったときのサイズ分だけ、とぎれずに空いたRAMが必要になるので、RAMはすぐに、小さすぎて使えないすき間だらけになります。また、使うときになってからプログラムの一部を読み込むことも、使っていない一部だけをディスクに追い出すこともできません。ページなら、どのフレームにもどのページでも入れられるので、空いているRAMはいつでも使えます。",
        },
      },
    ],
  },
  {
    id: "layout",
    title: { en: "A program's memory map", ja: "プログラムのメモリマップ" },
    tagline: { en: "Code, globals, heap, and stack", ja: "コード、グローバル変数、ヒープ、スタック" },
    icon: "🗂️",
    Body: LayoutLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "In C, char *s = \"Ada\"; s[0] = 'B'; crashes on Linux, but char s[] = \"Ada\"; s[0] = 'B'; works. Explain the difference in terms of where the bytes live.",
          ja: "C言語で char *s = \"Ada\"; s[0] = 'B'; と書くとLinuxでは落ちますが、char s[] = \"Ada\"; s[0] = 'B'; なら動きます。バイトがどこに置かれるかに注目して、違いを説明してください。",
        },
        short: {
          en: "The pointer version writes into the string literal, which lives in read-only memory, so the OS stops the program. The array version instead writes into the program's own array on the stack or in the data segment, which is writable.",
          ja: "ポインタのほうは、読み出し専用のメモリにある文字列リテラルに書き込もうとするので、OSがプログラムを止めます。一方、配列のほうが書き込む先は、スタックかデータセグメントにあるプログラム自身の配列で、そこは書き込める場所です。",
        },
        answer: {
          en: "In the first line, s is only a pointer. It points at the string literal \"Ada\", which lives in read-only memory next to the code. Writing through the pointer tries to change read-only memory, so the OS stops the program with a segmentation fault. A crash is allowed, because the C standard calls changing a string literal undefined behavior.\n\nIn the second line, s is an array of 4 bytes that belongs to the program, and \"Ada\" only gives its starting value. Inside a function the array is a local variable on the stack, and as a global it goes in the data segment. Both are writable, so the change works.",
          ja: "1つ目の書き方では、sはただのポインタで、文字列リテラルの \"Ada\" を指しています。この文字列は、コードのそばにある読み出し専用のメモリに置かれています。そのため、ポインタを通して書き込むと読み出し専用のメモリを変えようとすることになり、OSがセグメンテーション違反でプログラムを止めます。なお、C言語の規格は文字列リテラルを書き換えることを未定義の動作としているので、落ちてもかまわないのです。\n\n一方、2つ目では、sはプログラム自身の4バイトの配列で、\"Ada\" はその初期値を決めているだけです。関数の中なら配列はスタック上のローカル変数に、グローバルならデータセグメントに置かれます。どちらも書き込める場所なので、変更はうまくいきます。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "Adding the global int big[1000000]; barely changes the size of the program file. Changing it to int big[1000000] = {1}; makes the file about 4 MB bigger. Why?",
          ja: "グローバル変数 int big[1000000]; を追加しても、プログラムのファイルの大きさはほとんど変わりません。ところが、int big[1000000] = {1}; に変えると、ファイルが約4 MB大きくなります。なぜでしょう？",
        },
        short: {
          en: "Because {1} moves the array from BSS, which the file records only as a size, to the data segment, which the file stores byte by byte.",
          ja: "{1} を付けると、配列が、ファイルに大きさしか書かれないBSSから、すべてのバイトがファイルに書かれるデータセグメントへ移るからです。",
        },
        answer: {
          en: "The first array starts all zero, so it goes in BSS. The file only records how big BSS is, and the loader sets up that much zeroed memory when the program starts. The array still takes 1,000,000 × 4 bytes = 4 MB of memory once it is used, but it takes no space in the file.\n\nThe second array has a starting value that is not all zero, so it moves to the data segment. Because the loader copies the data segment from the file, the file must hold every byte of the starting value, including the 999,999 zeros, which adds about 4 MB.",
          ja: "最初の配列は全部0から始まるので、BSSに入ります。ファイルに書かれるのはBSSの大きさだけで、ローダがプログラムの開始時に、その大きさだけ0で埋めたメモリを用意します。使い始めれば、配列は 1,000,000 × 4 バイト = 4 MB のメモリを使いますが、ファイルの中では場所をとりません。\n\n一方、2つ目の配列には全部が0ではない初期値があるので、データセグメントに移ります。ローダはデータセグメントをファイルから写します。そのため、ファイルは999,999個の0も含めて初期値のすべてのバイトを持たなければならず、約4 MB大きくなります。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Why make the text segment read-only? What does the OS gain, beyond catching bugs?",
          ja: "テキストセグメントを読み出し専用にするのはなぜですか？バグを見つけやすくなること以外に、OSにはどんな得がありますか？",
        },
        short: {
          en: "Because read-only code can be shared by every process that runs it, and dropped from RAM without being written to disk first.",
          ja: "書き換えられないコードなら、同じプログラムを動かすすべてのプロセスで共有でき、ディスクに書き出さずにRAMから捨てられるからです。",
        },
        answer: {
          en: "If ten processes run the same program, their page tables can all map its text pages to the same frames, so the code takes RAM only once. Sharing is safe because no process can change the shared code.\n\nRead-only pages also never differ from the program file, so when RAM runs short, the OS can simply drop a text page and read it from the file again on the next page fault, with no need to write it to disk first. And a bug or an attacker cannot overwrite the machine code by writing through a bad pointer, because the write causes a fault.",
          ja: "10個のプロセスが同じプログラムを動かすとき、どのページテーブルもテキストのページを同じフレームに対応させられるので、コードがRAMを使うのは1回分だけで済みます。共有しても問題がないのは、どのプロセスもそのコードを書き換えられないからです。\n\nまた、読み出し専用のページは、プログラムのファイルの中身といつも同じです。そのため、RAMが足りなくなったら、OSはテキストのページをそのまま捨て、次のページフォールトでファイルから読み直せます。先にディスクへ書き出す必要はありません。さらに、バグや攻撃者がおかしなポインタを通して機械語を上書きしようとしても、書き込みがフォールトになるので上書きできません。",
        },
      },
    ],
  },
  {
    id: "stack",
    title: { en: "The stack", ja: "スタック" },
    tagline: { en: "Function calls stack up and pop off", ja: "関数を呼ぶと積み上がり、戻ると取り除かれる" },
    icon: "🥞",
    Body: StackLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "A C function returns the address of one of its local variables. The caller prints the value through it and it looks correct. Then, after the caller makes one more call, it is wrong. Explain.",
          ja: "C言語のある関数が、自分のローカル変数のアドレスを返します。呼んだ側がそのアドレスを通して値を表示すると、正しく見えます。ところが、呼んだ側がもう1回関数を呼んだあとは、値がおかしくなります。なぜこうなるのか説明してください。",
        },
        short: {
          en: "The pointer points into a stack frame that was already popped. The old bytes stay until the next call reuses that space and overwrites them.",
          ja: "ポインタが指しているのは、もうポップされたスタックフレームの中です。古いバイトは、次の呼び出しがその場所を使って上書きするまで残っています。",
        },
        answer: {
          en: "The local variable lived in the function's stack frame, and returning popped that frame. Popping only moves the stack pointer back up and does not erase anything, so right after the return the old bytes are still there and the value looks fine.\n\nBut the next call pushes its own frame into the same space and writes its return address and locals over those bytes. The pointer still points there, so it now reads someone else's data. The bug is the pointer, not the second call. Compilers warn about this, and the fix is to return the value itself, let the caller pass in the space, or use the heap.",
          ja: "そのローカル変数は関数のスタックフレームにあり、関数が戻ったときにフレームはポップされました。ポップはスタックポインタを上に戻すだけで、何も消しません。そのため、戻った直後は古いバイトが残っていて、値は正しく見えます。\n\nところが、次の呼び出しが同じ場所に自分のフレームをプッシュし、戻りアドレスやローカル変数でそのバイトを上書きします。ポインタは同じ場所を指したままなので、今度は別の関数のデータを読んでしまいます。悪いのはポインタで、2回目の呼び出しではありません。コンパイラはこれを警告してくれます。直すには、値そのものを返すか、呼んだ側に場所を渡してもらうか、ヒープを使います。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A recursive function that walks a tree works in tests but crashes with a stack overflow on a real input, where the tree is one long chain. Estimate how deep it can go on Linux, and how would you fix it?",
          ja: "木をたどる再帰関数が、テストではうまく動くのに、本番の入力ではスタックオーバーフローを起こして落ちました。本番の木は、1本の長い鎖のような形をしていました。Linuxではどのくらいの深さまで行けるか見積もってください。また、どう直しますか？",
        },
        short: {
          en: "With Linux's usual 8 MB stack and 80-byte frames, it can go about 100,000 calls deep. The robust fix is to remove the recursion and keep your own list of nodes still to visit on the heap.",
          ja: "Linuxでふつうに使われる8 MBのスタックに80バイトのフレームを積むなら、およそ10万回の呼び出しまで行けます。確実な直し方は、再帰をやめて、これから訪れるノードのリストを自分でヒープに持つことです。",
        },
        answer: {
          en: "The main thread's stack on Linux is usually limited to 8 MB. If each frame takes 80 bytes, 8 MB ÷ 80 bytes is about 100,000 calls. A balanced tree of a million nodes is only about 20 levels deep, which is why the tests passed. But a chain of a million nodes needs a million frames.\n\nThe heap can grow far larger than the stack, while raising the stack limit or shrinking each frame only moves the limit.",
          ja: "Linuxのメインスレッドのスタックは、ふつう8 MBまでです。フレーム1つが80バイトなら、8 MB ÷ 80バイトで、およそ10万回の呼び出しまで行けます。100万個のノードがある釣り合った木なら深さは20段ほどしかないので、テストでは問題が出なかったのです。しかし、100万個のノードが1本の鎖になっていると、フレームも100万個必要になります。\n\nヒープはスタックよりずっと大きくできます。一方、スタックの上限を上げたり、フレームを小さくしたりしても、限界の位置が変わるだけです。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Why does every thread in a process get its own stack? What would break if two threads shared one?",
          ja: "1つのプロセスの中で、スレッドがそれぞれ自分のスタックを持つのはなぜですか？もし2つのスレッドが1つのスタックを共有したら、何がおかしくなるでしょう？",
        },
        short: {
          en: "Because a stack only works if frames are popped in the reverse order they were pushed, and two threads calling and returning on their own schedules break that order. With one shared stack, a return by one thread could pop a frame the other thread still uses.",
          ja: "スタックはフレームを積んだのと逆の順番で取り除くときだけ正しく動き、2つのスレッドがそれぞれの都合で関数を呼んだり戻ったりすると、この順番が崩れるからです。1つのスタックを共有すると、片方のスレッドが戻ったときに、もう片方がまだ使っているフレームまでポップしてしまうことがあります。",
        },
        answer: {
          en: "Say thread A pushes a frame, then thread B pushes one below it. If A returns first, moving the stack pointer up would also pop B's frame while B is still using it.\n\nSo each thread gets its own stack and its own stack pointer. On a context switch, the OS saves one thread's registers, SP included, and loads the next thread's, so each one sees only its own stack. The threads still share the heap and globals, which is where they must coordinate.",
          ja: "たとえば、スレッドAがフレームを積み、次にスレッドBがその下に積んだとします。Aが先に戻ってスタックポインタを上に戻すと、Bがまだ使っているフレームまでポップしてしまいます。\n\nそこで、スレッドごとに自分のスタックとスタックポインタを持たせます。コンテキストスイッチのとき、OSは今のスレッドのレジスタをSPも含めて保存し、次のスレッドのレジスタを読み込むので、どのスレッドにも自分のスタックしか見えません。ただし、ヒープとグローバル変数は共有したままで、スレッドどうしが気をつけて扱う必要があるのはそちらです。",
        },
      },
    ],
  },
  {
    id: "heap",
    title: { en: "The heap", ja: "ヒープ" },
    tagline: { en: "Memory you ask for and give back", ja: "自分で借りて、自分で返すメモリ" },
    icon: "🧺",
    Body: HeapLesson,
    interview: [
      {
        tracks: ["software", "hardware"],
        question: {
          en: "When should data go on the heap instead of the stack? Why is a stack allocation so much cheaper than malloc?",
          ja: "データをスタックではなくヒープに置くべきなのは、どんなときですか？また、スタックで場所をとるほうが、mallocよりずっと軽い処理なのはなぜでしょう？",
        },
        short: {
          en: "Use the heap when the data must outlive the function that creates it, or when it is too big or its size is unknown until the program runs. A stack allocation is cheaper because it only moves the stack pointer, while malloc has to find and track a free block.",
          ja: "データを作った関数が戻ったあとも残す必要があるとき、またはデータが大きすぎたり大きさが実行するまでわからなかったりするときは、ヒープを使います。スタックで場所をとるのはスタックポインタを動かすだけですが、mallocは空きを探して管理しなければならず、ずっと重い処理になります。",
        },
        answer: {
          en: "The stack is only a few megabytes, and a frame disappears when its function returns.\n\nA stack allocation is one subtraction from the stack pointer, and freeing it is the return. The space was also just used by the previous call, so it is probably already in the cache. malloc, by contrast, has to search for a hole big enough, perhaps split it, and write bookkeeping next to the block, and free has to merge holes again. It may even ask the OS for more pages.",
          ja: "スタックは数メガバイトしかなく、関数が戻るとフレームは消えます。\n\nスタックで場所をとるのは、スタックポインタから引き算を1回するだけで、返すときは関数が戻るだけです。しかも、その場所は直前の呼び出しが使ったばかりなので、おそらくもうキャッシュに入っています。一方、mallocは十分な大きさの空きを探し、必要なら分割し、ブロックのそばに管理用の情報を書かなければなりません。freeのときも、分かれた空きどうしを再びつなげる必要があります。mallocがOSにページを追加で頼むことさえあります。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A C server's memory use grows slowly over several days, and restarting it fixes it for a while. How would you tell a leak from fragmentation, and how would you find the cause?",
          ja: "C言語で書いたサーバーのメモリ使用量が、何日もかけて少しずつ増えていきます。再起動すると、しばらくは元に戻ります。メモリリークなのか断片化なのかをどう見分けますか？また、原因をどう見つけますか？",
        },
        short: {
          en: "If the bytes allocated and not yet freed keep growing, it is a leak, but if only the memory the process holds from the OS grows, it is fragmentation. To find a leak, run the server under a tool that tracks every block, such as Valgrind's Memcheck or a heap profiler.",
          ja: "確保してまだ解放していないバイト数が増えればリーク、プロセスがOSから受け取っているメモリの量だけが増えれば断片化です。リークを探すには、ValgrindのMemcheckやヒーププロファイラのように、すべてのブロックを追跡するツールを使ってサーバーを動かします。",
        },
        answer: {
          en: "With a leak, the allocated bytes themselves keep growing, roughly in step with the number of requests served, because something mallocs on every pass and never frees. With fragmentation, by contrast, live data stays flat but the process holds more and more pages, because the free space is split into holes too small for new requests.\n\nFor a leak, Valgrind's Memcheck or a heap profiler lists blocks that no pointer reaches anymore and the line that allocated them. Fragmentation calls for different fixes, such as allocating objects of the same size together or using a different allocator.",
          ja: "リークなら、どこかで毎回mallocしてfreeしていないので、確保したバイト数そのものが、処理したリクエストの数にほぼ比例して増え続けます。一方、断片化なら、空きが新しい要求には小さすぎるすき間に分かれてしまうので、使っているデータの量は変わらないのに、プロセスが持つページだけが増えていきます。\n\nリークの場合は、ValgrindのMemcheckやヒーププロファイラが、どのポインタからもたどれなくなったブロックと、それを確保した行を教えてくれます。断片化の場合は直し方が違い、同じ大きさのオブジェクトをまとめて確保したり、別のメモリアロケータを使ったりします。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A Java service has a garbage collector, yet it runs out of memory after a day. How can a garbage-collected program still leak?",
          ja: "あるJavaのサービスにはガベージコレクタがあるのに、1日たつとメモリが足りなくなります。ガベージコレクションのあるプログラムで、どうしてリークが起きるのでしょう？",
        },
        short: {
          en: "Because a garbage collector frees only what nothing can reach, an object that stays reachable is never freed, even if the program will never use it again.",
          ja: "ガベージコレクタはどこからもたどれないものしか解放しないので、プログラムが二度と使わないオブジェクトでも、たどれるかぎり解放されません。",
        },
        answer: {
          en: "The collector cannot know which reachable blocks the program will never use again. Mark and sweep, for example, starts from the program's variables, marks everything it can reach through pointers, and frees the rest.\n\nThe usual culprit is a collection that only grows, such as a map used as a cache with no size limit, or a list of listeners that are added and never removed. Each entry keeps its objects reachable forever, so the collector never frees them. The fix is to remove entries when they are no longer needed, or to cap the size of the cache.",
          ja: "たどれるブロックのうち、どれをプログラムが二度と使わないかは、ガベージコレクタにはわかりません。たとえばマーク・アンド・スイープは、プログラムの変数から出発してポインタでたどれるものすべてに印を付け、残りを解放します。\n\nよくある原因は、増える一方の入れ物です。大きさに上限のないキャッシュとして使うマップや、追加するだけで外さないリスナーのリストなどがそうです。どの項目も自分のオブジェクトをずっとたどれる状態にしておくので、ガベージコレクタはそれを解放しません。直すには、要らなくなった項目を取り除くか、キャッシュの大きさに上限を設けます。",
        },
      },
    ],
  },
];
