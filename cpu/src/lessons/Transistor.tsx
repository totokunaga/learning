import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { CrossSection } from "./transistor/CrossSection";
import { Abstraction } from "./transistor/Abstraction";
import { GateDriver } from "./transistor/GateDriver";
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
              it on or off. A laptop CPU holds tens of billions of these switches wired together, and the busiest ones
              flip billions of times every second. The rest of this course is about that wiring.
            </>
          }
          ja={
            <>
              トランジスタは、動く部品のないスイッチです。指でレバーを押す代わりに、小さな電圧でONとOFFを切りかえます。ノートパソコンのCPUは、このスイッチを数百億個もつなぎ合わせたもので、いちばん忙しいものは1秒間に何十億回も切りかわります。このコースの残りはすべて、そのつなぎ方の話です。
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
      <p>
        <T
          en={
            <>
              Its channel is made of electrons, which carry a negative charge, so this kind is called an{" "}
              <strong>nMOS</strong> transistor, with n for negative. Its mirror image is the <strong>pMOS</strong>{" "}
              transistor. A pMOS swaps the two kinds of silicon. Its source and drain are p-type islands in n-type
              silicon, and its channel is made of holes. In a chip, it also works the opposite way. A pMOS turns on when
              its gate is at 0 volts and turns off at 1 volt. Lesson 4 shows why a chip needs both.
            </>
          }
          ja={
            <>
              このトランジスタのチャネルは、マイナスの電荷をもつ電子でできています。そのため、この種類を
              <strong>nMOS</strong>
              トランジスタと呼びます。nはnegative（マイナス）のnです。その鏡写しが
              <strong>pMOS</strong>
              トランジスタです。pMOSでは2種類のシリコンが入れかわっています。ソースとドレインはn型シリコンの中にあるp型の島で、チャネルは正孔でできています。チップの中では、動きも逆になります。pMOSはゲートが0ボルトのときにONになり、1ボルトのときにOFFになります。チップに両方が必要なわけは、レッスン4で見ていきます。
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
        <T en="How the gate gets its voltage" ja="ゲートに電圧が届くしくみ" />
      </h2>
      <p>
        <T
          en={
            <>
              The gate has to conduct electricity. For decades it was made of polysilicon, silicon packed with so many
              impurity atoms that it conducts almost like a metal. Since 2007, most fast chips have used a real metal
              gate instead. A tiny tungsten plug joins the top of the gate to copper wires that run in layers above the
              transistors.
            </>
          }
          ja={
            <>
              ゲートは電気を通さなければなりません。何十年もの間、ゲートはポリシリコンでできていました。不純物の原子を大量に混ぜて、金属に近いほど電気を通すようにしたシリコンです。2007年からは、速いチップのほとんどが本物の金属でゲートを作っています。ゲートの上には小さなタングステンの柱があり、トランジスタの上に何層にも重なった銅の配線とつながっています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Follow that wire and it ends at other transistors. They connect it either to the chip's power line, at about
              1 volt, or to ground, at 0 volts. The power line itself never switches. It holds 1 volt the whole time the
              chip is on, and only the connection changes. Those other transistors are controlled by their own gates,
              which are wired to still more transistors. That is how one transistor controls the next. Lesson 4 shows the
              pair of transistors that picks the line.
            </>
          }
          ja={
            <>
              その配線をたどると、ほかのトランジスタに行き着きます。ほかのトランジスタが、この配線をチップの電源線（約1ボルト）か、グラウンド（0ボルト）のどちらかにつなぎます。電源線そのものが切りかわることはありません。チップが動いている間ずっと1ボルトのままで、変わるのはつなぎ先だけです。そのほかのトランジスタも自分のゲートで操られていて、そのゲートはさらに別のトランジスタにつながっています。こうして、あるトランジスタが次のトランジスタを操ります。どちらの線につなぐかを選ぶトランジスタの組は、レッスン4で紹介します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The oxide stops current from passing through the gate into the silicon. The gate and the silicon under it
              act as a <strong>capacitor</strong>, two conductors with an insulator between them. Connect the wire to the
              power line and electrons flow off the gate until it reaches 1 volt. Then the current stops, and the gate
              stays charged. Connect the wire to ground and electrons flow back until the gate is at 0 volts. A transistor
              needs a short burst of current each time it flips and almost none while it holds still.
            </>
          }
          ja={
            <>
              酸化膜があるので、電流はゲートを通り抜けてシリコンへ流れることはできません。ゲートとその下のシリコンは、2つの導体の間に絶縁体をはさんだ
              <strong>コンデンサ</strong>
              として働きます。配線を電源線につなぐと、ゲートが1ボルトになるまで電子がゲートから流れ出ます。そこで電流は止まり、ゲートは充電されたままになります。配線をグラウンドにつなぐと、ゲートが0ボルトになるまで電子がもどってきます。トランジスタが電流を使うのは切りかわる瞬間だけで、じっとしている間はほとんど使いません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Charging and draining the gate", ja: "ゲートを充電する、放電する" }}
        hint={{
          en: "Switch the wire between the power line and ground. Watch when current flows. This demo is slowed down billions of times.",
          ja: "配線を電源線とグラウンドの間で切りかえて、電流がいつ流れるかを見てみましょう。この図は、実際より何十億倍もゆっくり動いています。",
        }}
      >
        <GateDriver />
      </Stage>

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
    </MotionConfig>
  );
}
