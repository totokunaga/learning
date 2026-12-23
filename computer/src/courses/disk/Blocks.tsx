import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { LbaResolver } from "./blocks/LbaResolver";
import { SectorMath } from "./blocks/SectorMath";
import { InterfaceLanes } from "./blocks/InterfaceLanes";
import "./Blocks.css";

export default function BlocksLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The last lessons looked inside the drives. This one looks at a drive from the outside, the way the operating
              system sees it. From out here, an HDD and an SSD look the same.
            </>
          }
          ja={
            <>
              これまでのレッスンでは、ドライブの中を見てきました。このレッスンでは、OSと同じように、ドライブを外から見ます。外から見ると、HDDとSSDは同じに見えます。
            </>
          }
        />
      </p>

      <h2>
        <T en="One long numbered list" ja="番号のついた長い列" />
      </h2>
      <p>
        <T
          en={
            <>
              To the operating system, a drive is a row of equal-sized blocks numbered 0, 1, 2, and so on. Each number is
              the block's logical block address, or LBA, from the lesson "The flash translation layer." The operating
              system says "read block 1000" or "write
              these bytes to block 52", and the drive does the rest.
            </>
          }
          ja={
            <>
              OSから見ると、ドライブは同じ大きさのブロックが0、1、2…と番号順に並んだ列です。この番号が、「フラッシュ変換層」のレッスンで出てきた論理ブロックアドレス（LBA）です。OSは「ブロック1000を読んで」「このバイトをブロック52に書いて」と頼むだけで、あとはドライブにまかせます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The controller inside the drive turns each LBA into a physical location. An HDD uses arithmetic. In the
              simple picture below, it starts at the outer edge of one platter surface and counts sectors inward, one
              track at a time. Real drives also switch between platter surfaces. Outer tracks are longer, so they hold
              more sectors. An SSD looks the number up in the mapping table of its flash
              translation layer.
            </>
          }
          ja={
            <>
              ドライブの中のコントローラが、それぞれのLBAを物理的な場所に変えます。HDDは計算で求めます。下の図では簡単にして、プラッタの1つの面のいちばん外側のトラックからセクタを数えはじめ、1本ずつ内側のトラックへ進みます。本物のドライブは、プラッタの面も切りかえながら数えます。外側のトラックほど長いので、たくさんのセクタが入ります。SSDは、フラッシュ変換層の対応表で番号を調べます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One address, two drives", ja: "1つのアドレス、2つのドライブ" }}
        hint={{
          en: "Pick a block number and watch each drive find it. Then write the same block again and compare where each drive puts it.",
          ja: "ブロックの番号を選んで、それぞれのドライブがどうやって見つけるかを見てみましょう。次に同じブロックにもう一度書き、それぞれのドライブがどこに置くかを比べましょう。",
        }}
      >
        <LbaResolver />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The same LBA always gives back the same data. The drive never tells the operating system where that
                data sits. On early PCs, the operating system named the <Term def={GLOSSARY.cylinder}>cylinder</Term>, the head (which platter surface), and the sector itself. By the mid-1990s, LBA had begun replacing
                that scheme. Because the drive hides the location, you can swap an HDD for an SSD and the operating
                system works the same.
              </>
            }
            ja={
              <>
                同じLBAを指定すれば、いつも同じデータが返ってきます。データがどこにあるかを、ドライブはOSに教えません。昔のパソコンは、<Term def={GLOSSARY.cylinder}>シリンダ</Term>・ヘッド（どのプラッタの面か）・セクタの番号をOS側で指定していました。1990年代の半ばには、このやり方はLBAに置きかわりはじめました。ドライブが場所を隠しているので、HDDをSSDに取りかえても、OSは同じように動きます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="How big is a block?" ja="ブロックの大きさ" />
      </h2>
      <p>
        <T
          en={
            <>
              A <strong>sector</strong> is the smallest piece an HDD can read or write. On an HDD, each logical block
              is usually one sector, so the block size is the sector size. For decades a sector held 512
              bytes. Around 2010, drive makers moved to 4096-byte sectors. Besides its data, every sector carries a gap,
              a mark that shows the head where the sector starts, and error-correcting code. One 4096-byte sector needs those extras once. Eight
              512-byte sectors need them eight times. Many 4096-byte drives still report 512-byte blocks so that old
              software keeps working.
            </>
          }
          ja={
            <>
              <strong>セクタ</strong>
              は、HDDが読み書きできるいちばん小さな単位です。HDDでは、ふつう論理ブロック1つがセクタ1つにあたります。つまり、ブロックの大きさはセクタの大きさです。何十年もの間、1セクタは512バイトでした。2010年ごろ、ドライブのメーカーは4096バイトのセクタに切りかえました。どのセクタにも、データのほかに、すき間と、セクタの始まりをヘッドに知らせる印と、誤り訂正符号がついています。4096バイトのセクタ1個なら、この余分な部分は1回分ですみます。512バイトのセクタ8個では、8回分が必要です。4096バイトのセクタのドライブでも、古いソフトウェアのために512バイトのブロックとして見せるものが多くあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A drive's size is its block count times its block size. Drive makers count the size on the box in powers
              of 1000, so 1 GB is 1,000,000,000 bytes. Windows and many other programs divide by 1024 instead, so a 1
              TB drive shows as about 931 GB. No bytes are missing. The two just count in different units.
            </>
          }
          ja={
            <>
              ドライブの容量は、ブロックの数とブロックの大きさのかけ算です。ドライブのメーカーは、箱に書く容量を1000の累乗で数えます。つまり、1 GBは1,000,000,000バイトです。Windowsなど多くのプログラムは、代わりに1024で割ります。そのため、1 TBのドライブは約931 GBと表示されます。バイトがなくなったわけではありません。数える単位がちがうだけです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two notes on units. In these lessons, KB for pages and blocks means 1,024 bytes, as in Inside RAM, so a 4
              KB block is 4,096 bytes. The strict names for the 1024 units are KiB and GiB. 1 GiB is 1024³ bytes, about
              7% more than 1 GB.
            </>
          }
          ja={
            <>
              単位について2つ補足します。このコースのページやブロックのKBは、「RAMのしくみ」と同じく1,024バイトです。つまり、4 KBのブロックは4,096バイトです。1024を使う単位の正式な名前は、KiB、GiBです。1 GiBは1024³バイトで、1 GBより約7%大きくなります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sectors and capacity", ja: "セクタと容量" }}
        hint={{
          en: "Switch between 512-byte and 4096-byte sectors. The block count changes, but the byte count stays the same. Then try each drive size.",
          ja: "512バイトと4096バイトのセクタを切りかえてみましょう。ブロック数は変わりますが、バイト数は変わりません。次に、それぞれの容量も試してみましょう。",
        }}
      >
        <SectorMath />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Old MBR <Term def={GLOSSARY.partitionTable}>partition tables</Term> store block numbers in 32 bits. With 512-byte blocks, that reaches only 2 TiB (1024⁴ bytes).
                Bigger drives use GPT partition tables, which store 64-bit block numbers.
              </>
            }
            ja={
              <>
                古いMBRという<Term def={GLOSSARY.partitionTable}>パーティション表</Term>は、ブロックの番号を32ビットで記録します。ブロックが512バイトなら、届くのは2 TiB（1024⁴バイト）までです。もっと大きなドライブでは、64ビットの番号を記録するGPTというパーティション表を使います。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="The link to the computer" ja="コンピュータとのつなぎ方" />
      </h2>
      <p>
        <T
          en={
            <>
              Read and write commands travel to the drive over an <strong>interface</strong>. Most HDDs and many SSDs
              use SATA, with one thin data cable and a separate power cable. Newer SSDs use NVMe. NVMe sends its
              commands over PCIe, the same kind of link a graphics card uses. An NVMe drive often plugs straight into an M.2 slot on the motherboard,
              with no cable.
            </>
          }
          ja={
            <>
              読み書きのコマンドは、<strong>インターフェース</strong>
              を通ってドライブに届きます。ほとんどのHDDと多くのSSDはSATAを使い、細いデータ用ケーブル1本と、別の電源ケーブルでつなぎます。新しいSSDはNVMeを使います。NVMeは、グラフィックスカードと同じ種類の接続であるPCIeを通して、コマンドを送ります。NVMeのドライブは、マザーボードのM.2スロットに直接差しこむことが多く、ケーブルはいりません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "SATA and NVMe", ja: "SATAとNVMe" }}
        hint={{
          en: "Switch between SATA and NVMe. Each dot is one read or write command on its way to the drive.",
          ja: "SATAとNVMeを切りかえてみましょう。点の1つ1つが、ドライブへ向かう読み書きのコマンドです。",
        }}
      >
        <InterfaceLanes />
      </Stage>
      <RealPhotos ids={["sata-connectors", "sata-cables", "nvme-m2-slot"]} />
    </MotionConfig>
  );
}
