import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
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
              The last lessons opened up the drives. This one looks at a drive from the outside, the way the operating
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
              a <strong>logical block address</strong>, or LBA. The operating system says "read block 1000" or "write
              these bytes to block 52", and the drive does the rest.
            </>
          }
          ja={
            <>
              OSから見ると、ドライブは同じ大きさのブロックが0、1、2…と番号順に並んだ列です。この番号を
              <strong>論理ブロックアドレス</strong>
              （LBA）といいます。OSは「ブロック1000を読んで」「このバイトをブロック52に書いて」と頼むだけで、あとはドライブにまかせます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The controller inside the drive turns each LBA into a physical location. An HDD uses arithmetic. It
              usually starts at the outer edge of the platter and counts sectors inward, one track at a time. Outer
              tracks are longer, so they hold more sectors. An SSD looks the number up in the mapping table of its flash
              translation layer.
            </>
          }
          ja={
            <>
              ドライブの中のコントローラが、それぞれのLBAを物理的な場所に変えます。HDDは計算で求めます。ふつうはプラッタのいちばん外側から始めて、トラックを1本ずつ内側へ、セクタを数えていきます。外側のトラックほど長いので、たくさんのセクタが入ります。SSDは、フラッシュ変換層の対応表で番号を調べます。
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
                An LBA is a promise. The same number always gives back the same data, and where the data sits is
                the drive's business. Early PCs named the cylinder, head, and sector themselves, and by the mid-1990s LBA
                had replaced that scheme. Because the location is hidden, you can swap an HDD for an SSD and the
                operating system works the same.
              </>
            }
            ja={
              <>
                LBAは約束です。同じ番号を言えば、いつも同じデータが返ってきます。データがどこにあるかは、ドライブが決めることです。昔のパソコンは、シリンダ・ヘッド・セクタの番号をOS側で指定していましたが、1990年代の半ばまでにLBAに置きかわりました。場所が隠れているので、HDDをSSDに取りかえても、OSは同じように動きます。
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
              A <strong>sector</strong> is the smallest piece an HDD can read or write. For decades a sector held 512
              bytes. Around 2010, drive makers moved to 4096-byte sectors. Besides its data, every sector carries a gap,
              a mark the head syncs on, and error-correcting code. One big sector pays for those extras once, where
              eight small sectors pay eight times.
            </>
          }
          ja={
            <>
              <strong>セクタ</strong>
              は、HDDが読み書きできるいちばん小さな単位です。何十年もの間、1セクタは512バイトでした。2010年ごろ、ドライブのメーカーは4096バイトのセクタに切りかえました。どのセクタにも、データのほかに、すき間と、ヘッドがタイミングを合わせるための印と、誤り訂正符号がついています。大きなセクタ1個ならこの余分な部分は1回分ですみますが、小さなセクタ8個だと8回分かかります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A drive's size is its block count times its block size. The size on the box counts in powers of 1000, so
              1 GB is 1,000,000,000 bytes. Computers like powers of 2, so many programs divide by 1024 instead. 1024³
              bytes is a gibibyte, or GiB, about 7% more than a GB.
            </>
          }
          ja={
            <>
              ドライブの容量は、ブロックの数とブロックの大きさのかけ算です。箱に書いてある容量は1000の累乗で数えるので、1 GBは1,000,000,000バイトです。コンピュータは2の累乗を好むので、多くのプログラムは代わりに1024で割ります。1024³バイトはギビバイト（GiB）とよばれ、GBより約7%大きくなります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sectors and capacity", ja: "セクタと容量" }}
        hint={{
          en: "Switch between 512-byte and 4096-byte sectors, then try each drive size. The byte count stays the same, and only the ruler changes.",
          ja: "512バイトと4096バイトのセクタを切りかえ、それぞれの容量も試してみましょう。バイト数は変わらず、変わるのはものさしだけです。",
        }}
      >
        <SectorMath />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Old MBR partition tables store block numbers in 32 bits. With 512-byte blocks, that reaches only 2 TiB.
                Bigger disks use GPT partition tables, which store 64-bit block numbers.
              </>
            }
            ja={
              <>
                古いMBRというパーティション表は、ブロックの番号を32ビットで記録します。ブロックが512バイトなら、届くのは2 TiBまでです。もっと大きなディスクでは、64ビットの番号を記録するGPTというパーティション表を使います。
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
              Block requests travel to the drive over an <strong>interface</strong>. Most HDDs and many SSDs use SATA,
              with one thin data cable and a separate power cable. Newer SSDs use NVMe, which talks over PCIe, the same
              kind of link a graphics card uses. An NVMe drive often plugs straight into an M.2 slot on the motherboard,
              with no cable.
            </>
          }
          ja={
            <>
              ブロックの読み書きの頼みは、<strong>インターフェース</strong>
              を通ってドライブに届きます。ほとんどのHDDと多くのSSDはSATAを使い、細いデータ用ケーブル1本と、別の電源ケーブルでつなぎます。新しいSSDが使うNVMeは、グラフィックスカードと同じ種類の接続であるPCIeを通してやりとりします。NVMeのドライブは、マザーボードのM.2スロットに直接差しこむことが多く、ケーブルはいりません。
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
