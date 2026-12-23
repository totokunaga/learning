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
    quiz: {
      question: {
        en: "An HDD platter is a disk of aluminum or glass. Where on it are the bits kept?",
        ja: "HDDのプラッタは、アルミニウムかガラスでできた円盤です。ビットはプラッタのどこにあるのでしょう？",
      },
      choices: [
        { en: "Inside the aluminum or glass itself", ja: "アルミニウムやガラスそのものの中" },
        { en: "In a thin magnetic film on the surface", ja: "表面をおおう、薄い磁性の膜の中" },
        { en: "In the carbon layer on top", ja: "表面の炭素の層の中" },
        { en: "In the circuit board under the platter", ja: "プラッタの下の基板の中" },
      ],
      answer: 1,
      explanation: {
        en: "The aluminum or glass gives the platter a flat, stiff base. The bits sit in a cobalt alloy magnetic film only 10 to 20 nanometers thick, deposited as a thin coating on each side and covered with a carbon layer that protects it.",
        ja: "アルミニウムやガラスは、平らで曲がらない土台です。ビットがあるのは、両面に吹きつけたコバルト合金の膜の中です。厚さは10〜20ナノメートルしかなく、上を炭素の保護膜がおおっています。",
      },
    },
  },
  {
    id: "magnetic",
    title: { en: "Bits as tiny magnets", ja: "小さな磁石としてのビット" },
    tagline: { en: "How a head writes and reads a magnetic track", ja: "ヘッドが磁気のトラックに書き込み、読み出すしくみ" },
    icon: "🧲",
    Body: MagneticLesson,
    quiz: {
      question: {
        en: "Why does a hard disk keep its data after the power is turned off?",
        ja: "電源を切っても、ハードディスクのデータが消えないのはなぜでしょう？",
      },
      choices: [
        { en: "A battery inside keeps the platters charged", ja: "中の電池がプラッタに電気をため続けるから" },
        { en: "The magnetized regions keep pointing the same way with no power", ja: "磁化した領域は、電源がなくても同じ向きを向いたままだから" },
        { en: "The head keeps a weak current on the platter even when unplugged", ja: "電源を抜いても、ヘッドが弱い電流を流し続けるから" },
        { en: "The data is copied to RAM before shutdown", ja: "電源を切る前に、データをRAMに写すから" },
      ],
      answer: 1,
      explanation: {
        en: "The write head flips the magnetic direction of small regions of the magnetic film. Once flipped, a region stays that way until a strong field flips it again. Nothing has to hold it in place, so the bits survive without power.",
        ja: "書き込みヘッドは、膜の小さな領域の磁化の向きを反転させます。一度反転した領域は、強い磁界でまた反転させるまで、その向きのままです。押さえておくものが何もいらないので、電源がなくてもビットは残ります。",
      },
    },
  },
  {
    id: "mechanics",
    title: { en: "Spin and seek", ja: "回転とシーク" },
    tagline: { en: "Why an HDD has to wait for the right spot to come around", ja: "目的の場所が回ってくるまで、HDDが待たなければならないわけ" },
    icon: "💿",
    Body: MechanicsLesson,
    quiz: {
      question: {
        en: "The head is already on the right track. On average, it waits half a turn for the right sector to come under it. Why half a turn?",
        ja: "ヘッドはもう目的のトラックの上にあります。目的のセクタがヘッドの下に来るまで、平均で半回転待ちます。なぜ半回転なのでしょう？",
      },
      choices: [
        { en: "The platter spins faster while the head waits", ja: "ヘッドが待っている間は、プラッタが速く回るから" },
        { en: "The sector could be anywhere on the track, so on average it is half a turn away", ja: "セクタはトラックのどこにあってもおかしくないので、平均すると半回転先にあるから" },
        { en: "The head reads only half of each sector", ja: "ヘッドは、セクタの半分だけを読むから" },
        { en: "Each sector is stored twice, on opposite sides of the track", ja: "どのセクタも、トラックの反対側にもう1つ記録されているから" },
      ],
      answer: 1,
      explanation: {
        en: "The sector is equally likely to be anywhere on the track. Sometimes it is just arriving, and sometimes it has just passed and needs almost a full turn. On average the head waits half a turn. At 7200 RPM one turn takes 8.3 ms, so that is about 4.2 ms.",
        ja: "目的のセクタは、トラックのどこにある可能性も同じです。ちょうど来るところのこともあれば、通りすぎたばかりで、ほぼ1回転待つこともあります。平均すると、待つのは半回転です。7200 RPM では1回転に 8.3 ms かかるので、約 4.2 ms になります。",
      },
    },
  },
  {
    id: "flash-cell",
    title: { en: "Trapping electrons", ja: "電子を閉じこめる" },
    tagline: { en: "How a flash cell holds a bit with no power", ja: "フラッシュのセルが、電源なしでビットを持ち続けるしくみ" },
    icon: "⚡",
    Body: FlashCellLesson,
    quiz: {
      question: {
        en: "Unlike DRAM, what holds the bit in a NAND flash cell?",
        ja: "DRAMとちがって、NANDフラッシュのセルでビットを持っているのは何でしょう？",
      },
      choices: [
        { en: "A tiny magnet that points up or down", ja: "上か下を向く小さな磁石" },
        { en: "Electrons trapped in a layer wrapped in insulator", ja: "絶縁体に包まれた層に閉じこめた電子" },
        { en: "A capacitor that must be refreshed every 64 ms", ja: "64ミリ秒ごとにリフレッシュが必要なコンデンサ" },
        { en: "Charge in a capacitor, like a DRAM cell, but one that leaks much more slowly", ja: "DRAMのようなコンデンサの電荷。ただし漏れがずっと遅い" },
      ],
      answer: 1,
      explanation: {
        en: "A high voltage pushes electrons through a thin oxide into a floating gate or charge trap layer. Insulator surrounds that layer, so the electrons stay for years. Their charge raises the cell's threshold voltage, and a read checks whether the cell turns on at a given voltage.",
        ja: "高い電圧をかけると、電子が薄い酸化膜を通りぬけて、浮遊ゲートか電荷トラップ層に入ります。その層のまわりは絶縁体なので、電子は何年もそこにとどまります。電子の電荷でセルのしきい値電圧が上がり、読み出しでは、決まった電圧でセルがONになるかどうかを調べます。",
      },
    },
  },
  {
    id: "pages",
    title: { en: "Pages and blocks", ja: "ページとブロック" },
    tagline: { en: "Flash writes in small pages but erases in big blocks", ja: "フラッシュは小さなページ単位で書き、大きなブロック単位で消す" },
    icon: "🧩",
    Body: PagesLesson,
    quiz: {
      question: {
        en: "An SSD needs to change data in a page that is already written. What does it do?",
        ja: "SSDが、すでに書き込んであるページのデータを変えたいとします。SSDはどうするでしょう？",
      },
      choices: [
        { en: "It rewrites the page in place", ja: "そのページをその場で書き換える" },
        { en: "It writes the new data to an empty page and marks the old page invalid", ja: "新しいデータを空のページに書き、古いページを無効にする" },
        { en: "It erases the page's block, then writes the page again", ja: "そのページのブロックを消去してから、ページを書き直す" },
        { en: "It refuses, because flash is read-only", ja: "フラッシュは読み出し専用なので、変更できない" },
      ],
      answer: 1,
      explanation: {
        en: "A page can only be written after it is erased. The chip erases a whole block of hundreds or thousands of pages at once. Erasing a block for every small change would be slow and would wear the cells out. So the SSD writes the new version somewhere empty and erases blocks later.",
        ja: "ページは、消去したあとでなければ書き込めません。そしてチップは、数百から数千のページが集まったブロックを丸ごと一度に消去します。小さな変更のたびにブロックを消去すると、遅いうえにセルがすり減ります。そこでSSDは、新しい内容を空いている場所に書き、ブロックの消去はあとでまとめて行います。",
      },
    },
  },
  {
    id: "ftl",
    title: { en: "The flash translation layer", ja: "フラッシュ変換層" },
    tagline: { en: "Mapping, garbage collection, and wear leveling", ja: "対応表、ガベージコレクション、ウェアレベリング" },
    icon: "🔀",
    Body: FtlLesson,
    quiz: {
      question: {
        en: "Why does an SSD controller spread writes across all of its blocks?",
        ja: "SSDのコントローラが、書き込みをすべてのブロックに散らすのはなぜでしょう？",
      },
      choices: [
        { en: "Each block survives only a limited number of erase cycles", ja: "どのブロックも、消去できる回数に限りがあるから" },
        { en: "Erasing one block makes its neighbors slower to read", ja: "1つのブロックを消去すると、となりのブロックの読み出しが遅くなるから" },
        { en: "The operating system asks for it", ja: "OSがそうするように頼むから" },
        { en: "Blocks near the edge of the chip are faster", ja: "チップの端にあるブロックのほうが速いから" },
      ],
      answer: 0,
      explanation: {
        en: "Every erase wears the tunnel oxide in the cells a little. A TLC block lasts about 1,000 to 3,000 program and erase cycles. If one file's rewrites always landed in the same few blocks, those blocks would wear out while the others stayed new. Wear leveling evens out the count.",
        ja: "消去のたびに、セルのトンネル酸化膜は少しずつ傷みます。TLCのブロックがもつのは、書き込みと消去を1,000〜3,000回くり返すくらいです。1つのファイルの書き直しが、いつも同じいくつかのブロックに入ると、そのブロックだけがすり減り、ほかのブロックは新品のままになります。ウェアレベリングは、この回数をならします。",
      },
    },
  },
  {
    id: "blocks",
    title: { en: "Sectors and block addresses", ja: "セクタとブロックアドレス" },
    tagline: { en: "The operating system sees one long numbered list", ja: "OSから見えるのは、番号のついた長い列" },
    icon: "🔢",
    Body: BlocksLesson,
    quiz: {
      question: {
        en: "The operating system asks a drive for logical block 1000. Who decides where block 1000 physically sits?",
        ja: "OSがドライブに、論理ブロック1000を読むよう頼みます。ブロック1000が物理的にどこにあるかを決めるのはだれでしょう？",
      },
      choices: [
        { en: "The operating system, by naming a platter, track, and sector", ja: "OSが、プラッタとトラックとセクタを指定して決める" },
        { en: "The drive's own controller", ja: "ドライブの中のコントローラ" },
        { en: "The file system, when it saves the file", ja: "ファイルを保存するときのファイルシステム" },
        { en: "The file's name", ja: "ファイルの名前" },
      ],
      answer: 1,
      explanation: {
        en: "Drives speak in logical block addresses, numbered from 0. The controller inside the drive maps each number to a place. An HDD maps it to a track and sector. An SSD looks it up in its flash translation layer. The operating system never needs to know which.",
        ja: "ドライブは、0から番号をふった論理ブロックアドレスでやりとりします。ドライブの中のコントローラが、それぞれの番号を物理的な場所に対応させます。HDDならトラックとセクタに、SSDならフラッシュ変換層の対応表で調べた場所になります。OSはどちらなのかを知る必要がありません。",
      },
    },
  },
  {
    id: "files",
    title: { en: "From files to blocks", ja: "ファイルからブロックへ" },
    tagline: { en: "How a file system keeps track of what is where", ja: "ファイルシステムが、何がどこにあるかを覚えておくしくみ" },
    icon: "📁",
    Body: FilesLesson,
    quiz: {
      question: {
        en: "You delete a file on an HDD and empty the trash. What happens to its blocks right away?",
        ja: "HDDの上のファイルを削除して、ごみ箱を空にしました。そのファイルのブロックには、すぐに何が起こるでしょう？",
      },
      choices: [
        { en: "The drive fills them with zeros", ja: "ドライブがゼロで埋める" },
        { en: "The file system marks them free, and the old bytes stay until something overwrites them", ja: "ファイルシステムが空きとして記録し、古いバイトは上書きされるまで残る" },
        { en: "The file system moves the bytes to a hidden folder", ja: "ファイルシステムがバイトを隠しフォルダに移す" },
        { en: "The file moves to RAM", ja: "ファイルがRAMに移る" },
      ],
      answer: 1,
      explanation: {
        en: "Deleting only changes the file system's records. It removes the name from the directory and marks the blocks free. The bytes stay on an HDD until a new file reuses those blocks. On an SSD, the TRIM command tells the controller which blocks are no longer used. The controller marks their pages invalid, so garbage collection erases them sooner.",
        ja: "削除で変わるのは、ファイルシステムの記録だけです。ディレクトリから名前を消し、ブロックを空きとして記録します。HDDでは、新しいファイルがそのブロックを使うまで、バイトはそのまま残ります。SSDでは、TRIMコマンドで、どのブロックがもう使われていないかをコントローラに伝えます。コントローラがそのページを無効にするので、ガベージコレクションが早めに消去します。",
      },
    },
  },
  {
    id: "speed",
    title: { en: "Fast and slow", ja: "速いドライブ、遅いドライブ" },
    tagline: { en: "Scattered and in-order reads on an HDD and an SSD", ja: "HDDとSSDで、ばらばらに読むときと順番に読むとき" },
    icon: "🏁",
    Body: SpeedLesson,
    quiz: {
      question: {
        en: "Reading many small blocks scattered across the drive, an SSD can be hundreds of times faster than an HDD. Why?",
        ja: "ドライブのあちこちに散らばった小さなブロックをたくさん読むと、SSDはHDDより何百倍も速いことがあります。なぜでしょう？",
      },
      choices: [
        { en: "SSDs store data in a more compressed form", ja: "SSDはデータをより強く圧縮しているから" },
        { en: "An SSD has no head to move and no platter to wait for", ja: "SSDには、動かすヘッドも、回ってくるのを待つプラッタもないから" },
        { en: "An SSD's link carries more bytes per second", ja: "SSDの接続のほうが、1秒に多くのバイトを運べるから" },
        { en: "An SSD reads all 16 chips at once even for one small block", ja: "SSDは、小さなブロック1つを読むときでも16枚のチップを同時に読むから" },
      ],
      answer: 1,
      explanation: {
        en: "Each scattered read costs an HDD a seek and half a turn on average, often more than 10 ms. An SSD finds any page electronically in tens of microseconds, and when many reads are queued, it reads many chips at once. A faster link matters mostly for reads in order. For one long file read in order, the gap shrinks to about 3 times for a SATA SSD and about 30 times for an NVMe SSD.",
        ja: "散らばった読み出しのたびに、HDDはシークと平均半回転を待つので、10 ms 以上かかることもよくあります。SSDはどのページでも電気的に数十マイクロ秒で見つけ、たくさんの読み出しが待っていれば、何枚ものチップを同時に読みます。接続の速さが効くのは、おもに順番に読むときです。1つの長いファイルを順番に読むときは、その差はSATAのSSDなら約3倍、NVMeのSSDなら約30倍にまで縮まります。",
      },
    },
  },
];
