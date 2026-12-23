import { MotionConfig } from "motion/react";
import { Callout } from "../../components/ui";
import { T } from "../../i18n";
import { Loader } from "./layout/Loader";
import { WhereItLives } from "./layout/WhereItLives";
import "./Layout.css";

export default function LayoutLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In the last lesson, every program got its own virtual address space. That space is huge, and a program uses
              only a few parts of it. Each part holds one kind of thing. Once you know which part holds what, you can look
              at a line of C and say where its bytes will be.
            </>
          }
          ja={
            <>
              前のレッスンで、どのプログラムも自分専用の仮想アドレス空間を持つことを学びました。この空間はとても広く、プログラムが使うのはそのうちのいくつかの部分だけです。部分ごとに、入れるものの種類が決まっています。どの部分に何が入るかがわかれば、C言語の1行を見て、そのバイトがどこに置かれるかを言えるようになります。
            </>
          }
        />
      </p>

      <h2>
        <T en="Five segments" ja="5つのセグメント" />
      </h2>
      <p>
        <T
          en={
            <>
              The parts are called <strong>segments</strong>. From the lowest address up, they are:
            </>
          }
          ja={
            <>
              この部分を<strong>セグメント</strong>と呼びます。アドレスの小さいほうから順に、次のとおりです。
            </>
          }
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>text</strong>: the machine code of every function, plus constants such as string literals.
                Machine code is a program's instructions stored as binary numbers, as in the CPU part's fetch, decode,
                execute lesson. The text segment is read-only.
              </>
            }
            ja={
              <>
                <strong>テキスト</strong>：すべての関数の機械語と、文字列リテラルなどの定数です。機械語とは、「CPUのしくみ」の「フェッチ、デコード、実行」のレッスンで見たように、2進数で表した命令のことです。テキストセグメントは読み取り専用です。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>data</strong>: global variables that have a starting value, like <code>int count = 5;</code>.
              </>
            }
            ja={
              <>
                <strong>データ</strong>：<code>int count = 5;</code> のように、初期値のあるグローバル変数です。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>BSS</strong>: global variables that start at zero, like <code>int total;</code>.
              </>
            }
            ja={
              <>
                <strong>BSS</strong>：<code>int total;</code> のように、0から始まるグローバル変数です。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>heap</strong>: blocks the program asks for with <code>malloc</code>. It grows up.
              </>
            }
            ja={
              <>
                <strong>ヒープ</strong>：プログラムが <code>malloc</code> で頼んだブロックです。上に向かって伸びます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>stack</strong>: the local variables of each function call. It starts near the top and grows
                down.
              </>
            }
            ja={
              <>
                <strong>スタック</strong>：関数を呼ぶたびに使うローカル変数です。いちばん上のあたりから始まり、下に向かって伸びます。
              </>
            }
          />
        </li>
      </ul>
      <p>
        <T
          en={
            <>
              Text, data, and BSS keep the same size the whole time the program runs. The heap and the stack change
              size, and nobody can tell in advance how big they will get. So they start far apart and grow toward each
              other.
            </>
          }
          ja={
            <>
              テキスト、データ、BSSの大きさは、プログラムの実行中ずっと変わりません。ヒープとスタックは大きさが変わり、どこまで大きくなるかは前もってわかりません。そこで、2つは遠く離れた場所から始まり、おたがいに向かって伸びていきます。
            </>
          }
        />
      </p>
      <WhereItLives />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Add the line <code>name[0] = 'B';</code> to the program and run it. On Linux it usually crashes
                with a segmentation fault. <code>"Ada"</code> is in read-only memory, so the write fails, and the
                operating system stops the program.
              </>
            }
            ja={
              <>
                このプログラムに <code>name[0] = 'B';</code> という1行を足して実行してみましょう。Linuxでは、たいていセグメンテーション違反で止まります。
                <code>"Ada"</code> は読み取り専用のメモリにあるので、書き込みが失敗し、OSがプログラムを止めます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Loading a program" ja="プログラムを読み込む" />
      </h2>
      <p>
        <T
          en={
            <>
              A program starts out as a file on the disk. When you run it, the operating system makes a new process with
              an empty address space. A process is a running program, like each of the programs that shared a core in
              the CPU part's multitasking lesson. Then a part of the operating system called the{" "}
              <strong>loader</strong> fills in the address space. The file has a header and a few sections. The loader copies each section to its segment, and then sets
              up the parts the file does not contain.
            </>
          }
          ja={
            <>
              プログラムは、最初はディスクの上のファイルです。実行すると、OSは空っぽのアドレス空間を持つ新しいプロセスを作ります。プロセスとは実行中のプログラムのことで、「CPUのしくみ」のマルチタスクのレッスンで1つのコアを分け合っていたプログラムの1つ1つがそうです。それから、
              <strong>ローダ</strong>
              と呼ばれるOSの一部が、そのアドレス空間の中身を埋めていきます。ファイルには、ヘッダといくつかのセクションが入っています。ローダは、それぞれのセクションを対応するセグメントに写し、そのあとでファイルに入っていない部分を用意します。
            </>
          }
        />
      </p>
      <Loader />
      <p>
        <T
          en={
            <>
              BSS is different. Its bytes are all zero, so the file stores only its size. A global{" "}
              <code>int big[1000000];</code> adds 4 MB to BSS, but the program file stays almost the same size.
            </>
          }
          ja={
            <>
              BSSだけはほかと違います。中身がすべて0なので、ファイルにはその大きさしか入っていません。
              <code>int big[1000000];</code>
              というグローバル変数を足すと、BSSは4MB大きくなりますが、プログラムのファイルの大きさはほとんど変わりません。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A real loader does not copy the whole file up front the way this demo does. It only records which part
                of the file belongs at which address. The first time the program uses a page, a page fault happens. The
                operating system then reads that page from the file. If a page of code never runs, the operating system
                may never read it from the disk.
              </>
            }
            ja={
              <>
                本物のローダは、このデモのように最初にファイル全体を写したりはしません。ファイルのどの部分をどのアドレスに置くかを記録しておくだけです。プログラムがあるページを初めて使うとき、ページフォールトが起きます。するとOSが、そのページをファイルから読み込みます。一度も実行されないコードのページは、OSがディスクから一度も読まないこともあります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
