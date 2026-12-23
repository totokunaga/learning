import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { CacheDemo } from "./memory/CacheDemo";
import { FetchRace } from "./memory/FetchRace";
import { FlipFlopLab } from "./memory/FlipFlopLab";
import { Latch } from "./memory/Latch";
import { Register } from "./memory/Register";
import "./Memory.css";

export default function MemoryLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The gates so far have no memory. A gate's output depends only on its inputs <em>right now</em>. Switch the
              input back off and the answer is gone. But a CPU has to remember things, like the result it just worked
              out or where it is in your program. How can wires and switches store a bit?
            </>
          }
          ja={
            <>
              ここまでのゲートには記憶がありません。ゲートの出力は<em>いまこの瞬間</em>
              の入力だけで決まります。入力をOFFに戻せば、答えも消えてしまいます。でもCPUは、さっき計算した結果や、プログラムのどこを実行しているかなど、いろいろなことを覚えておく必要があります。配線とスイッチだけで、どうやってビットを記憶できるのでしょう？
            </>
          }
        />
      </p>

      <h2>
        <T en="Storing a bit in a loop" ja="ループでビットを記憶する" />
      </h2>
      <p>
        <T
          en={
            <>
              Feed a circuit's output back into its own input. Below, Q comes out of the AND gate and loops back into the
              OR gate. Once Q is 1, the OR keeps getting that 1 back from the loop. So the OR keeps outputting 1, and Q
              stays 1. The circuit holds itself on. This circuit is called a <strong>latch</strong>, or an SR latch after its two
              inputs. <strong>Set</strong> (S) goes into the OR gate and stores a 1. <strong>Reset</strong> (R) goes
              through a NOT into the AND gate's other input. While R is 1, the AND outputs 0, so the loop breaks and Q
              becomes 0. In one line, Q = (S OR Q) AND NOT R.
            </>
          }
          ja={
            <>
              回路の出力を、その回路自身の入力に戻してみましょう。下の回路では、ANDゲートから出たQが、ぐるっと回ってORゲートに戻っています。Qが一度1になると、ORには1が入り続けるので、ORは1を出し続けます。だからQも1のままです。回路が自分で自分をONに保っています。この回路を
              <strong>ラッチ</strong>と呼びます。2つの入力の頭文字をとって、SRラッチともいいます。<strong>セット</strong>（S）はORゲートに入り、1を記憶させます。
              <strong>リセット</strong>（R）はNOTを通って、ANDのもう1つの入力に入ります。Rが1の間、ANDは0を出すので、ループが切れてQは0になります。式で書くと、Q = (S OR Q) AND NOT R です。
            </>
          }
        />
      </p>
      <Latch />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The bit isn't kept in any one part. The bit is the signal going around the loop. Cut the power and the
                loop stops. That is why this kind of memory loses everything when you turn the computer off.
              </>
            }
            ja={
              <>
                ビットは、どこか1つの部品にしまわれているわけではありません。ループを回っている信号が、ビットそのものです。電源を切るとループは止まります。だからこの種類のメモリは、コンピュータの電源を切るとすべて消えてしまいます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["core-memory-plane"]} />

      <h2>
        <T en="From latch to flip-flop" ja="ラッチからフリップフロップへ" />
      </h2>
      <p>
        <T
          en={
            <>
              Put a NOT gate and two AND gates in front of the latch above, wired so that S = D AND E and R = (NOT D) AND
              E, and you get a <strong>D latch</strong>. While its enable wire E is 1, the latch is open, or{" "}
              <em>transparent</em>, and Q follows the data wire D. While E is 0, both AND gates output 0, and the latch
              holds its bit.
            </>
          }
          ja={
            <>
              上のラッチの前にNOTゲート1個とANDゲート2個を置き、S = D AND E、R = (NOT D) AND E
              となるようにつなぐと、<strong>Dラッチ</strong>
              ができます。イネーブル線Eが1の間、ラッチは開いていて（<em>透過</em>
              状態といいます）、Qはデータ線Dに従います。Eが0の間は、2つのANDゲートがどちらも0を出力するので、ラッチはビットを保ちます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              While E is 1, every change of D gets through, but a CPU needs to keep only the value D had at one instant.
              Here is why. A circuit's output often feeds back into its own input, for example in a counter that adds
              1 to itself on every tick. If the latch stayed open, the new value would loop around and get 1 added
              again and again until E fell. The "Why the edge matters" tab below shows this.
            </>
          }
          ja={
            <>
              Eが1の間は、Dの変化がすべて通り抜けてしまいます。でもCPUに必要なのは、ある一瞬のDの値だけを取っておくことです。
              なぜでしょうか。回路の出力が、自分の入力へ戻ってくることがよくあります。たとえば、ティックごとに自分に1を足すカウンタです。ラッチが開いたままだと、新しい値がぐるっと回って、Eが0になるまで何度も1が足されてしまいます。下の「立ち上がりが大事なわけ」タブで試してみましょう。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A <strong>flip-flop</strong> is two D latches in a row that take turns. While the clock is 0, the first
              latch follows D and the second holds Q. When the clock rises to 1, the first latch freezes the value D had
              at that instant, and the second passes it on to Q. That rise is a tick from Lesson 3, also called the{" "}
              <strong>rising edge</strong>. Q then ignores D until the next rising edge. Call the clock wire CLK. To
              make the latches take turns, the first latch's E gets NOT CLK and the second's gets CLK.
            </>
          }
          ja={
            <>
              <strong>フリップフロップ</strong>
              は、交代で働く2つのDラッチです。クロックが0の間、1つ目のラッチはDに従い、2つ目はQを保ちます。クロックが1に上がると、1つ目はその瞬間のDの値で止まり、2つ目がその値をQへ渡します。この瞬間が、レッスン3で見たティックです。
              <strong>クロックの立ち上がり</strong>
              ともいいます。Qは、次の立ち上がりまでDを無視します。クロックの配線をCLKと呼ぶことにします。2つのラッチを交代で働かせるために、1つ目のラッチのEにはNOT
              CLKを、2つ目のラッチのEにはCLKをつなぎます。
            </>
          }
        />
      </p>
      <FlipFlopLab />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A flip-flop like this is called <strong>edge-triggered</strong>, because it reacts only at the rising
                edge of the clock. Real chips get the same behavior from fewer transistors with a different circuit, so
                the two latches here show the idea, not the exact wiring inside a chip.
              </>
            }
            ja={
              <>
                このように、クロックの立ち上がりのときだけ反応するフリップフロップを<strong>エッジトリガ型</strong>
                と呼びます。本物のチップは、別の回路を使って、もっと少ないトランジスタで同じ動きを実現しています。ここで見た2つのラッチは考え方を示すもので、チップの中の配線そのものではありません。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="From one bit to a register" ja="1ビットからレジスタへ" />
      </h2>
      <p>
        <T
          en={
            <>
              A <strong>register</strong> is a row of flip-flops, usually 8, 32, or 64, that share one clock wire. They
              all store their bits at the same rising edge, so the register never holds half of an old number and half
              of a new one. A modern <Term def={GLOSSARY.core}>core</Term> has a few dozen registers that programs can
              name, and hundreds more hidden inside.
            </>
          }
          ja={
            <>
              <strong>レジスタ</strong>
              は、1本のクロック線を共有するフリップフロップを、8個、32個、64個などと並べたものです。すべてのフリップフロップが同じ立ち上がりでビットを記憶するので、レジスタが古い数の半分と新しい数の半分を混ぜて持つことはありません。最近の<Term def={GLOSSARY.core}>コア</Term>には、プログラムから名前で使えるレジスタが数十個あり、内部にはさらに数百個の隠れたレジスタがあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each bit also has a small <Term def={GLOSSARY.selector}>selector</Term> called a <strong>multiplexer</strong>, and one WRITE wire controls all
              of them. When WRITE is 1, each one passes its input bit to the flip-flop. When WRITE is 0, it passes the flip-flop's own Q back, so a tick stores the
              same bit again.
            </>
          }
          ja={
            <>
              さらに、各ビットには<strong>マルチプレクサ</strong>
              という小さな<Term def={GLOSSARY.selector}>セレクタ</Term>がついていて、1本のWRITE線がすべてのセレクタを切り替えます。WRITEが1のとき、セレクタは入力ビットをフリップフロップへ通します。WRITEが0のときはフリップフロップ自身のQを戻すので、ティックが来ても同じビットがもう一度記憶されるだけです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The registers A, B, PC, and IR in the next lesson are built like this. At each tick, the{" "}
              <Term def={GLOSSARY.controlUnit}>control unit</Term> turns on WRITE only for the register it wants to
              write.
            </>
          }
          ja={
            <>
              次のレッスンに出てくるレジスタA、B、PC、IRも、このしくみでできています。<Term def={GLOSSARY.controlUnit}>制御装置</Term>はティックごとに、書き込みたいレジスタだけWRITEを1にします。
            </>
          }
        />
      </p>
      <Register />
      <RealPhotos ids={["ls273-register-chip"]} />

      <h2>
        <T en="The memory hierarchy" ja="メモリ階層" />
      </h2>
      <p>
        <T
          en={
            <>
              Registers are the fastest memory, but a program can use only a few dozen of them. The programs on a computer need billions of bytes in total,
              where one byte is 8 bits. So computers use layers of memory: small and fast close to the core, big and slow
              farther away. Main memory is called <strong>RAM</strong>. The small, fast layers between the core and RAM
              are called <strong>caches</strong>, named L1, L2, and L3 from nearest to farthest. The time to get a value is counted in clock <strong>cycles</strong>,
              and one cycle is one tick of the clock.
            </>
          }
          ja={
            <>
              レジスタはいちばん速いメモリですが、プログラムが使えるのは数十個だけです。コンピュータで動くプログラムを合わせると、何十億バイト（1バイトは8ビット）ものメモリが必要です。そこでコンピュータは、メモリを何層にも重ねて使います。コアの近くには小さくて速いメモリを、遠くには大きくて遅いメモリを置きます。メインメモリは
              <strong>RAM</strong>と呼ばれます。コアとRAMの間にある、小さくて速い層は<strong>キャッシュ</strong>
              と呼ばれます。キャッシュは、コアに近い順にL1、L2、L3と呼びます。値を取ってくるまでの時間は、クロックの<strong>サイクル</strong>数で数えます。1サイクルは、クロックの1ティックぶんの時間です。
            </>
          }
        />
      </p>
      <FetchRace />
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Picture yourself doing homework. A register is a note already on your desk. L1 is your desk drawer, L2
                the bookshelf, L3 the storeroom down the hall. RAM is a trip to the library across town. The{" "}
                <Term def={GLOSSARY.ssd}>SSD</Term> is like
                ordering a book from a library in another city. If grabbing the note takes 1 second, the trip across
                town takes about 5 minutes, and the book from another city takes more than a day.
              </>
            }
            ja={
              <>
                宿題をしているところを想像してください。レジスタは、もう机の上にあるメモです。L1は机の引き出し、L2は本棚、L3は廊下の先の物置です。RAMは、町の反対側にある図書館まで出かけるようなものです。<Term def={GLOSSARY.ssd}>SSD</Term>は、別の町の図書館から本を取り寄せるようなものです。机のメモを手に取るのに1秒かかるとすると、町の反対側までは約5分、別の町からの本は1日以上かかります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Why caches work" ja="キャッシュが役に立つわけ" />
      </h2>
      <p>
        <T
          en={
            <>
              When the CPU reads a value from RAM, it also keeps a copy in the cache. If the program asks for the same
              value again soon, the cache returns the copy in a few cycles. That is a <strong>cache hit</strong>. If the
              value isn't in the cache, the CPU has to wait for RAM. That is a <strong>cache miss</strong>. Programs
              reuse the same data all the time, for example in a loop that goes over the same list again and again. So
              most reads end up as hits.
            </>
          }
          ja={
            <>
              CPUはRAMから値を読み込むと、そのコピーをキャッシュにも置いておきます。プログラムがすぐにまた同じ値を求めたら、キャッシュが数サイクルでコピーを返します。これが
              <strong>キャッシュヒット</strong>
              です。キャッシュになければ、CPUはRAMを待つしかありません。これが<strong>キャッシュミス</strong>
              です。プログラムは同じデータを何度も使います。たとえば、同じリストをくり返し処理するループがそうです。そのため、ほとんどの読み込みはヒットになります。
            </>
          }
        />
      </p>
      <CacheDemo />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                In real programs, the L1 cache already has what the CPU asks for more than 95% of the time. When the
                cache is full, the usual rule is to throw out whatever was used longest ago, as in the demo above.
              </>
            }
            ja={
              <>
                実際のプログラムでは、CPUが求めるデータの95%以上が、すでにL1キャッシュに入っています。キャッシュがいっぱいになったときは、上のデモと同じように、いちばん長く使われていないものを捨てるのがふつうのやり方です。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["zen4-die-cache"]} />
    </MotionConfig>
  );
}
