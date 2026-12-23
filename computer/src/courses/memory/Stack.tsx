import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { CallStack } from "./stack/CallStack";
import { Recursion } from "./stack/Recursion";
import "./Stack.css";

export default function StackLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Every time a function runs, it needs a place for its local variables. It also needs to store where to go back
              to when it is done. It gets both on the <strong>stack</strong>, the segment at the top of the memory
              map. Nobody has to ask for stack memory or give it back. Calling a function takes some, and returning gives
              it back.
            </>
          }
          ja={
            <>
              関数が動くときには、ローカル変数を置く場所が必要です。終わったときにどこへ戻ればよいかを、記録しておく必要もあります。この2つは、メモリマップのいちばん上にあるセグメント、
              <strong>スタック</strong>
              に置かれます。スタックのメモリは、わざわざ頼んだり返したりする必要がありません。関数を呼べば使われ、関数が戻れば返されます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Frames" ja="フレーム" />
      </h2>
      <p>
        <T
          en={
            <>
              Each call <strong>pushes</strong> a <strong>stack frame</strong>, which has nothing to do with the frames
              of RAM in the virtual memory lesson. The stack frame holds the{" "}
              <strong>return address</strong>, which is the spot in the caller to go back to, and the function's{" "}
              <Term def={GLOSSARY.parameter}>parameters</Term> and local variables. A CPU register called the{" "}
              <strong>stack pointer</strong>, or SP, holds the address of the newest end of the stack, the lowest
              address in use. Pushing a frame moves SP down. The <Term def={GLOSSARY.compiler}>compiler</Term> often
              keeps a few of the variables in CPU registers instead of the frame.
            </>
          }
          ja={
            <>
              関数を呼ぶたびに、<strong>スタックフレーム</strong>が1つ<strong>プッシュ</strong>
              されます。スタックフレームは、仮想メモリのレッスンに出てきたRAMのフレームとは別のものです。スタックフレームには、<strong>戻りアドレス</strong>
              と、その関数の<Term def={GLOSSARY.parameter}>引数</Term>とローカル変数が入ります。戻りアドレスとは、呼んだ側のどこに戻るかを示すアドレスです。CPUには
              <strong>スタックポインタ</strong>
              （SP）というレジスタがあり、スタックのいちばん新しい端、つまり使っている中でいちばん小さいアドレスを持っています。フレームをプッシュすると、SPは下へ動きます。なお、<Term def={GLOSSARY.compiler}>コンパイラ</Term>は、変数のいくつかを、フレームではなくCPUのレジスタに置くこともよくあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              When the function returns, the CPU jumps back to the return address and SP moves back up. That is called{" "}
              <strong>popping</strong> the frame. The frame pushed last is always the first one popped, like the top
              plate in the photos below. But in memory the pile hangs upside down. The newest frame is at the bottom, at
              the lowest address, and SP points to it.
            </>
          }
          ja={
            <>
              関数が戻ると、CPUは戻りアドレスへジャンプし、SPは上へ戻ります。これを、フレームの
              <strong>ポップ</strong>
              と呼びます。下の写真のいちばん上の皿と同じように、最後にプッシュしたフレームが、いつも最初にポップされます。ただし、メモリの中では、この山は上下さかさまです。いちばん新しいフレームが、いちばん下の小さいアドレスにあり、SPがそこを指しています。
            </>
          }
        />
      </p>
      <CallStack />
      <RealPhotos ids={["dinner-plate-stack", "sushi-plate-stack"]} title={{ en: "Last in, first out", ja: "後入れ先出し" }} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Returning does not erase anything. The old values stay in RAM until the next call writes its frame over
                them. That is why a C function must never return the address of one of its local variables. The caller
                would get a pointer into a frame that is already gone.
              </>
            }
            ja={
              <>
                関数が戻っても、何かが消されるわけではありません。古い値は、次の呼び出しがその上にフレームを書き込むまでRAMに残っています。だから、C言語の関数は、自分のローカル変数のアドレスを返してはいけません。呼んだ側は、もう存在しないフレームを指すポインタを受け取ることになるからです。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Recursion" ja="再帰" />
      </h2>
      <p>
        <T
          en={
            <>
              A function can call itself. That is called <strong>recursion</strong>. Each call gets its own frame, so
              each one has its own <code>n</code>. The function <code>fact</code> computes the <strong>factorial</strong> of <code>n</code>, every whole number from <code>n</code> down to 1 multiplied together. For n = 4, that is 4 × 3 × 2 × 1 = 24. <code>fact(4)</code> calls <code>fact(3)</code>, which calls{" "}
              <code>fact(2)</code>, down to <code>fact(1)</code>. <code>fact(1)</code> returns 1 without calling
              anything, because of the line <code>if (n &lt;= 1) return 1;</code>. That line is the{" "}
              <strong>base case</strong>. Then the frames pop from the bottom up, and each
              one multiplies and returns: 1, 2, 6, 24.
            </>
          }
          ja={
            <>
              関数は、自分自身を呼ぶこともできます。これを<strong>再帰</strong>
              と言います。呼び出しごとにフレームができるので、それぞれが自分専用の <code>n</code> を持ちます。関数 <code>fact</code> は、<code>n</code> の<strong>階乗</strong>を計算します。階乗とは、<code>n</code> から1までの整数をすべてかけた数です。n = 4 なら、4 × 3 × 2 × 1 = 24 です。
              <code>fact(4)</code> が <code>fact(3)</code> を呼び、<code>fact(3)</code> が <code>fact(2)</code>{" "}
              を呼び、と続いて <code>fact(1)</code> まで来ます。<code>fact(1)</code>{" "}
              は、<code>if (n &lt;= 1) return 1;</code> という行があるので、何も呼ばずに1を返します。この行を
              <strong>終了条件</strong>と呼びます。そのあと、フレームは下から順にポップされ、それぞれがかけ算をして値を返します。1、2、6、24です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The stack has a size limit. Below it, the operating system leaves a <strong>guard</strong>, memory the program may not use. If calls
              keep adding frames, the next frame overlaps that memory and the program crashes. That is a{" "}
              <strong>stack overflow</strong>. A missing base case is the usual cause, because then the function calls
              itself forever.
            </>
          }
          ja={
            <>
              スタックには大きさの上限があります。その下には、プログラムが使ってはいけないメモリをOSが置いています。これを<strong>ガード</strong>と呼びます。呼び出しのたびにフレームが増え続けると、次のフレームがそのメモリに重なり、プログラムが止まります。これが
              <strong>スタックオーバーフロー</strong>
              です。よくある原因は、終了条件を書き忘れることです。そうすると、関数は自分自身を永遠に呼び続けます。
            </>
          }
        />
      </p>
      <Recursion />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                On Linux, the stack of a program's main thread is usually limited to 8 MB. A frame of{" "}
                <code>fact</code> takes a few dozen bytes, so it would take more than a hundred thousand calls to fill it.
                Our toy stack has room for only 8 frames, main's and seven of fact's, so you can watch it overflow. The question and answer site Stack
                Overflow is named after this crash.
              </>
            }
            ja={
              <>
                Linuxでは、プログラムのメインスレッドのスタックは、ふつう8 MBまでに制限されています。<code>fact</code>{" "}
                のフレームは数十バイトなので、いっぱいにするには10万回を超える呼び出しが必要です。このおもちゃのスタックには、main のフレームと fact のフレーム7個分、合わせて8個分の場所しかないので、オーバーフローするようすを見ることができます。プログラミングの質問サイト「Stack
                Overflow」の名前は、この現象から来ています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
