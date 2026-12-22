import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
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
              The last lesson ended with a problem. Edits pile up invalid pages, and the only way to free them is to
              erase a whole block, which also wipes any valid pages still in it. The controller inside the SSD solves
              this with software called the <strong>flash translation layer</strong>, or FTL. It keeps track of where
              each piece of data is, cleans out blocks, and spreads the wear across the chip.
            </>
          }
          ja={
            <>
              前のレッスンは、ある問題で終わりました。書き換えるたびに無効なページがたまっていきます。それを空きにもどすにはブロックを丸ごと消去するしかなく、そうするとまだ残っている有効なページも消えてしまいます。SSDの中のコントローラは、
              <strong>フラッシュ変換層</strong>
              （FTL）というソフトウェアでこれを解決します。FTLは、それぞれのデータがどこにあるかを記録し、ブロックを片づけ、すり減り方をチップ全体にならします。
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
              The operating system asks for data by logical block number, starting from 0. It expects block 7 to stay
              block 7. Inside the SSD, though, every rewrite lands on a new page. So the controller keeps a{" "}
              <strong>mapping table</strong>, with one entry for each logical block that says which physical page holds
              it right now. Every write changes one entry.
            </>
          }
          ja={
            <>
              OSは、0から始まる論理ブロックの番号でデータを頼みます。ブロック7はずっとブロック7のままだと思っています。ところがSSDの中では、書き直すたびに新しいページに書かれます。そこでコントローラは
              <strong>対応表</strong>
              を持っています。論理ブロック1つにつき1つの項目があり、いまどの物理ページに入っているかを記録しています。書き込むたびに、項目が1つ書き換わります。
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
                The table is big. With one 4-byte entry for each 4 KB page, a 1 TB drive needs about 1 GB of memory
                just for the table. Samsung's 1 TB 870 EVO has 1 GB of DRAM on its board.
              </>
            }
            ja={
              <>
                対応表は大きなものです。4 KB のページ1つにつき4バイトの項目を1つ使うと、1 TB のドライブでは、対応表だけで約 1 GB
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
              Rewrites use up free pages. When the controller runs low on erased blocks, it runs{" "}
              <strong>garbage collection</strong>. It picks the block with the most invalid pages, copies that block's
              valid pages into free pages elsewhere, updates the table, and erases the block.
            </>
          }
          ja={
            <>
              書き直すたびに、空きページは減っていきます。消去ずみのブロックが少なくなると、コントローラは
              <strong>ガベージコレクション</strong>
              を行います。無効なページがいちばん多いブロックを選び、そのブロックの有効なページを別の空きページに写し、対応表を書き換えてから、そのブロックを消去します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Those copies are writes the computer never asked for. Flash writes divided by host writes is the{" "}
              <strong>write amplification</strong>. A value of 2 means every byte the computer saves is written to flash
              twice. SSDs keep some spare flash that the computer can't see, so garbage collection has room to work. More spare room means fewer valid pages to copy.
            </>
          }
          ja={
            <>
              この写す作業は、コンピュータが頼んでいない書き込みです。フラッシュへの書き込みの量を、コンピュータからの書き込みの量で割ったものを
              <strong>書き込み増幅</strong>
              といいます。2なら、コンピュータが保存した1バイトが、フラッシュには2回書かれるということです。SSDは、コンピュータからは見えない予備のフラッシュを持っていて、ガベージコレクションのための余裕にしています。予備が多いほど、写さなければならない有効なページは少なくなります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Garbage collection at work", ja: "ガベージコレクションのようす" }}
        hint={{
          en: "Press Keep writing and watch the counters. A gold outline marks the block being cleaned.",
          ja: "「書き続ける」を押して、数字の変化を見てみましょう。金色の枠は、片づけているブロックです。",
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
              Every erase wears the oxide around the cells a little. A TLC block survives about 1,000 to 3,000 program
              and erase cycles. If one file were saved again and again into the same few blocks, those blocks would
              wear out while the rest stayed new.
            </>
          }
          ja={
            <>
              消去のたびに、セルのまわりの酸化膜は少しずつ傷みます。TLCのブロックがもつのは、書き込みと消去を1,000〜3,000回くり返すくらいです。1つのファイルをいつも同じいくつかのブロックに保存し直すと、そのブロックだけがすり減り、ほかのブロックは新品のままになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Wear leveling</strong> spreads the erases out. When the controller needs an erased block, it takes
              the one erased the fewest times. It also watches blocks that hold cold data, data that never changes, such
              as old photos. Those blocks are almost never erased, so now and then the controller moves their data away
              and puts the fresh blocks back to work.
            </>
          }
          ja={
            <>
              <strong>ウェアレベリング</strong>
              は、消去の回数をならすしくみです。コントローラは消去ずみのブロックが必要になると、消去回数がいちばん少ないものを選びます。さらに、古い写真のような、まったく変わらないデータが入ったブロックにも気を配ります。そうしたブロックはほとんど消去されないので、ときどきデータを別の場所へ動かして、新品同然のブロックをまた使えるようにします。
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
                Samsung rates the 1 TB 870 EVO for 600 TB written over its 5-year warranty. That is like filling the
                whole drive 600 times.
              </>
            }
            ja={
              <>
                Samsungは、1 TB の 870 EVO に、5年の保証期間で 600 TB の書き込みができるという性能を示しています。ドライブ全体を600回うめつくすのと同じ量です。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
