import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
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
              As the CPU part's multitasking lesson showed, your computer runs many programs at once. They all share
              one RAM. Suppose each program used{" "}
              <strong>physical addresses</strong>, the real byte numbers of RAM. Then two programs could write over each
              other's data. A bug in a game could crash your browser, or read the passwords stored in it.
            </>
          }
          ja={
            <>
              「CPUのしくみ」のマルチタスクのレッスンで見たように、コンピュータはたくさんのプログラムを同時に動かしていて、どれも1つのRAMを分け合っています。もし、どのプログラムも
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
              So every address a program uses is a <strong>virtual address</strong>. The operating system gives each
              program its own <strong>page table</strong>, a table that maps virtual addresses to physical ones. Each
              entry in the page table covers a range of addresses called a <strong>page</strong>. On a typical PC a page
              is 4 KB, which is 4,096 bytes, and RAM is divided into <strong>frames</strong> of the same size.
            </>
          }
          ja={
            <>
              そこで、プログラムが使うアドレスはすべて<strong>仮想アドレス</strong>
              になっています。OSは、プログラムごとに専用の<strong>ページテーブル</strong>
              を用意します。これは、仮想アドレスを物理アドレスに対応させる表です。ページテーブルの1つの項目は、<strong>ページ</strong>
              と呼ばれるひと続きのアドレスに対応します。ふつうのPCでは、1ページは4KB、つまり4,096バイトです。RAMも同じ大きさの
              <strong>フレーム</strong>に区切られています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The CPU translates the address of every memory access by itself. It splits the address into a page number and an{" "}
              <strong>offset</strong>, the position inside the page. It looks up the page in the page table to find the
              frame, and keeps the offset as it is. Since 4,096 is 0x1000 in hex, the last 3 hex digits of an address
              are the offset. In this toy, addresses have 4 hex digits, so the first digit is the page number.
            </>
          }
          ja={
            <>
              CPUは、メモリを読み書きするたびに、自分でアドレスを変換します。まずアドレスを、ページ番号と
              <strong>オフセット</strong>
              、つまりページの中の位置に分けます。次にページテーブルでそのページを探してフレームを見つけ、オフセットはそのまま使います。4,096は16進数で0x1000なので、アドレスの16進数の下3けたがオフセットです。このおもちゃではアドレスが16進数4けたなので、最初の1けたがページ番号になります。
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
                called the TLB, short for translation lookaside buffer. Real page tables are <Term def={GLOSSARY.tree}>trees</Term>. On most 64-bit PCs the tree has 4 levels, so a translation
                that is not in the TLB can need up to 4 extra memory reads.
              </>
            }
            ja={
              <>
                読み書きのたびに表を調べていたら遅くなってしまいます。そこでCPUは、最近使った変換をTLB（トランスレーション・ルックアサイド・バッファ）という小さなキャッシュに覚えておきます。本物のページテーブルは<Term def={GLOSSARY.tree}>木</Term>の形をしています。ほとんどの64ビットのPCでは木が4段なので、TLBにない変換には、余分なメモリの読み出しが最大4回かかります。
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
              A page table entry can also mark a page as not in RAM. Then the CPU pauses the program and hands control
              to the OS. This is a <strong>page fault</strong>. Most page faults are not errors. The OS copies a page of
              the program file from disk into RAM only when the program first uses it. Then it
              writes the new frame into the page table and lets the program try again.
            </>
          }
          ja={
            <>
              ページテーブルには、そのページがRAMにないことも書けます。そのときCPUはプログラムを一時停止して、OSに処理をまかせます。これが
              <strong>ページフォールト</strong>
              です。ほとんどのページフォールトはエラーではありません。OSは、プログラムのファイルのページを、プログラムが初めて使うときにだけ、ディスクからRAMに写します。そして新しいフレームをページテーブルに書き込み、プログラムにもう一度やり直させます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              If the page was never given to the program, the OS has nothing to load. It stops the program with a{" "}
              <strong>segmentation fault</strong>, which Windows calls an access violation. Page 0 is never mapped. A null pointer
              holds address 0, so a program that reads memory through a null pointer crashes right away.
            </>
          }
          ja={
            <>
              そのページが一度もプログラムに割り当てられていなければ、OSには読み込むものがありません。OSは
              <strong>セグメンテーション違反</strong>
              としてプログラムを止めます。Windowsでは、これをアクセス違反と呼びます。ページ0はどこにも対応させません。ヌルポインタはアドレス0を持つので、ヌルポインタを通してメモリを読むプログラムは、すぐに止まります。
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
                one of them causes a page fault, and the OS copies the page back into RAM. A disk is far slower than RAM,
                so a computer that does this often runs slowly.
              </>
            }
            ja={
              <>
                同じしくみを使えば、OSはRAMに入りきらないほどのメモリを使えます。RAMがいっぱいになると、OSはしばらく使われていないページをディスクに移し、ページテーブルに「ディスク」と書き込みます。次にそのページを読み書きするとページフォールトが起き、OSがページをRAMに写し戻します。ディスクはRAMよりずっと遅いので、これを何度もくり返すコンピュータは遅くなります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
