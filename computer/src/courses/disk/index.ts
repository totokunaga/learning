import type { Lesson } from "../types";
import MaterialsLesson from "./Materials";
import MagneticLesson from "./Magnetic";
import MechanicsLesson from "./Mechanics";
import FlashCellLesson from "./FlashCell";
import PagesLesson from "./Pages";
import FtlLesson from "./Ftl";
import BlocksLesson from "./Blocks";
import FilesLesson from "./Files";
import SpeedLesson from "./Speed";

export const lessons: readonly Lesson[] = [
  {
    id: "materials",
    title: { en: "What a drive is made of", ja: "ドライブは何でできているのか" },
    tagline: { en: "Spinning platters in an HDD, silicon chips in an SSD", ja: "HDDには回るプラッタ、SSDにはシリコンのチップ" },
    icon: "🧱",
    Body: MaterialsLesson,
    interview: [
      {
        tracks: ["hardware", "software"],
        question: {
          en: "You need storage for the laptops your team carries around and for an archive that keeps several petabytes of backups. Would you pick HDDs or SSDs for each, and why?",
          ja: "2つの用途にストレージを選びます。チームが持ち歩くノートパソコンと、数ペタバイトのバックアップをためておく保管庫です。それぞれにHDDとSSDのどちらを選びますか？理由も答えてください。",
        },
        short: {
          en: "SSDs for the laptops, because they survive bumps and save battery. HDDs for the archive, because they still cost the least per terabyte.",
          ja: "ノートパソコンには、衝撃に強く電池の持ちもよいSSDを選びます。保管庫には、1テラバイトあたりの値段がまだいちばん安いHDDを選びます。",
        },
        answer: {
          en: "A laptop gets bumped and runs on a battery. An SSD has no moving parts, so a knock cannot crash a head, and it uses less power and answers faster.\n\nThe archive cares most about price per terabyte, and HDDs still win there. Backups are written once and read rarely, so the HDD's slower access hardly matters. Its drives also sit still in a rack, where bumps are not a concern.",
          ja: "ノートパソコンは持ち運ぶうちにぶつけることがあり、電池で動きます。SSDには動く部品がないので、衝撃でヘッドがこわれる心配がなく、消費電力も少なく、応答も速いのです。\n\n保管庫でいちばん大事なのは1テラバイトあたりの値段で、そこではまだHDDが有利です。バックアップは一度書いたらめったに読まないので、HDDの遅さはほとんど問題になりません。ラックに固定されて動かないので、衝撃も気にしなくてすみます。",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "Both drives keep data with the power off. Why does an HDD need an arm that moves, while an SSD can reach any bit without moving anything?",
          ja: "どちらのドライブも、電源を切ってもデータを持ち続けます。それなのにHDDには動くアームが必要で、SSDは何も動かさずにどのビットにでも届くのはなぜですか？",
        },
        short: {
          en: "Because no wire runs to any bit on an HDD, and its head can sense or set only the spot right under it. An SSD's controller reaches any cell through wires that are already there.",
          ja: "HDDのビットにはどれにも配線がつながっておらず、ヘッドは真下の点しか読み書きできないからです。SSDのコントローラは、はじめからつながっている配線を通して、どのセルにも届きます。",
        },
        answer: {
          en: "On an HDD the bits are spots in one continuous magnetic film. So the arm must carry the head to the bit, and the platter must turn the bit under the head.\n\nAn SSD builds every cell as a transistor on a chip, with wires already running to it. As with the word lines and bit lines in RAM, the controller picks a cell by putting voltages on the right wires. Nothing has to move, which also makes the SSD faster and harder to damage.",
          ja: "HDDのビットは、ひと続きの磁性の膜の上の点です。そのため、アームがヘッドをその点まで運び、プラッタがその点をヘッドの下まで回してこなければなりません。\n\nSSDでは、どのセルもチップの上のトランジスタで、はじめから配線がつながっています。RAMのワード線やビット線と同じように、コントローラは正しい配線に電圧をかけるだけでセルを選べます。何も動かさなくてよいので、SSDは速く、こわれにくくもなります。",
        },
      },
    ],
  },
  {
    id: "magnetic",
    title: { en: "Bits as tiny magnets", ja: "小さな磁石としてのビット" },
    tagline: { en: "How a head writes and reads a magnetic track", ja: "ヘッドが磁気のトラックに書き込み、読み出すしくみ" },
    icon: "🧲",
    Body: MagneticLesson,
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "Why does a hard disk store data in the changes of magnetic direction, instead of using up for 1 and down for 0? And what goes wrong if the data has a long run with no changes?",
          ja: "ハードディスクが、上向きを1、下向きを0とするのではなく、磁化の向きの変わり目にデータを記録するのはなぜですか？また、変わり目のない部分が長く続くと、何がまずいのでしょう？",
        },
        short: {
          en: "Because the read head's signal is clearest where the magnetic direction flips. In a long run with no flips, the drive counts empty slots by time alone and can miscount them.",
          ja: "読み出しヘッドの信号は、磁化の向きが反転するところでいちばんはっきり出るからです。反転のない部分が長く続くと、ドライブは空の枠を時間だけで数えるしかなく、数えまちがえることがあります。",
        },
        answer: {
          en: "A flip is the boundary between two regions that point opposite ways, where the field changes sharply. The read circuit turns each of those boundaries into a pulse. So the drive treats a slot with a pulse as a 1 and a slot without one as a 0.\n\nThe catch is that an empty slot looks like nothing at all. In a long run of 0s, a tiny timing error makes the drive count one too many or too few. Real drives use codes, such as run-length limited (RLL) codes, that never allow a long run without a flip. Each flip lets the drive correct its timing.",
          ja: "反転するところは、逆を向いた2つの領域のさかいめで、磁界が急に変わります。読み出し回路は、そのさかいめをひとつずつパルスに変えます。そこでドライブは、パルスがある枠を1、ない枠を0として読みます。\n\n困るのは、空の枠には何の手がかりもないことです。0が長く続くと、わずかなタイミングのずれで、ドライブは1枠多く、あるいは少なく数えてしまいます。そこで本物のドライブは、ランレングス制限（RLL）符号のように、反転のない部分が長く続かない符号を使います。反転があるたびに、ドライブはタイミングを合わせ直せます。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "A program crashes when the power goes out, and the user loses an hour of work, even though the computer has both RAM and a disk. Explain why, starting from how each one holds a bit.",
          ja: "停電でプログラムが止まり、ユーザーは1時間分の作業を失いました。コンピュータにはRAMもディスクもあるのに、なぜでしょう？それぞれがビットをどう持っているかから説明してください。",
        },
        short: {
          en: "Because the hour of work was only in RAM, and RAM loses its bits without power. A disk keeps bits with no power, but only the bits a program has already written to it.",
          ja: "1時間分の作業がRAMにしかなく、RAMは電源がなくなるとビットを失うからです。ディスクは電源なしでもビットを持ち続けますが、それはプログラムがすでに書いたビットだけです。",
        },
        answer: {
          en: "A DRAM cell holds a bit as charge in a capacitor, and the charge leaks away. The Inside RAM course showed that every row needs a refresh at least every 64 ms, so without power the bits fade almost at once.\n\nA disk holds a bit as the direction of a magnetized region, and that direction stays put with no power at all. Saving often, or autosaving, makes sure the work reaches the disk before the power fails.",
          ja: "DRAMのセルは、ビットをコンデンサの電荷として持っていて、その電荷は漏れていきます。「RAMのしくみ」で見たように、どの行も少なくとも64 msごとにリフレッシュが必要なので、電源がなくなるとビットはすぐに消えます。\n\nディスクは、ビットを磁化した領域の向きとして持っていて、その向きは電源がまったくなくても変わりません。こまめに保存するか自動保存を使えば、停電の前に作業がディスクに届きます。",
        },
      },
    ],
  },
  {
    id: "mechanics",
    title: { en: "Spin and seek", ja: "回転とシーク" },
    tagline: { en: "Why an HDD has to wait for the right spot to come around", ja: "目的の場所が回ってくるまで、HDDが待たなければならないわけ" },
    icon: "💿",
    Body: MechanicsLesson,
    interview: [
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Estimate how many random 4 KB reads per second one 7200 RPM desktop hard disk can do. Where does the time go?",
          ja: "7200 RPMのデスクトップ用ハードディスク1台は、ばらばらの場所にある4 KBを1秒に何回読めるでしょうか。見積もってください。時間はどこに使われていますか？",
        },
        short: {
          en: "About 75 reads per second. More than 99% of the time goes to moving the arm and waiting for the platter, not to reading.",
          ja: "1秒に約75回です。時間の99%以上は、アームを動かすこととプラッタを待つことに使われ、読むことにはほとんど使われていません。",
        },
        answer: {
          en: "Each read pays three costs. The average seek is about 9 ms. Then the head waits half a turn for the sector, and one turn at 7200 RPM takes 60 s ÷ 7200 = 8.3 ms, so that is about 4.2 ms. Reading 4 KB takes only about 0.02 ms.\n\nThat adds up to about 13.2 ms per read, and 1000 ms ÷ 13.2 ms is about 75. So a program that makes many scattered small reads is limited by the mechanics, and a faster CPU will not help it.",
          ja: "1回の読み出しには3つの時間がかかります。平均のシークが約 9 ms です。次に、セクタが来るまで平均半回転待ちます。7200 RPM では1回転が 60秒 ÷ 7200 = 8.3 ms なので、約 4.2 ms です。4 KB を読む時間そのものは、約 0.02 ms しかありません。\n\n合わせると1回あたり約 13.2 ms で、1000 ms ÷ 13.2 ms で約75回になります。ですから、小さな読み出しをあちこちにたくさん出すプログラムは機械の動きで速さが決まり、CPUを速くしても速くなりません。",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "Server drives were once sold at 15000 RPM, while most PC drives spin at 7200. How much faster is a random read on the 15000 RPM drive, and what limits the gain?",
          ja: "かつてサーバー用には15000 RPMのドライブが売られていました。ふつうのPC用は7200 RPMです。15000 RPMのドライブでは、ばらばらの読み出しがどれくらい速くなりますか？また、その効果を小さくしているのは何でしょう？",
        },
        short: {
          en: "Only a little, from about 13.2 ms to about 11 ms per random read, which saves about a sixth of the time. Spinning faster cuts only the rotational wait, while the seek is the bigger cost and stays the same.",
          ja: "ばらばらの読み出し1回が約 13.2 ms から約 11 ms になるだけで、短くなるのは6分の1ほどです。回転を速くしても短くなるのは回転待ちだけで、もっと大きいシークの時間は変わりません。",
        },
        answer: {
          en: "At 15000 RPM one turn takes 4 ms, so the average wait is half a turn, 2 ms, instead of 4.2 ms at 7200 RPM. The 11 ms figure assumes the seek stays at 9 ms, as on the 7200 RPM drive.\n\nA faster motor also uses more power. An SSD removes both waits at once, which is why SSDs replaced fast server drives.",
          ja: "15000 RPM では1回転が 4 ms なので、平均の待ちは半回転の 2 ms です。7200 RPM では 4.2 ms でした。この 11 ms は、シークが7200 RPMのときと同じ 9 ms のままとした場合の数字です。\n\n速いモーターは電力も多く使います。SSDはこの2つの待ちを両方なくすので、速いサーバー用ドライブはSSDに置きかわりました。",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "A laptop with a hard disk is dropped while it is running, and the disk loses data. The same model survives the same drop when it is switched off. Why the difference?",
          ja: "ハードディスクを積んだノートパソコンを、動いている最中に落とすと、ディスクのデータがこわれました。同じ機種でも、電源が切れているときに同じように落とすと無事でした。このちがいはなぜ生まれるのでしょう？",
        },
        short: {
          en: "Because a running drive's head flies just a few nanometers above the spinning platter, where a jolt can push it into the surface. A stopped drive parks its heads on a ramp past the edge of the platter.",
          ja: "動いているドライブでは、ヘッドが回るプラッタのわずか数ナノメートル上を飛んでいて、衝撃で表面にぶつかることがあるからです。止まったドライブは、ヘッドをプラッタの外にあるランプ（傾斜台）に退避させています。",
        },
        answer: {
          en: "The head rides on a cushion of air, as little as 3 nm above the platter in modern drives. The platter's edge moves at over 120 km/h. When a hard jolt pushes the head into the surface, that head crash scrapes off the magnetic film and the data stored there.\n\nParked heads are no longer over the film, so a drop cannot make them scrape it.",
          ja: "ヘッドは空気のクッションに乗っていて、いまのドライブではプラッタとのすき間が 3 nm ほどしかありません。プラッタの外周は時速120 km以上で動いています。強い衝撃でヘッドが表面にぶつかると、ヘッドクラッシュが起き、磁性の膜とそこにあったデータがけずり取られます。\n\n退避したヘッドはもう膜の上にないので、落としても膜をこすることがありません。",
        },
      },
    ],
  },
  {
    id: "flash-cell",
    title: { en: "Trapping electrons", ja: "電子を閉じこめる" },
    tagline: { en: "How a flash cell holds a bit with no power", ja: "フラッシュのセルが、電源なしでビットを持ち続けるしくみ" },
    icon: "⚡",
    Body: FlashCellLesson,
    interview: [
      {
        tracks: ["hardware", "software"],
        question: {
          en: "When would you choose an SSD built from QLC flash over one built from TLC, and when would you avoid it?",
          ja: "QLCのフラッシュを使ったSSDを、TLCのものより選ぶのはどんなときですか？逆に、避けるのはどんなときでしょう？",
        },
        short: {
          en: "Choose QLC for cheap, large storage of data that is mostly read, such as a library of games, photos, or videos. Avoid it for write-heavy work such as a busy database, because its writes are slower and its cells wear out sooner.",
          ja: "ゲームや写真、動画のライブラリのように、おもに読むだけのデータを安く大量にためるならQLCを選びます。忙しいデータベースのような書き込みの多い用途では、書き込みが遅く、セルが早くすり減るので避けます。",
        },
        answer: {
          en: "Each QLC cell holds 4 bits instead of 3, so the same chips store a third more.\n\nThe cost is that 16 levels must fit in the same voltage window that holds TLC's 8, so the levels sit closer together. The chip needs more, smaller pulses to hit them, so writes are slower. A little oxide damage is enough to blur them, so cells wear out after fewer program and erase cycles.",
          ja: "QLCのセルは1つに3ビットではなく4ビットを持つので、同じチップで3分の1多く記録できます。\n\nその代わり、TLCなら8つのレベルが入るのと同じ電圧の窓に、16のレベルを入れなければなりません。レベルどうしの間がせまくなるので、ねらったレベルに合わせるために、小さなパルスを何度もかけることになり、書き込みが遅くなります。酸化膜が少し傷んだだけでレベルがぼやけるので、書き込みと消去をくり返せる回数も少なくなります。",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "A flash cell keeps its bit for a year or more with no power, while DRAM forgets within milliseconds. Why don't computers use flash as main memory?",
          ja: "フラッシュのセルは電源なしで1年以上ビットを持ち続けますが、DRAMは数ミリ秒で忘れてしまいます。それなのに、コンピュータがフラッシュをメインメモリに使わないのはなぜですか？",
        },
        short: {
          en: "Because writing to flash is slow, one-way, and wears the cell out, while a program rewrites its variables millions of times a second.",
          ja: "フラッシュへの書き込みは遅く、一方通行で、セルをすり減らすのに、プログラムは変数を1秒に何百万回も書き換えるからです。",
        },
        answer: {
          en: "To program a cell, the chip has to push electrons through the oxide with 15 to 20 V, in pulses with a check after each one. Programming can only turn a 1 into a 0. Turning it back needs an erase, and every program and erase damages the oxide a little, so a cell survives only a limited number of them.\n\nDRAM cells take that rate of writing without wearing out, and they answer quickly. Flash would be far too slow, and it would wear out in a short time. Keeping its bits without power is the property a drive needs, not main memory.",
          ja: "セルに書き込むには、15〜20 Vで電子を酸化膜の向こうへ押しこまなければならず、パルスをかけては確かめることをくり返します。書き込みでできるのは1を0にすることだけです。0を1にもどすには消去が必要で、書き込みと消去のたびに酸化膜が少しずつ傷むので、くり返せる回数には限りがあります。\n\nDRAMのセルは、それだけの書き換えにすり減ることなく耐え、すばやく応えます。フラッシュでは遅すぎるうえ、すぐにすり減ってしまいます。電源なしでビットを持ち続ける性質は、メインメモリではなくドライブに必要なものです。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Firmware writes the byte 0x0F into an erased spot in flash. Later, without erasing, it writes 0xF0 to the same spot. What does the byte read back as, and why?",
          ja: "ファームウェアが、消去ずみのフラッシュの1か所にバイト 0x0F を書きました。そのあと、消去せずに同じ場所へ 0xF0 を書きます。読み出すと、このバイトはいくつになるでしょう？理由も答えてください。",
        },
        short: {
          en: "It reads 0x00. Programming can only turn 1s into 0s, so the second write cannot bring back the four 1s that the first write cleared.",
          ja: "0x00 になります。書き込みでは1を0にすることしかできないので、2回目の書き込みでは、1回目で0になった4ビットを1にもどせません。",
        },
        answer: {
          en: "An erased cell reads 1, so the spot starts as 0xFF. Programming works by adding electrons, which turns 1s into 0s. The first write leaves 0x0F. The second write can clear the low 4 bits, but it cannot set the high 4 bits back to 1, so the result is 0x0F AND 0xF0 = 0x00.\n\nThe bug is silent, since the write itself does not fail. Real NAND chips go further and allow a page to be programmed only once between erases, so firmware must always write new data to an erased page.",
          ja: "消去したセルは1と読めるので、最初は 0xFF です。書き込みでできるのは電子を入れることだけで、それは1を0にすることです。1回目の書き込みで 0x0F になります。2回目の書き込みは下位4ビットを0にできますが、上位4ビットを1にもどせないので、結果は 0x0F AND 0xF0 = 0x00 です。\n\n書き込みそのものは失敗しないので、このバグは気づかれにくいのです。本物のNANDチップはさらにきびしく、1つのページに書き込めるのは消去と消去の間に1回だけです。そのためファームウェアは、新しいデータをいつも消去ずみのページに書かなければなりません。",
        },
      },
    ],
  },
  {
    id: "pages",
    title: { en: "Pages and blocks", ja: "ページとブロック" },
    tagline: { en: "Flash writes in small pages but erases in big blocks", ja: "フラッシュは小さなページ単位で書き、大きなブロック単位で消す" },
    icon: "🧩",
    Body: PagesLesson,
    interview: [
      {
        tracks: ["hardware", "software"],
        question: {
          en: "Suppose an SSD changed a page in place. It would read the rest of the page's erase block, erase the block, and write every page back. Using the course's TLC timings and Micron's B17A block size, estimate how long one small edit would take, and compare it with writing to a free page.",
          ja: "SSDがページをその場で書き換えるとします。消去ブロックの残りのページを読み、ブロックを消去し、全ページを書きもどすやり方です。このコースのTLCの時間と、MicronのB17Aのブロックの大きさを使って、小さな変更1回にかかる時間を見積もり、空きページに書く場合とくらべてください。",
        },
        short: {
          en: "Roughly 2 to 3 seconds, against about 1 ms for writing to a free page. That makes in-place editing thousands of times slower.",
          ja: "1回あたりおよそ2〜3秒で、空きページに書く場合の約 1 ms の何千倍も遅くなります。",
        },
        answer: {
          en: "A B17A block has 2,304 pages. Reading the other 2,303 at 75 µs each takes about 0.17 s. The erase takes about 4.5 ms. Writing all 2,304 pages back at 0.9 to 1.35 ms each takes about 2.1 to 3.1 s. Writing the new version to a free page is a single program, about 1 ms.\n\nIt is also worse in two other ways. Every small edit would cost one erase cycle, so the block would wear out fast. And if the power failed after the erase, the other 2,303 pages would be lost. This estimate does one page at a time, but the gap stays huge either way.",
          ja: "B17Aのブロックには2,304ページあります。残りの2,303ページを1ページ 75 µs で読むと約0.17秒です。消去は約 4.5 ms です。2,304ページを1ページ 0.9〜1.35 ms で書きもどすと、約2.1〜3.1秒かかります。新しい内容を空きページに書くなら書き込み1回、約 1 ms ですみます。\n\nほかにも悪いことが2つあります。小さな変更のたびに消去を1回使うので、ブロックがすぐにすり減ります。また、消去のあとで電源が切れると、残りの2,303ページが失われます。この見積もりは1ページずつ処理するとした場合ですが、どう数えても差は大きいままです。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "An embedded device keeps a counter in raw NAND flash, with no controller in between. The first version erases a block and rewrites the counter's page every second. What goes wrong, and how would you redesign it?",
          ja: "ある組み込み機器が、コントローラを通さずに、NANDフラッシュに直接カウンタを保存しています。最初の版では、毎秒ブロックを消去してカウンタのページを書き直していました。何がまずいでしょう？どう作り直しますか？",
        },
        short: {
          en: "The block wears out within an hour, and every update waits for a slow erase. Instead, write each new value to the next free page, and erase a block only after it fills up.",
          ja: "1時間もたたずにブロックがすり減り、しかも更新のたびに時間のかかる消去を待ちます。作り直すなら、新しい値を次の空きページに書き、ブロックはいっぱいになってから消去します。",
        },
        answer: {
          en: "A TLC block survives about 1,000 to 3,000 program and erase cycles, a range the next lesson gives. At one erase per second, that is 17 to 50 minutes.\n\nIn the redesign, the newest written page holds the current value. When the block is full, move on to another block and erase the old one. With 2,304 pages per block, one erase now covers 2,304 updates, so the wear drops to 1/2,304. Rotating through several blocks spreads it further.",
          ja: "TLCのブロックがもつのは、書き込みと消去を1,000〜3,000回くり返すくらいです。この数字は次のレッスンで出てきます。毎秒1回消去すると、17〜50分でその回数に届きます。\n\n作り直した版では、いちばん新しく書いたページを今の値とします。ブロックがいっぱいになったら別のブロックに移り、古いブロックを消去します。1ブロックに2,304ページあれば、消去1回で2,304回の更新をまかなえるので、すり減り方は2,304分の1になります。いくつかのブロックを順番に使えば、さらに分散できます。",
        },
      },
    ],
  },
  {
    id: "ftl",
    title: { en: "The flash translation layer", ja: "フラッシュ変換層" },
    tagline: { en: "Mapping, garbage collection, and wear leveling", ja: "対応表、ガベージコレクション、ウェアレベリング" },
    icon: "🔀",
    Body: FtlLesson,
    interview: [
      {
        tracks: ["software", "hardware"],
        question: {
          en: "How much memory does the mapping table of a 4 TB SSD need? If you had to design the drive with no DRAM chip, what could you do?",
          ja: "4 TBのSSDの対応表には、どれだけのメモリが必要でしょう？DRAMのチップなしでドライブを設計するとしたら、どんな手がありますか？",
        },
        short: {
          en: "About 4 GB. Without DRAM, the controller can keep the table in flash and hold only the recently used entries in its own small on-chip memory.",
          ja: "約 4 GB です。DRAMがなければ、対応表はフラッシュに置き、最近使ったエントリだけをコントローラの中の小さなメモリに持っておけます。",
        },
        answer: {
          en: "With one 4-byte entry for each 4 KB logical block, the table is about 1/1000 of the drive. That matches the course's example of a 1 TB drive with 1 GB of DRAM.\n\nReads that hit the entries cached in the controller stay fast. Reads scattered over the whole drive first have to fetch their entries from flash, so they slow down. Another option is to map bigger pieces, which shrinks the table, but then a small write forces the drive to rewrite a whole big piece. NVMe also lets a drive borrow some of the computer's RAM, a feature called the Host Memory Buffer.",
          ja: "4 KB の論理ブロック1つに4バイトのエントリ1つなら、対応表はドライブの約1000分の1になります。このコースの例の、1 TB のドライブに 1 GB のDRAMという比率と同じです。\n\nコントローラのメモリに入っているエントリを使う読み出しは速いままです。ドライブ全体に散らばった読み出しは、まずフラッシュからエントリを読まなければならないので遅くなります。もっと大きな単位で対応させれば対応表は小さくなりますが、小さな書き込みのたびに大きな単位を丸ごと書き直すことになります。NVMeには、コンピュータのRAMの一部をドライブが借りる、ホストメモリバッファ（HMB）という機能もあります。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "An SSD benchmark shows fast writes on a new, empty drive. On the same drive, nearly full and after hours of random writes, write speed drops a lot. What is happening?",
          ja: "新品で空のSSDでベンチマークをとると、書き込みが速く出ます。ところが同じドライブがほぼいっぱいになり、何時間もばらばらの書き込みを続けたあとでは、書き込みがかなり遅くなります。何が起きているのでしょう？",
        },
        short: {
          en: "Garbage collection has started. With no free blocks left, each write waits while the controller copies valid pages out of a block and erases it.",
          ja: "ガベージコレクションが始まっています。空きブロックがなくなったので、コントローラがブロックの有効なページを別の場所に写して消去するまで、書き込みは待たされます。",
        },
        answer: {
          en: "On a new drive every write lands in a free page, so the computer's writes go straight to flash. Once the free blocks run out, the controller must free a block before it can take new writes, and an erase takes about 60 times as long as a read.\n\nOn a nearly full drive, the block it picks still holds many valid pages, so each write from the computer causes several copies. That is high write amplification, and the extra copies take the time. A bigger spare area, or leaving part of the drive empty, lowers it.",
          ja: "新品のドライブでは、どの書き込みも空きページに入るので、コンピュータの書き込みはそのままフラッシュに届きます。空きブロックがなくなると、コントローラは新しい書き込みを受ける前に、ブロックを1つ空けなければなりません。消去には読み出しの約60倍の時間がかかります。\n\nほぼいっぱいのドライブでは、選んだブロックにまだ有効なページがたくさん残っているので、コンピュータの書き込み1回につき何回もの写しが起こります。これが大きな書き込み増幅で、その写しに時間を取られるのです。予備の領域を大きくするか、ドライブの一部を空けておくと、書き込み増幅は小さくなります。",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "Samsung rates the 1 TB 870 EVO for 600 TB written over 5 years. Assuming its cells match the course's TLC figure of 1,000 to 3,000 program and erase cycles, is that rating reasonable, and what does it say about write amplification?",
          ja: "Samsungは 1 TB の870 EVOについて、5年間で 600 TB の書き込みを保証しています。セルがこのコースのTLCの数字どおり、書き込みと消去を1,000〜3,000回くり返せるとすると、この保証は妥当でしょうか？書き込み増幅については何が言えますか？",
        },
        short: {
          en: "Yes, it leaves room. The rating still holds with write amplification of about 1.7 to 5.",
          ja: "妥当で、余裕もあります。書き込み増幅が約1.7〜5あっても、保証の範囲に収まります。",
        },
        answer: {
          en: "600 TB on a 1 TB drive is 600 fills of the whole drive. If wear leveling spreads erases evenly, the flash can take about 1,000 to 3,000 fills before its cells wear out.\n\nSo the rating still holds if every byte the computer saves is written to flash about 1.7 to 5 times, since 1,000 ÷ 600 ≈ 1.7 and 3,000 ÷ 600 = 5. Garbage collection makes write amplification greater than 1, so a rating of 600 fills, not 3,000, makes sense. This ignores the spare area, which adds some cells, and Samsung's real cycle count, which the course does not give.",
          ja: "1 TB のドライブに 600 TB 書くのは、ドライブ全体を600回うめることです。ウェアレベリングが消去を均等に散らせば、フラッシュはセルがすり減るまでに、約1,000〜3,000回うめられます。\n\nつまり、コンピュータが保存する1バイトがフラッシュに約1.7〜5回書かれても、保証は守れます。1,000 ÷ 600 ≈ 1.7、3,000 ÷ 600 = 5 だからです。ガベージコレクションがあるので書き込み増幅は1より大きくなり、3,000回ではなく600回という保証は筋が通っています。ただしこの計算は、セルを少し増やす予備の領域と、このコースでは出てこないSamsungの実際の回数を考えに入れていません。",
        },
      },
    ],
  },
  {
    id: "blocks",
    title: { en: "Sectors and block addresses", ja: "セクタとブロックアドレス" },
    tagline: { en: "The operating system sees one long numbered list", ja: "OSから見えるのは、番号のついた長い列" },
    icon: "🔢",
    Body: BlocksLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "Someone installs a new 4 TB disk with an MBR partition table, and only about 2 TB of it can be used. Explain why, and how you would fix it.",
          ja: "新しい 4 TB のディスクをMBRのパーティションテーブルで使いはじめたところ、使えるのは約 2 TB だけでした。理由と、直し方を説明してください。",
        },
        short: {
          en: "Because MBR's 32-bit block numbers can reach only about 2.2 TB of 512-byte blocks. Fix it by switching to a GPT partition table, which stores 64-bit block numbers.",
          ja: "MBRはブロック番号を32ビットで記録するので、512バイトのブロックでは約 2.2 TB までしか指せないからです。直すには、64ビットのブロック番号を記録するGPTのパーティションテーブルに切りかえます。",
        },
        answer: {
          en: "With 32 bits, MBR can name at most 2³² blocks. With 512-byte blocks, that is 2³² × 512 bytes = 2 TiB, about 2.2 TB. Everything past that block number cannot be reached through the partition table, so the rest of the disk sits unused.\n\nConverting to GPT usually means backing up and repartitioning. A drive that reports 4096-byte blocks would push the MBR limit to 16 TiB, but GPT is the real answer.",
          ja: "32ビットで名前をつけられるのは、最大 2³² 個のブロックです。1ブロック512バイトなら 2³² × 512バイト = 2 TiB、約 2.2 TB になります。それより先のブロックはパーティションテーブルから指せないので、ディスクの残りは使われないままです。\n\nGPTに切りかえるには、ふつうはバックアップをとってからパーティションを作り直します。4096バイトのブロックを報告するドライブならMBRの上限は 16 TiB まで広がりますが、本当の解決はGPTです。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Early PCs addressed a disk by cylinder, head, and sector. Why did drives move to hiding the physical location behind logical block addresses? What does the operating system give up?",
          ja: "初期のPCは、シリンダとヘッドとセクタでディスクの場所を指定していました。ドライブが物理的な場所を隠して、論理ブロックアドレスを使うようになったのはなぜですか？OSは何を手放したのでしょう？",
        },
        short: {
          en: "Because hiding the location lets the drive put data wherever suits it. The operating system gives up knowing which blocks are physically near each other.",
          ja: "場所を隠せば、ドライブはデータを都合のよいところに置けるからです。その代わりOSは、どのブロックが物理的に近いかという知識を手放しました。",
        },
        answer: {
          en: "An HDD's outer tracks hold more sectors than its inner ones, which a fixed cylinder-head-sector grid describes poorly. An HDD can also move a bad sector's data to a spare one without telling anyone. An SSD has to move data on every rewrite, so it could not work at all if the operating system named physical pages. Hiding the location also means an HDD can be swapped for an SSD with no change to the operating system.\n\nWithout that knowledge, the operating system can only assume that nearby block numbers are probably near each other on an HDD. On an SSD that assumption means little.",
          ja: "HDDの外側のトラックには内側より多くのセクタが入るので、シリンダ・ヘッド・セクタの決まった格子ではうまく表せません。HDDは、だめになったセクタのデータを、だれにも知らせずに予備のセクタへ移すこともできます。SSDは書き直しのたびにデータを動かすので、OSが物理的なページを指定するやり方では、そもそも動きません。さらに場所を隠せば、OSを何も変えずに、HDDをSSDに取りかえられます。\n\nその知識がないので、OSは、HDDなら近い番号のブロックはたぶん物理的にも近いだろう、と推測できるだけです。SSDでは、その推測にもあまり意味がありません。",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "A drive with 4096-byte sectors reports 512-byte blocks. A partition on it starts at block 63, and small writes are much slower than expected. What is going on?",
          ja: "4096バイトのセクタを持つドライブが、512バイトのブロックを報告しています。その上のパーティションがブロック63から始まっていて、小さな書き込みが思ったよりずっと遅くなります。何が起きているのでしょう？",
        },
        short: {
          en: "The partition is misaligned, so each 4 KB file system block straddles two physical sectors. Every small write then turns into two reads and two writes.",
          ja: "パーティションの位置がずれていて、ファイルシステムの4 KBのブロックが、どれも物理セクタ2つにまたがっています。そのため小さな書き込み1回が、読み出し2回と書き込み2回になります。",
        },
        answer: {
          en: "A 4096-byte sector covers 8 reported blocks, and 63 is not a multiple of 8. The drive can only write whole sectors, so to write one file system block it must read both sectors, change part of each, and write both back.\n\nOn an HDD the read-back costs extra turns of the platter. Block 63 was the default start on older systems such as Windows XP. Modern tools start partitions at 1 MiB, block 2048, which is a multiple of 8, so every file system block lands on exactly one sector.",
          ja: "4096バイトのセクタ1つは、報告される8ブロック分にあたりますが、63は8の倍数ではありません。ドライブはセクタ単位でしか書けないので、ファイルシステムのブロックを1つ書くのに、両方のセクタを読み、それぞれの一部を変え、両方を書きもどさなければなりません。\n\nHDDでは、読みもどしのためにプラッタの回転を余分に待ちます。ブロック63は、Windows XPなど古いシステムでの標準の開始位置でした。いまのツールはパーティションを 1 MiB、つまりブロック2048から始めます。2048は8の倍数なので、ファイルシステムのどのブロックもちょうど1つのセクタに収まります。",
        },
      },
    ],
  },
  {
    id: "files",
    title: { en: "From files to blocks", ja: "ファイルからブロックへ" },
    tagline: { en: "How a file system keeps track of what is where", ja: "ファイルシステムが、何がどこにあるかを覚えておくしくみ" },
    icon: "📁",
    Body: FilesLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "When saving a new file, in what order should a file system write the data, the inode, and the directory entry? What can a crash leave behind with the right order, and with the wrong one?",
          ja: "新しいファイルを保存するとき、ファイルシステムはデータ、inode、ディレクトリのエントリを、どの順に書くべきでしょう？正しい順番と、まちがった順番のそれぞれで、途中で落ちると何が残りますか？",
        },
        short: {
          en: "Data blocks first, then the inode, then the directory entry. In that order a crash leaves at most a used block that no file owns, while the wrong order can leave a name pointing at blocks that were never written.",
          ja: "データのブロック、inode、ディレクトリのエントリの順に書きます。この順なら途中で落ちても残るのはどのファイルのものでもない使用中のブロックくらいですが、まちがった順番だと、まだ書いていないブロックを名前が指すことがあります。",
        },
        answer: {
          en: "Each record that points to data goes to disk only after the data it points to. A power failure partway then leaves, at worst, a block marked used that no file owns. That wastes space, and a check tool such as fsck can find and free it later.\n\nIn the wrong order, opening the file would show whatever bytes the unwritten blocks held before, possibly from someone else's deleted file. That is both corruption and a leak of data. Real file systems such as ext4 also keep a journal, a log of pending changes, so they can finish or undo a half-done save after a crash.",
          ja: "データを指す記録は、指す先のデータがディスクに書かれてから書きます。そうすれば途中で電源が切れても、最悪の場合に残るのは、使用中と記録されているのにどのファイルのものでもないブロックです。容量がむだになるだけで、fsckのような検査ツールがあとで見つけて空きにもどせます。\n\n順番をまちがえた場合にそのファイルを開くと、まだ書いていないブロックに前からあったバイトが見えてしまいます。だれかが削除したファイルの中身かもしれません。これはデータの破損であり、情報の漏えいでもあります。ext4のような本物のファイルシステムは、ジャーナルという変更予定の記録も持っていて、落ちたあとに途中までの保存を完了させるか、取り消すことができます。",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A user deletes a file with sensitive data and empties the trash. Could it be recovered from an HDD? From an SSD? How would you make sure it cannot be?",
          ja: "ユーザーが機密データの入ったファイルを削除し、ごみ箱を空にしました。HDDからなら復元できるでしょうか？SSDからならどうでしょう？復元できないようにするには、どうすればよいですか？",
        },
        short: {
          en: "On an HDD, very likely yes, and overwriting every block of the file prevents it. On an SSD it may still be recoverable, so encrypt the whole drive from the start or use the drive's own sanitize command.",
          ja: "HDDなら復元できる可能性が高く、ファイルが使っていたブロックをすべて上書きすれば防げます。SSDでは上書きしても残ることがあるので、最初からドライブ全体を暗号化しておくか、ドライブ自身のサニタイズコマンドを使います。",
        },
        answer: {
          en: "Deleting only updates the directory, inode, and bitmap. On an HDD the bytes stay until a new file reuses those blocks, and tools like PhotoRec find them.\n\nOn an SSD, overwriting does not work, because the FTL writes the new bytes to fresh pages and the old ones stay until garbage collection erases them. TRIM usually makes the drive return zeros and erase the pages soon, but there is no guarantee about when. With the whole drive encrypted, destroying the key destroys the data. The sanitize command erases all of the drive's flash.",
          ja: "削除で変わるのはディレクトリとinodeとビットマップだけです。HDDでは、新しいファイルがそのブロックを使うまでバイトは残っていて、PhotoRecのようなツールで見つかります。\n\nSSDで上書きが効かないのは、FTLが新しいバイトを別のページに書き、古いページはガベージコレクションが消去するまで残るからです。TRIMがあれば、ふつうドライブはゼロを返し、まもなくページを消去しますが、いつ消えるかの保証はありません。ドライブ全体を暗号化しておけば、鍵をこわすとデータも読めなくなります。サニタイズコマンドは、ドライブのフラッシュ全体を消去します。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "Reading a 1 GB video from a healthy HDD rated at 200 MB/s takes almost 20 seconds instead of about 5. What could cause it, and how would you check?",
          ja: "200 MB/s と表示された健康なHDDから、1 GBの動画を読むのに、約5秒のはずが20秒近くかかります。何が原因として考えられますか？どうやって確かめますか？",
        },
        short: {
          en: "The file is probably badly fragmented, so each jump to the next piece costs a seek and half a turn. To check, list the file's extents and count the pieces, for example with filefrag on Linux.",
          ja: "ファイルがひどく断片化していて、次の断片に移るたびにシークと半回転待ちがかかっているのでしょう。確かめるには、Linuxなら filefrag でファイルのエクステントの一覧を出し、いくつに分かれているかを見ます。",
        },
        answer: {
          en: "At 200 MB/s, 1 GB in one run takes 5 s. If it is split into about 1,000 extents, each of those jumps costs about 13 ms, which adds about 13 s.\n\nDefragmenting copies it into one run. To prevent it, preallocate space for a file that will grow, or keep the drive from getting nearly full. On an SSD the same file would read almost as fast as one run, so you would not defragment there.",
          ja: "200 MB/s なら、ひと続きの 1 GB は5秒で読めます。それが約1,000のエクステントに分かれていると、移るたびに約 13 ms かかり、合わせて約13秒増えます。\n\nデフラグをすれば、ひと続きに写しなおせます。防ぐには、大きくなるとわかっているファイルの領域を先に確保しておくか、ドライブがいっぱい近くまで使われないようにします。SSDなら同じファイルでもひと続きとほぼ同じ速さで読めるので、デフラグはしません。",
        },
      },
    ],
  },
  {
    id: "speed",
    title: { en: "Fast and slow", ja: "速いドライブ、遅いドライブ" },
    tagline: { en: "Scattered and in-order reads on an HDD and an SSD", ja: "HDDとSSDで、ばらばらに読むときと順番に読むとき" },
    icon: "🏁",
    Body: SpeedLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "A new NVMe SSD is rated at about 7,000 MB/s. A database on it reads 4 KB records one at a time, at random, and gets well under 100 MB/s. Is the drive broken?",
          ja: "新しいNVMeのSSDは、約 7,000 MB/s と表示されています。その上のデータベースは、4 KBのレコードをばらばらの場所から1つずつ読み、100 MB/s を大きく下回る速さしか出ません。ドライブはこわれているのでしょうか？",
        },
        short: {
          en: "No. The rating is for reading one big file in order, and one random read at a time is limited by latency instead.",
          ja: "こわれてはいません。表示の数字は大きなファイルを順番に読むときのもので、ばらばらの読み出しを1つずつ出すと、速さはレイテンシで決まります。",
        },
        answer: {
          en: "The rated throughput assumes all the flash chips are busy at once. In the course's model each read takes about 45 µs, so the drive finishes about 22,000 reads per second. At 4 KB each, that is only about 90 MB/s.\n\nTo go faster, issue many reads at once, from several threads or with asynchronous I/O. Then the drive can keep many chips busy. Better still, keep the records you read most often in RAM, where each read takes about 100 ns.",
          ja: "表示のスループットは、フラッシュのチップを全部同時に動かしたときの数字です。このコースのモデルでは1回の読み出しに約 45 µs かかるので、1秒に約22,000回です。1回 4 KB なら、約 90 MB/s にしかなりません。\n\n速くするには、複数のスレッドや非同期I/Oで、たくさんの読み出しを同時に出します。そうすれば、ドライブは多くのチップを同時に動かせます。さらによいのは、よく読むレコードをRAMに置いておくことです。RAMなら1回の読み出しは約 100 ns です。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "When a program sends 32 random reads at once instead of one at a time, an NVMe SSD finishes many times more reads per second, but an HDD barely improves. Why?",
          ja: "ばらばらの読み出しを1つずつではなく32個まとめて出すと、NVMeのSSDは1秒あたりの読み出し回数が何倍にもなりますが、HDDはほとんど変わりません。なぜでしょう？",
        },
        short: {
          en: "Because an SSD has many flash chips that can read in parallel, while an HDD has one arm and can serve only one read at a time.",
          ja: "SSDには同時に読み出せるフラッシュのチップがたくさんあり、HDDにはアームが1本しかなく一度に1つしか読めないからです。",
        },
        answer: {
          en: "In the course's SSD, 16 flash chips each read a page in 45 µs. With one read at a time, only one chip is busy. With 32 queued, up to all 16 can work at once, so in this simple model the drive reads up to 16 times as many blocks per second. NVMe was built for this, with up to 65,535 queues of 65,536 commands each.\n\nAn HDD's head can be over only one track at a time. A queue lets the HDD reorder the reads to shorten its seeks and waits, which SATA calls Native Command Queuing, but each read still costs milliseconds.",
          ja: "このコースのSSDでは、16枚のフラッシュのチップが、それぞれ 45 µs で1ページを読みます。1つずつ読むと、動いているチップは1枚だけです。32個待っていれば16枚全部が同時に動けるので、この単純なモデルでは、1秒に読めるブロックが最大16倍になります。NVMeはこのために作られていて、最大65,535個のキューに、それぞれ65,536個までのコマンドを入れられます。\n\nHDDのヘッドは、一度に1本のトラックの上にしかいられません。キューがあれば、シークと回転待ちが短くなるように読む順番を並べかえられます。SATAではこれをNCQ（ネイティブ・コマンド・キューイング）と呼びます。それでも1回の読み出しには何ミリ秒もかかります。",
        },
      },
      {
        tracks: ["software", "hardware"],
        question: {
          en: "A service must answer 10,000 random 4 KB reads per second from storage. Estimate how many 7200 RPM HDDs, or how many NVMe SSDs, it would need.",
          ja: "あるサービスは、ストレージから1秒に10,000回、ばらばらの場所にある4 KBを読まなければなりません。7200 RPMのHDDなら何台、NVMeのSSDなら何台必要か、見積もってください。",
        },
        short: {
          en: "Over 130 HDDs, or a single NVMe SSD.",
          ja: "HDDなら130台以上、NVMeのSSDなら1台です。",
        },
        answer: {
          en: "Each random HDD read costs about 9 ms of seek, 4.2 ms of rotational wait, and 0.02 ms of transfer, about 13.2 ms in all. That is about 75 reads per second per drive, so 10,000 reads need about 10,000 ÷ 75 ≈ 133 drives, and only if the load spreads evenly.\n\nThe course's NVMe SSD does about 22,000 random reads per second even one at a time, so one drive covers the load with room to spare. This is why random-read workloads such as databases moved to SSDs, and why HDDs stayed for data that is read in order.",
          ja: "HDDのばらばらの読み出しは、シークが約 9 ms、回転待ちが約 4.2 ms、転送が約 0.02 ms で、合わせて約 13.2 ms です。1台で1秒に約75回なので、10,000回には 10,000 ÷ 75 ≈ 133台が必要です。それも、負荷が全台に均等に散った場合の話です。\n\nこのコースのNVMeのSSDは、1つずつ読んでも1秒に約22,000回読めるので、1台で余裕をもってまかなえます。データベースのようにばらばらに読む仕事がSSDに移り、順番に読むデータにはHDDが残ったのは、このためです。",
        },
      },
    ],
  },
];
