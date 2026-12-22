import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { CrossSection } from "./transistor/CrossSection";
import { Abstraction } from "./transistor/Abstraction";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import "./Transistor.css";

export default function TransistorLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A transistor is a switch with no moving parts. Instead of a finger pushing a lever, a small voltage turns
              it on or off. A CPU is billions of these switches wired together, and the rest of this course is about
              that wiring.
            </>
          }
          ja={
            <>
              トランジスタは、動く部品のないスイッチです。指でレバーを押す代わりに、小さな電圧でONとOFFを切りかえます。CPUはこのスイッチを何十億個もつなぎ合わせたもので、このコースの残りはすべて、そのつなぎ方の話です。
            </>
          }
        />
      </p>

      <h2>
        <T en="Inside a transistor" ja="トランジスタの中身" />
      </h2>
      <p>
        <T
          en={
            <>
              The kind used in CPUs is called a MOSFET, short for metal-oxide-semiconductor field-effect transistor. The
              name lists its layers from top to bottom. Here is a slice through one:
            </>
          }
          ja={
            <>
              CPUで使われているのは、MOSFETという種類です。MOSは金属（Metal）・酸化膜（Oxide）・半導体（Semiconductor）の頭文字で、上から下へ順に層の名前を並べたものです。FETは電界効果トランジスタ（Field-Effect
              Transistor）の略です。1つを切った断面を見てみましょう。
            </>
          }
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>Source and drain.</strong> Two islands of n-type silicon, packed with free electrons. Electrons
                enter at the source and leave at the drain.
              </>
            }
            ja={
              <>
                <strong>ソースとドレイン。</strong>
                n型シリコンでできた2つの島で、自由電子がたくさんあります。電子はソースから入り、ドレインから出ていきます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Substrate.</strong> The p-type silicon base the transistor is built on. It has holes but almost
                no free electrons, so it blocks the path between the islands.
              </>
            }
            ja={
              <>
                <strong>基板。</strong>
                トランジスタを作る土台となるp型シリコンです。正孔はありますが自由電子はほとんどないので、2つの島の間の道をふさいでいます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Gate.</strong> A conductor on top, wired to a control voltage. That voltage turns the
                transistor on or off.
              </>
            }
            ja={
              <>
                <strong>ゲート。</strong>
                いちばん上にある導体で、制御用の電圧につながっています。この電圧で、トランジスタをONにしたりOFFにしたりします。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Oxide.</strong> A layer of glass-like insulator, only a few atoms thick, that keeps the gate
                from touching the silicon.
              </>
            }
            ja={
              <>
                <strong>酸化膜。</strong>
                原子数個分の厚さしかない、ガラスのような絶縁体の層です。ゲートがシリコンに触れないようにしています。
              </>
            }
          />
        </li>
      </ul>
      <p>
        <T
          en={
            <>
              Put a positive voltage on the gate and it pulls electrons toward it. They can't cross the oxide, so they
              pile up in a thin layer just underneath. That layer is the <strong>channel</strong>, a path of electrons
              that connects the source to the drain. Take the voltage away and the channel disappears.
            </>
          }
          ja={
            <>
              ゲートにプラスの電圧をかけると、電子がゲートのほうへ引き寄せられます。電子は酸化膜を通り抜けられないので、そのすぐ下に薄い層になってたまります。この層が
              <strong>チャネル</strong>
              で、ソースとドレインをつなぐ電子の通り道です。電圧をなくすと、チャネルは消えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A MOSFET, sliced open", ja: "MOSFETを切って中を見る" }}
        hint={{
          en: "Drag the gate voltage up past the threshold, or press the button to flip the switch.",
          ja: "ゲート電圧をしきい値電圧より上まで動かすか、ボタンを押してスイッチを切りかえてみましょう。",
        }}
      >
        <CrossSection />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of a faucet. The gate is the handle, the electrons are the water, the source is the pipe from the
                water main, and the drain is the spout. A small turn of the handle controls a big flow. In a CPU, the
                handle is almost always turned all the way on or all the way off.
              </>
            }
            ja={
              <>
                水道の蛇口を思い浮かべてください。ゲートはハンドル、電子は水、ソースは水道管、ドレインは水の出口です。ハンドルを少し回すだけで、大きな水の流れを操れます。CPUの中では、ハンドルはほぼいつも全開か全閉のどちらかです。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["first-transistor", "discrete-transistors", "transistor-die"]} />

      <h2>
        <T en="From picture to switch" ja="絵からスイッチへ" />
      </h2>
      <p>
        <T
          en={
            <>
              Engineers don't draw atoms every time. They draw a symbol, and once they trust it, they treat the
              transistor as a plain switch that the gate opens and closes. Each view below hides more detail, but the
              behavior stays the same. Gate 1 lets current through, and gate 0 blocks it.
            </>
          }
          ja={
            <>
              エンジニアは毎回原子を描いたりはしません。代わりに記号を描きます。そして記号を信頼できるようになったら、トランジスタを「ゲートで開け閉めするただのスイッチ」として扱います。下の図は進むごとに細かい部分を隠していきますが、動きは変わりません。ゲートが1なら電流が通り、0なら止まります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Three ways to see one transistor", ja: "1つのトランジスタの3つの見方" }}
        hint={{
          en: "Flip the gate bit, then simplify the picture. The behavior never changes.",
          ja: "ゲートのビットを切りかえてから、図を簡単にしていきましょう。動きはまったく変わりません。",
        }}
      >
        <Abstraction />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                This is <strong>abstraction</strong>, one of the most useful ideas in computer science. Once you know
                what something does, you can stop thinking about how it works inside. From the next lesson on, a
                transistor is just a switch.
              </>
            }
            ja={
              <>
                これが<strong>抽象化</strong>
                です。コンピュータサイエンスでいちばん役に立つ考え方の一つです。あるものが何をするかがわかれば、中でどう動いているかは考えなくてよくなります。次のレッスンからは、トランジスタはただのスイッチです。
              </>
            }
          />
        </p>
      </Callout>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A laptop CPU holds tens of billions of transistors, and the busiest ones flip billions of times every
                second. One flip takes less than a billionth of a second.
              </>
            }
            ja={
              <>
                ノートパソコンのCPUには数百億個のトランジスタがあり、いちばん忙しいものは1秒間に何十億回も切りかわります。1回の切りかえにかかる時間は、10億分の1秒にもなりません。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
