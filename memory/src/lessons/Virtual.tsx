import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { T } from "../i18n";
import { FaultDemo } from "./virtual/FaultDemo";
import { TwoPrograms } from "./virtual/TwoPrograms";
import "./Virtual.css";

export default function VirtualLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Your computer runs many programs at once, and they all share one RAM. Suppose each program used{" "}
              <strong>physical addresses</strong>, the real byte numbers of RAM. Then two programs could write over each
              other's data. A bug in a game could crash your browser, or read the passwords stored in it.
            </>
          }
          ja={
            <>
              コンピュータはたくさんのプログラムを同時に動かしていて、どれも1つのRAMを分け合っています。もし、どのプログラムも
              <strong>物理アドレス</strong>
              、つまりRAMの本当のバイトの番号を使っていたらどうなるでしょう。2つのプログラムが、おたがいのデータを上書きしてしまうかもしれません。ゲームのバグがブラウザを止めてしまったり、ブラウザに保存したパスワードを読んでしまったりするかもしれません。
            </>
          }
        />
      </p>

      <h2>
        <T en="Every program gets its own addresses" ja="プログラムごとに専用のアドレス" />
      </h2>
      <p>
        <T
          en={
            <>
              So every address a program uses is a <strong>virtual address</strong>. The operating system, or OS, gives
              each program its own <strong>page table</strong>, a map from virtual addresses to physical ones. The map
              works in chunks called <strong>pages</strong>. On a typical PC a page is 4 KB, which is 4,096 bytes, and
              RAM is cut into <strong>frames</strong> of the same size.
            </>
          }
          ja={
            <>
              そこで、プログラムが使うアドレスはすべて<strong>仮想アドレス</strong>
              になっています。OS（オペレーティングシステム）は、プログラムごとに専用の<strong>ページテーブル</strong>
              を用意します。これは、仮想アドレスを物理アドレスに対応させる表です。この表は、<strong>ページ</strong>
              と呼ばれるかたまりごとに対応を決めます。ふつうのPCでは、1ページは4KB、つまり4,096バイトです。RAMも同じ大きさの
              <strong>フレーム</strong>に区切られています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The CPU translates every memory access by itself. It splits the address into a page number and an{" "}
              <strong>offset</strong>, the position inside the page. It looks up the page in the table to find the
              frame, and keeps the offset as it is. Since 4,096 is 0x1000 in hex, the last 3 hex digits of an address
              are the offset. In this toy, addresses have 4 hex digits, so the first digit is the page number.
            </>
          }
          ja={
            <>
              CPUは、メモリを読み書きするたびに、自分でアドレスを変換します。まずアドレスを、ページ番号と
              <strong>オフセット</strong>
              、つまりページの中の位置に分けます。次に表でそのページを探してフレームを見つけ、オフセットはそのまま使います。4,096は16進数で0x1000なので、アドレスの16進数の下3けたがオフセットです。このおもちゃではアドレスが16進数4けたなので、最初の1けたがページ番号になります。
            </>
          }
        />
      </p>
      <TwoPrograms />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Looking up a table on every access would be slow, so the CPU keeps recent translations in a small cache
                called the TLB. Real page tables are trees. On most 64-bit PCs the tree has 4 levels, so a translation
                that is not in the TLB can cost up to 4 extra memory reads.
              </>
            }
            ja={
              <>
                読み書きのたびに表を調べていたら遅くなってしまいます。そこでCPUは、最近使った変換をTLBという小さなキャッシュに覚えておきます。本物のページテーブルは木の形をしています。ほとんどの64ビットのPCでは木が4段なので、TLBにない変換には、余分なメモリの読み出しが最大4回かかります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="When a page is missing" ja="ページが見つからないとき" />
      </h2>
      <p>
        <T
          en={
            <>
              A page table entry can also say that a page is not in RAM. Then the CPU pauses the program and hands the
              problem to the OS. This is a <strong>page fault</strong>, and most page faults are not errors. The OS
              copies a page of the program file from disk into RAM only when the program first touches it. Then it
              writes the new frame into the page table and lets the program try again.
            </>
          }
          ja={
            <>
              ページテーブルには、そのページがRAMにないことも書けます。そのときCPUはプログラムを一時停止して、OSに処理をまかせます。これが
              <strong>ページフォールト</strong>
              です。ほとんどのページフォールトはエラーではありません。OSは、プログラムのファイルのページを、プログラムが初めて触れたときにだけ、ディスクからRAMに写します。そして新しいフレームをページテーブルに書き込み、プログラムにもう一度やり直させます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              If the page was never given to the program, the OS has nothing to load. It stops the program with a{" "}
              <strong>segmentation fault</strong>, which Windows calls an access violation. Page 0 is never mapped, so a
              program that follows a null pointer, which holds address 0, crashes right away.
            </>
          }
          ja={
            <>
              そのページが一度もプログラムに割り当てられていなければ、OSには読み込むものがありません。OSは
              <strong>セグメンテーション違反</strong>
              としてプログラムを止めます。Windowsでは、これをアクセス違反と呼びます。ページ0はどこにも対応させないので、アドレス0を持つヌルポインタをたどったプログラムは、すぐに止まります。
            </>
          }
        />
      </p>
      <FaultDemo />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The same idea lets the OS use more memory than the RAM holds. When RAM fills up, the OS moves pages that
                no one has used for a while out to disk and marks them as on disk in the page table. The next access to
                one of them causes a page fault that brings it back. A disk is far slower than RAM, so a computer that
                does this a lot becomes very slow.
              </>
            }
            ja={
              <>
                同じしくみを使えば、OSはRAMに入りきらないほどのメモリを使えます。RAMがいっぱいになると、OSはしばらく使われていないページをディスクに移し、ページテーブルに「ディスク」と書き込みます。次にそのページを読み書きするとページフォールトが起き、ページがRAMに戻ってきます。ディスクはRAMよりずっと遅いので、これを何度もくり返すコンピュータはとても遅くなります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
