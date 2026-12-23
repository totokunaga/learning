import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { Leaks } from "./heap/Leaks";
import { MallocFree } from "./heap/MallocFree";
import "./Heap.css";

export default function HeapLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The stack is easy to use, but it has two limits. Everything in a frame is gone when the function returns.
              The whole stack is also small, only a few megabytes. Sometimes a program needs memory that stays after a call
              returns, or more memory than the stack has, such as room for a large photo. For that, it gets memory from the{" "}
              <strong>heap</strong>.
            </>
          }
          ja={
            <>
              スタックは手軽に使えますが、2つの限界があります。関数が戻ると、フレームの中身はなくなります。また、スタック全体も数MBほどしかありません。でもプログラムには、関数の呼び出しが終わっても残るメモリが必要なことがあります。大きな写真を入れる場所のように、スタックより多くのメモリが必要なこともあります。そんなときは、
              <strong>ヒープ</strong>からメモリをもらいます。
            </>
          }
        />
      </p>

      <h2>
        <T en="malloc and free" ja="malloc と free" />
      </h2>
      <p>
        <T
          en={
            <>
              <code>malloc(n)</code> finds <code>n</code> free bytes on the heap, marks them as used, and returns their
              address. The program keeps that address in a <strong>pointer</strong>, a variable that holds an address. The <strong>block</strong> stays reserved until you
              pass the pointer to <code>free</code>. The toy heap below has 64 bytes and uses <em>first fit</em>. malloc
              takes the first hole that is big enough. A hole is a run of free bytes. If the hole is bigger than needed, malloc splits it, and the
              rest stays free. When free gives back a block next to a free hole, the two merge into one.
            </>
          }
          ja={
            <>
              <code>malloc(n)</code> は、ヒープの中から空いている <code>n</code>{" "}
              バイトを探し、使用中の印をつけて、そのアドレスを返します。プログラムは、このアドレスを<strong>ポインタ</strong>
              にしまいます。ポインタとは、アドレスを入れておく変数です。確保した<strong>ブロック</strong>は、そのポインタを <code>free</code>{" "}
              に渡すまで予約されたままです。下のおもちゃのヒープは64バイトで、<em>ファーストフィット</em>
              という方法を使います。malloc は、十分に大きい穴のうち、最初に見つかったものを使います。穴とは、空いているバイトのひと続きのことです。穴が必要より大きければ、malloc
              はそれを分けて、残りを空きのままにします。free が空きの穴のとなりのブロックを返すと、2つはつながって1つの穴になります。
            </>
          }
        />
      </p>
      <MallocFree />
      <p>
        <T
          en={
            <>
              After you press "Fragment the heap", half the heap is free, but in two separate 16-byte holes. A block must be
              one unbroken run of bytes, so <code>malloc(24)</code> fails. This is called{" "}
              <strong>fragmentation</strong>. Freeing <code>b</code> joins the holes into one 48-byte hole, and{" "}
              <code>malloc(24)</code> works again.
            </>
          }
          ja={
            <>
              「ヒープを断片化する」のあと、ヒープの半分は空いていますが、16バイトの穴2つに分かれています。ブロックは切れ目のない1つながりのバイトでなければならないので、
              <code>malloc(24)</code> は失敗します。これを<strong>断片化</strong>（フラグメンテーション）と呼びます。
              <code>b</code> を解放すると穴がつながって48バイトの穴になり、<code>malloc(24)</code> がまた成功します。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Real <Term def={GLOSSARY.allocator}>allocators</Term> keep a few bytes of bookkeeping, such as the block's size, next to each block. They also
                round sizes up. When the heap runs out, malloc asks the operating system for more pages. It returns NULL, the null pointer from the virtual memory lesson,
                only if it cannot get them.
              </>
            }
            ja={
              <>
                本物の<Term def={GLOSSARY.allocator}>メモリアロケータ</Term>（メモリを確保するしくみ）は、ブロックの大きさなどの管理用の情報を、それぞれのブロックのとなりに数バイト置いています。大きさも切りのよい数に切り上げます。ヒープが足りなくなると、malloc
                はOSにページを追加してもらいます。追加できなかったときだけ、NULL（仮想メモリのレッスンで見たヌルポインタ）を返します。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Leaks and garbage collection" ja="リークとガベージコレクション" />
      </h2>
      <p>
        <T
          en={
            <>
              Nothing frees a heap block until the program calls <code>free</code>. If the
              program overwrites the last pointer to a block, it can never free that block. This is a{" "}
              <strong>memory leak</strong>. One leak costs a few bytes. A leak inside a loop happens again on every pass. A
              program that runs for weeks, like a web server, can slowly use up all its memory that way.
            </>
          }
          ja={
            <>
              プログラムが <code>free</code>{" "}
              を呼ぶまで、ヒープのブロックを解放するものは何もありません。あるブロックを指す最後のポインタを上書きしてしまうと、プログラムはそのブロックを二度と解放できません。これが
              <strong>メモリリーク</strong>
              です。1回のリークなら数バイトで済みます。でも、ループの中のリークは、ループが回るたびに起きます。Webサーバーのように何週間も動き続けるプログラムは、こうして少しずつメモリを使い切ってしまうことがあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Languages such as Java and JavaScript have a <strong>garbage collector</strong> instead. It finds
              the blocks that no variable can reach and frees them for you. One classic way is <em>mark and sweep</em>.
              The end of the demo below shows it.
            </>
          }
          ja={
            <>
              JavaやJavaScriptなどの言語には、代わりに<strong>ガベージコレクタ</strong>
              があります。ガベージコレクタは、どの変数からもたどり着けないブロックを見つけて、自動で解放します。昔からある方法の1つが
              <em>マーク・アンド・スイープ</em>です。下のデモの最後で、この方法を見ることができます。
            </>
          }
        />
      </p>
      <Leaks />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                John McCarthy invented garbage collection around 1959 for the language Lisp. More than 60 years later, C
                still has none, so in C every <code>malloc</code> needs a matching <code>free</code>.
              </>
            }
            ja={
              <>
                ガベージコレクションは、1959年ごろにジョン・マッカーシーが、Lispという言語のために発明しました。それから60年以上たった今も、C言語にはガベージコレクションがありません。だからC言語では、
                <code>malloc</code> 1回ごとに、対になる <code>free</code> が1回必要です。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
