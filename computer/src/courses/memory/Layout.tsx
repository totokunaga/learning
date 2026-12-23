import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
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
              In the last lesson, every program got its own set of virtual addresses, called its address space. That space is huge, 128 TB on most 64-bit PCs, and a program uses
              only a few parts of it. Each part holds one kind of thing. Once you know which part holds what, you can look
              at a line of C and say where its bytes will be.
            </>
          }
          ja={
            <>
              前のレッスンで、どのプログラムも自分専用の仮想アドレスを持つことを学びました。この仮想アドレスの範囲全体を、アドレス空間と呼びます。アドレス空間はとても広く、64ビットのPCの多くでは128 TBあります。プログラムが使うのはそのうちのいくつかの部分だけです。部分ごとに、入れるものの種類が決まっています。どの部分に何が入るかがわかれば、C言語の1行を見て、そのバイトがどこに置かれるかを言えるようになります。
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
                <strong>text</strong>: the <Term def={GLOSSARY.machineCode}>machine code</Term> of every <Term def={GLOSSARY.function}>function</Term>, plus constants such as <Term def={GLOSSARY.stringLiteral}>string literals</Term>.
                The text segment is read-only. Real programs often keep constants in a separate read-only part next to
                the code.
              </>
            }
            ja={
              <>
                <strong>テキスト</strong>：すべての<Term def={GLOSSARY.function}>関数</Term>の<Term def={GLOSSARY.machineCode}>機械語</Term>と、<Term def={GLOSSARY.stringLiteral}>文字列リテラル</Term>などの定数です。テキストセグメントは読み取り専用です。本物のプログラムでは、定数をコードのとなりにある別の読み取り専用の部分に置くことがよくあります。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>data</strong>: <Term def={GLOSSARY.globalVariable}>global variables</Term> that have a starting value, like <code>int count = 5;</code>.
              </>
            }
            ja={
              <>
                <strong>データ</strong>：<code>int count = 5;</code> のように、初期値のある<Term def={GLOSSARY.globalVariable}>グローバル変数</Term>です。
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
                <strong>heap</strong>: blocks the program asks for with <Term def={GLOSSARY.malloc}><code>malloc</code></Term>. It grows toward higher addresses.
              </>
            }
            ja={
              <>
                <strong>ヒープ</strong>：プログラムが <Term def={GLOSSARY.malloc}><code>malloc</code></Term> で頼んだブロックです。上に向かって伸びます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>stack</strong>: the <Term def={GLOSSARY.localVariable}>local variables</Term> of each function call. Each call gets its own
                block of the stack, called a <strong>stack frame</strong>. It is not the frame of RAM from the last
                lesson. The stack starts near the top and grows down.
              </>
            }
            ja={
              <>
                <strong>スタック</strong>：関数を呼ぶたびに使う<Term def={GLOSSARY.localVariable}>ローカル変数</Term>です。呼び出しごとに、スタックの中に専用の場所ができます。これを<strong>スタックフレーム</strong>と呼びます。前のレッスンのRAMのフレームとは別のものです。スタックはいちばん上のあたりから始まり、下に向かって伸びます。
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
                If you added the line <code>name[0] = 'B';</code>, which changes <code>name[0]</code>, the first letter of{" "}
                <code>"Ada"</code>, to B, the program would usually crash on Linux
                with a segmentation fault. <code>"Ada"</code> is in read-only memory, so the write fails, and the
                operating system stops the program.
              </>
            }
            ja={
              <>
                <code>"Ada"</code> の最初の文字 <code>name[0]</code> をBに変える <code>name[0] = 'B';</code> という1行を足すと、Linuxでは、たいていセグメンテーション違反で止まります。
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
              A program starts out as a file on the disk. When you run it, the operating system makes a new <Term def={GLOSSARY.process}>process</Term> with
              an empty address space. Then a part of the operating system called the{" "}
              <strong>loader</strong> fills in the address space. The file holds a header and a few parts called <strong>sections</strong>. The loader copies each section
              into the matching segment of the memory map, and then sets up the segments the file does not contain.
            </>
          }
          ja={
            <>
              プログラムは、最初はディスクの上のファイルです。実行すると、OSは空っぽのアドレス空間を持つ新しい<Term def={GLOSSARY.process}>プロセス</Term>を作ります。それから、
              <strong>ローダ</strong>
              と呼ばれるOSの一部が、そのアドレス空間の中身を埋めていきます。ファイルには、ヘッダと、<strong>セクション</strong>と呼ばれるいくつかの部分が入っています。ローダは、各セクションをメモリマップの対応するセグメントに写します。そのあとで、ファイルに入っていないセグメントを用意します。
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
              <code>int big[1000000];</code> adds 1,000,000 ints × 4 bytes = 4 MB to BSS, but the program file stays
              almost the same size.
            </>
          }
          ja={
            <>
              BSSだけはほかと違います。中身がすべて0なので、ファイルにはその大きさしか入っていません。
              <code>int big[1000000];</code>
              というグローバル変数を足すと、BSSは1,000,000個 × 4バイト = 4 MB大きくなりますが、プログラムのファイルの大きさはほとんど変わりません。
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
