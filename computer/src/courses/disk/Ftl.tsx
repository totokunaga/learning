import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { MapTable } from "./ftl/MapTable";
import { GcSim } from "./ftl/GcSim";
import { WearMap } from "./ftl/WearMap";
import "./Ftl.css";

export default function FtlLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The last lesson left a problem. Every edit leaves an invalid page behind. The only way to free
              invalid pages is to erase a whole block, and that also erases any valid pages still in it. The controller
              inside the SSD solves this with software called the <strong>flash translation layer</strong>, or FTL. The
              FTL keeps track of where each piece of data is, frees erase blocks by copying out their valid pages, and
              spreads the wear across the chip.
            </>
          }
          ja={
            <>
              前のレッスンには、ひとつ問題が残っていました。書き換えるたびに、無効なページが1つ残ります。無効なページを空きにもどすにはブロックを丸ごと消去するしかなく、そうするとまだ残っている有効なページも消えてしまいます。SSDの中のコントローラは、
              <strong>フラッシュ変換層</strong>
              （FTL）というソフトウェアでこれを解決します。FTLは、それぞれのデータがどこにあるかを記録し、有効なページを別の場所へ写して消去ブロックを空け、すり減り方をチップ全体にならします。
            </>
          }
        />
      </p>

      <h2>
        <T en="A map from logical to physical" ja="論理ブロックから物理的な場所への対応表" />
      </h2>
      <p>
        <T
          en={
            <>
              The operating system asks for data by logical block address, or LBA, a number that starts from 0. A
              logical block is a piece of the operating system's data, not an erase block. The operating system expects
              that whatever it last wrote to block 7 comes back when it reads block 7. Inside the SSD, though, every rewrite goes to a new page. So the
              controller keeps a <strong>mapping table</strong>. The table has one entry for each logical block, and
              the entry says which physical page holds that block now. Every write changes one entry. A real page holds several 4 KB logical blocks. To keep the demos simple, one
              logical block fills one page.
            </>
          }
          ja={
            <>
              OSは、論理ブロックアドレス（LBA）という、0から始まる番号を使って、データの読み書きを頼みます。論理ブロックはOSが扱うデータのひとかたまりで、消去ブロックとは別のものです。OSは、ブロック7に書いたデータは、いつでもブロック7を読めば返ってくると考えています。ところがSSDの中では、書き直すたびに新しいページに書かれます。そこでコントローラは
              <strong>対応表</strong>
              を持っています。論理ブロック1つにつき1つの項目があり、いまどの物理ページに入っているかを記録しています。書き込むたびに、項目が1つ書き換わります。本物のページには4 KBの論理ブロックがいくつも入ります。この図では簡単にするため、論理ブロック1つがページ1つに入るものとしています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The mapping table", ja: "対応表" }}
        hint={{
          en: "Write the same logical block a few times and watch its arrow jump to a new page each time.",
          ja: "同じ論理ブロックを何回か書いて、そのたびに矢印が新しいページへ移るのを見てみましょう。",
        }}
      >
        <MapTable />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The table is big. With one 4-byte entry for each 4 KB logical block, a 1 TB drive needs about 1 GB of
                memory just for the table. Samsung's 1 TB 870 EVO has 1 GB of DRAM on its board.
              </>
            }
            ja={
              <>
                対応表は大きなものです。4 KB の論理ブロック1つにつき4バイトの項目を1つ使うと、1 TB のドライブでは、対応表だけで約 1 GB
                のメモリが必要です。Samsungの 1 TB の 870 EVO は、基板に 1 GB のDRAMを積んでいます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["ssd-board-controller"]} />

      <h2>
        <T en="Garbage collection" ja="ガベージコレクション" />
      </h2>
      <p>
        <T
          en={
            <>
              Rewrites use up free pages. When few free erase blocks are left, the controller runs{" "}
              <strong>garbage collection</strong>. It picks the erase block with the most invalid pages, copies that
              block's valid pages into free pages elsewhere, updates the table, and erases the block. The idea is like
              the garbage collector in the lesson "The heap" in Inside RAM, but this one frees flash blocks, not heap memory.
            </>
          }
          ja={
            <>
              書き直すたびに、空きページは減っていきます。空きの消去ブロックが少なくなると、コントローラは
              <strong>ガベージコレクション</strong>
              を行います。無効なページがいちばん多い消去ブロックを選び、そのブロックの有効なページを別の空きページに写し、対応表を書き換えてから、そのブロックを消去します。「RAMのしくみ」の「ヒープ」のレッスンで見たガベージコレクションと考え方は似ていますが、こちらが空けるのはヒープのメモリではなく、フラッシュのブロックです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Those copies are writes the computer never asked for. The amount written to flash divided by the amount
              the computer asked to write is the <strong>write amplification</strong>. A value of 2 means every byte
              the computer saves is written to flash twice. SSDs keep a <strong>spare area</strong> of flash that the
              computer can't see. With a bigger spare area, free blocks run out later, so each block waits longer
              before garbage collection picks it. By then, more of its pages have gone invalid, so there are fewer valid pages to copy, and write amplification stays lower.
            </>
          }
          ja={
            <>
              この写す作業は、コンピュータが頼んでいない書き込みです。フラッシュへの書き込みの量を、コンピュータからの書き込みの量で割ったものを
              <strong>書き込み増幅</strong>
              といいます。2なら、コンピュータが保存した1バイトが、フラッシュには2回書かれるということです。SSDは、コンピュータからは見えない<strong>予備の領域</strong>をフラッシュの中に持っています。予備の領域が大きいほど、空きブロックがなくなるのが遅くなるので、それぞれのブロックはガベージコレクションに選ばれるまで長く待ちます。そのあいだに無効なページが増えるので、写す有効なページは少なくなり、書き込み増幅も小さくなります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Garbage collection at work", ja: "ガベージコレクションのようす" }}
        hint={{
          en: "Press Keep writing. Write amplification stays at ×1.00 until garbage collection copies its first page, then rises. A gold outline marks the block that garbage collection picked.",
          ja: "「書き続ける」を押しましょう。書き込み増幅は、ガベージコレクションが最初のページを写すまでは×1.00ですが、そのあと上がっていきます。金色の枠は、ガベージコレクションが選んだブロックです。",
        }}
      >
        <GcSim />
      </Stage>

      <h2>
        <T en="Wear leveling" ja="ウェアレベリング" />
      </h2>
      <p>
        <T
          en={
            <>
              Every erase wears the tunnel oxide in the cells a little. A TLC block survives about 1,000 to 3,000 program
              and erase cycles. If one file were saved again and again into the same few erase blocks, those blocks would
              wear out while the rest stayed new.
            </>
          }
          ja={
            <>
              消去のたびに、セルのトンネル酸化膜は少しずつ傷みます。TLCのブロックがもつのは、書き込みと消去を1,000〜3,000回くり返すくらいです。1つのファイルをいつも同じいくつかの消去ブロックに保存し直すと、そのブロックだけがすり減り、ほかのブロックは新品のままになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Wear leveling</strong> spreads the erases out. When the controller needs a free block, it takes
              the one erased the fewest times. Some blocks hold cold data, which is data that never changes, such as
              old photos. Those blocks are almost never erased. When one of them has far fewer erases than the most-worn
              block, the controller moves its data to a block that has been erased many times, then erases the little-used block. The worn block now holds data that never changes, so it rests, and the fresh block takes the new writes.
            </>
          }
          ja={
            <>
              <strong>ウェアレベリング</strong>
              は、消去の回数をならすしくみです。コントローラは空きブロックが必要になると、消去回数がいちばん少ないものを選びます。ブロックの中には、古い写真のような、まったく変わらないデータが入ったものもあります。そうしたブロックは、ほとんど消去されません。こうしたブロックの消去回数が、いちばんすり減ったブロックよりずっと少なくなると、コントローラはそのデータを消去回数の多いブロックへ動かしてから、あまり使われていなかったブロックを消去します。すり減ったブロックには変わらないデータが入るので、そのブロックは休めます。新しい書き込みは、まだすり減っていないブロックが引き受けます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Erase counts with and without wear leveling", ja: "ウェアレベリングのあり・なしでの消去回数" }}
        hint={{
          en: "Run the same workload on two drives and compare the most-worn block in each.",
          ja: "2台のドライブに同じ書き込みをして、それぞれのいちばんすり減ったブロックを比べてみましょう。",
        }}
      >
        <WearMap />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Samsung rates the 1 TB 870 EVO for 600 TB written over its 5-year warranty. That is the same amount as
                filling the whole drive 600 times.
              </>
            }
            ja={
              <>
                Samsungは、1 TB の 870 EVO について、5年の保証期間中に 600 TB まで書き込めるとしています。ドライブ全体を600回うめつくすのと同じ量です。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
