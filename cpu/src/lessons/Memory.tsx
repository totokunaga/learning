import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { CacheDemo } from "./memory/CacheDemo";
import { FetchRace } from "./memory/FetchRace";
import { Latch } from "./memory/Latch";
import { Register } from "./memory/Register";

export default function MemoryLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Every gate so far has no memory. Its output depends only on its inputs <em>right now</em>. Let go of the
              input and the answer is gone. But a CPU has to remember things, like the number it just added or where it
              is in your program. How can wires and switches store a bit?
            </>
          }
          ja={
            <>
              ここまでのゲートには記憶がありません。出力は<em>いまこの瞬間</em>
              の入力だけで決まります。入力をやめれば、答えも消えてしまいます。でもCPUは、さっき足した数や、プログラムのどこを実行しているかなど、いろいろなことを覚えておく必要があります。配線とスイッチだけで、どうやってビットを記憶できるのでしょう？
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
              Feed a gate's output back into its own input. Below, Q comes out of the AND gate and loops back into the OR
              gate. Once Q is 1, the OR keeps seeing a 1, so it keeps outputting 1, so Q stays 1. The circuit holds itself
              on. This is called a <strong>latch</strong>, and it has two buttons: <strong>Set</strong> stores a 1 and{" "}
              <strong>Reset</strong> stores a 0.
            </>
          }
          ja={
            <>
              ゲートの出力を、自分自身の入力に戻してみましょう。下の回路では、ANDゲートから出たQが、ぐるっと回ってORゲートに戻っています。Qが一度1になると、ORには1が入り続けるので、ORは1を出し続けます。だからQも1のままです。回路が自分で自分をONに保っているのです。この回路を
              <strong>ラッチ</strong>と呼びます。ボタンは2つあり、<strong>セット</strong>で1を、
              <strong>リセット</strong>で0を記憶します。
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
                ビットは、どこか1つの部品にしまわれているわけではありません。ループをぐるぐる回っている信号そのものがビットなのです。電源を切るとループは止まります。だからこの種類のメモリは、コンピュータの電源を切るとすべて消えてしまいます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["core-memory-plane"]} />

      <h2>
        <T en="From one bit to a register" ja="1ビットからレジスタへ" />
      </h2>
      <p>
        <T
          en={
            <>
              A CPU adds a clock to the latch. The result is a <strong>flip-flop</strong>. It has one data input, called
              D, and it copies that input only at the instant the clock ticks. The rest of the time it ignores the input
              and holds what it has. Put 8, 32, or 64 flip-flops side by side and you get a <strong>register</strong>, a
              tiny named storage slot inside the CPU that holds one number. A modern core has a few dozen of them.
            </>
          }
          ja={
            <>
              CPUでは、ラッチにクロックを組み合わせます。こうしてできるのが<strong>フリップフロップ</strong>
              です。フリップフロップにはDと呼ばれるデータ入力が1つあり、クロックが刻んだ瞬間にだけ、その入力を写し取ります。それ以外のときは入力を無視して、持っている値を保ちます。フリップフロップを8個、32個、64個と横に並べると
              <strong>レジスタ</strong>
              になります。レジスタは、CPUの中にある名前つきの小さな保管場所で、数を1つ持てます。最近のコアには、レジスタが数十個あります。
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
              Registers are the fastest memory, but there are only a few dozen of them. Your programs need billions of
              bytes, so computers use layers of memory: small and fast close to the core, big and slow further away. Main
              memory is called <strong>RAM</strong>. The small, fast layers between the core and RAM are called{" "}
              <strong>caches</strong>. The time to get a value is measured in clock <strong>cycles</strong>.
            </>
          }
          ja={
            <>
              レジスタはいちばん速いメモリですが、数十個しかありません。プログラムには何十億バイトものメモリが必要です。そこでコンピュータは、メモリを何層にも重ねて使います。コアの近くには小さくて速いメモリを、遠くには大きくて遅いメモリを置くのです。メインメモリは
              <strong>RAM</strong>と呼ばれます。コアとRAMの間にある、小さくて速い層は<strong>キャッシュ</strong>
              と呼ばれます。値を取ってくるまでの時間は、クロックの<strong>サイクル</strong>数で数えます。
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
                the bookshelf, L3 the storeroom down the hall. RAM is a trip to the library across town. The SSD is like
                ordering a book from a library in another city. If grabbing the note takes 1 second, the trip across
                town takes about 2 minutes, and the book from another city takes more than a day.
              </>
            }
            ja={
              <>
                宿題をしているところを想像してください。レジスタは、もう机の上にあるメモです。L1は机の引き出し、L2は本棚、L3は廊下の先の物置です。RAMは、町の反対側にある図書館まで出かけるようなものです。SSDは、別の町の図書館から本を取り寄せるようなものです。机のメモを手に取るのに1秒かかるとすると、町の反対側までは約2分、別の町からの本は1日以上かかります。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["ddr5-ram-stick", "m2-ssd-flash"]} />

      <h2>
        <T en="Why caches work" ja="キャッシュが役に立つわけ" />
      </h2>
      <p>
        <T
          en={
            <>
              When the CPU needs something from RAM, it keeps a copy in the cache on the way back. If the program asks
              for the same thing again soon, the cache returns the copy in a few cycles. That is a{" "}
              <strong>cache hit</strong>. If it isn't there, the CPU has to wait for RAM. That is a{" "}
              <strong>cache miss</strong>. Programs reuse the same data all the time, for example in a loop that goes
              over a list, so most loads end up as hits.
            </>
          }
          ja={
            <>
              CPUはRAMからデータを取ってくるとき、帰り道でそのコピーをキャッシュに置いておきます。プログラムがすぐにまた同じデータを求めたら、キャッシュが数サイクルでコピーを返します。これが
              <strong>キャッシュヒット</strong>
              です。キャッシュになければ、CPUはRAMを待つしかありません。これが<strong>キャッシュミス</strong>
              です。プログラムは同じデータを何度も使います。たとえば、リストを順番に処理するループがそうです。なので、ほとんどの読み込みはヒットになります。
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
