import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { NoisyBits } from "./signals/NoisyBits";
import { WireDemo } from "./signals/Wire";
import { ClockRace } from "./signals/ClockRace";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import "./Signals.css";

export default function SignalsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Transistors switch voltages on and off. To compute anything, those voltages have to mean something. This
              lesson covers how a voltage on a wire becomes a <Term def={GLOSSARY.bit}>bit</Term>, how bits travel,
              and the clock that keeps billions of switches in step.
            </>
          }
          ja={
            <>
              トランジスタは電圧をONにしたりOFFにしたりします。何かを計算するには、その電圧に意味を持たせなければなりません。このレッスンでは、配線の電圧がどうやって<Term def={GLOSSARY.bit}>ビット</Term>になるのか、ビットがどう伝わるのか、そして何十億個ものスイッチが動くタイミングをそろえるクロックについて学びます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Voltage as a bit" ja="電圧をビットとして読む" />
      </h2>
      <p>
        <T
          en={
            <>
              Voltage is electrical pressure, how hard electricity is being pushed along a wire. A chip uses just two
              levels. A wire near the power line's voltage, around 1 volt on a modern chip, means <strong>1</strong>. A
              wire near 0 volts means <strong>0</strong>.
            </>
          }
          ja={
            <>
              電圧とは電気の圧力のことで、配線の中で電気がどれだけ強く押されているかを表します。チップが使う電圧の高さは2種類だけです。配線の電圧が電源線の電圧（最新のチップでは約1ボルト）に近ければ
              <strong>1</strong>、0ボルトに近ければ<strong>0</strong>を表します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Real wires are noisy. Nearby wires, heat, and the power supply all push the voltage up and down a little.
              So a chip never needs an exact value. Anything above a high threshold reads as 1, and anything below a
              low threshold reads as 0. These two thresholds are not the transistor's threshold voltage from Lesson 2.
              Circuits are designed to keep the voltage out of the band in between.
            </>
          }
          ja={
            <>
              実際の配線には、ノイズが乗ります。近くの配線や熱、電源のせいで、電圧は少し上がったり下がったりします。そのため、電圧はぴったりの値でなくてもかまいません。高いほうのしきい値より上なら1、低いほうのしきい値より下なら0と読みます。この2つのしきい値は、レッスン2で見たトランジスタのしきい値電圧とは別のものです。回路は、電圧がその2つのしきい値の間に入らないように設計されています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sending 8 bits over a noisy wire", ja: "ノイズのある配線で8ビットを送る" }}
        hint={{
          en: "Flip the bits, then turn up the noise. The wave gets distorted long before any bit reads wrong.",
          ja: "ビットを切り替えてから、ノイズを大きくしてみましょう。ビットを読み間違えるよりずっと前から、波は乱れはじめます。",
        }}
      >
        <NoisyBits />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                This is why computers are digital. In an <Term def={GLOSSARY.analog}>analog</Term> signal, any noise
                changes the message. A digital signal
                only has to answer one question, high or low, and a little noise doesn't change the answer.
              </>
            }
            ja={
              <>
                これが、コンピュータがデジタルである理由です。<Term def={GLOSSARY.analog}>アナログ</Term>信号では、どんなノイズでもメッセージが変わってしまいます。デジタル信号が答えるのは「高いか、低いか」という1つの問いだけなので、少しくらいのノイズでは答えが変わりません。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["oscilloscope-square-wave"]} />

      <h2>
        <T en="Signals take time to travel" ja="信号が伝わるには時間がかかる" />
      </h2>
      <p>
        <T
          en={
            <>
              When one end of a wire switches from 0 to 1, the far end doesn't change at the same instant. The change
              travels down the wire as a wave. On a circuit board, it moves at a good fraction of the speed of light,
              which is fast but not instant. Wires inside a chip are far thinner, so they resist current more. In this simple
              picture, signals move along them more slowly.
            </>
          }
          ja={
            <>
              配線の片方の端が0から1に切り替わっても、反対側の端は同じ瞬間には変わりません。変化は波として配線を伝わっていきます。回路基板の上では、その速さは光の速さの何割にもなります。速いのですが、一瞬ではありません。チップの中の配線はずっと細いので、電流が流れにくくなります。単純に考えると、信号はそこをもっとゆっくり進みます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A pulse traveling down a wire", ja: "配線を伝わるパルス" }}
        hint={{
          en: "Flip the sender, or send a quick pulse, a 1 that lasts only a moment. Watch the receiver: it changes only when the wave reaches the far end. This demo is slowed down billions of times, and the board is not to scale. Drag it to turn it.",
          ja: "送信側を切り替えるか、短いパルス（一瞬だけの1）を送ってみましょう。受信側は、波が反対側の端に届いてはじめて変わることに注目しましょう。実際より何十億倍もゆっくり見せていて、基板の大きさも実際とは違います。ドラッグすると向きを変えられます。",
        }}
      >
        <WireDemo />
      </Stage>

      <h2>
        <T en="The clock" ja="クロック" />
      </h2>
      <p>
        <T
          en={
            <>
              A number travels on several wires at once, one per bit, and those wires rarely have the same length.
              Below, a sender counts 0, 1, 2, 3 on two wires. In binary these are 00, 01, 10, and 11, where the left
              digit counts 2s and the right digit counts 1s (<a href="#cpu/adder">Lesson 5</a> explains binary). The 2s bit
              takes a long path and the 1s bit a short one. The times are in{" "}
              <Term def={GLOSSARY.nanosecond}>nanoseconds</Term> (ns). First, watch what happens if the receiver reads
              the wires the moment either one changes.
            </>
          }
          ja={
            <>
              数は、ビットごとに1本ずつ、何本かの配線で同時に送られます。その配線の長さがそろうことはめったにありません。下の図では、送信側が2本の配線で0、1、2、3と数えます。2進数で書くと00、01、10、11で、左の桁が2の位、右の桁が1の位です（2進数は<a href="#cpu/adder">レッスン5</a>でくわしく学びます）。2の位のビットは長い経路を、1の位のビットは短い経路を通ります。時間の単位は<Term def={GLOSSARY.nanosecond}>ナノ秒</Term>（ns）です。まずは、どちらかの配線が変わった瞬間に受信側が読み取ると、どうなるかを見てみましょう。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Then try the fix, a <strong>clock</strong>. A clock is one signal that flips between 0 and 1 at a steady
              rate and reaches every part of the chip. Each rise from 0 to 1 is a <strong>tick</strong>. Every part
              reads its inputs only on a tick. The slider sets how long one tick lasts.
            </>
          }
          ja={
            <>
              次に、解決策の<strong>クロック</strong>
              を試します。クロックは、一定のリズムで0と1を行き来する1本の信号で、チップのすみずみまで届きます。クロックが0から1に上がる瞬間を
              <strong>ティック</strong>
              と呼びます。各部分は、ティックのときだけ入力を読みます。スライダーで、1ティックの長さを変えられます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Why a chip needs a clock", ja: "チップにクロックが必要なわけ" }}
        hint={{
          en: "Watch the receiver with no clock, then switch on the clock. Shorten the tick until the readings go wrong.",
          ja: "まずクロックなしで受信側を見てから、「クロックあり」に切り替えましょう。次に1ティックの長さを縮めて、読み間違いが出るところを探しましょう。",
        }}
      >
        <ClockRace />
      </Stage>
      <p>
        <T
          en={
            <>
              On every tick, each part of the chip reads its inputs and updates its output. The new outputs then have a whole tick, until the next one, to
              travel and settle. A tick must last longer than a signal takes on the slowest path, so the slowest path sets how
              fast a chip can run.
            </>
          }
          ja={
            <>
              ティックのたびに、チップの各部分は入力を読み取って、出力を更新します。新しい出力は、次のティックまでの丸1ティックの間に、伝わって落ち着けばよいのです。1ティックは、いちばん遅い経路を信号が通る時間より長くなければなりません。そのため、いちばん遅い経路がチップの速さの上限を決めます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Not every computer has used a clock. The IAS machine at Princeton, fully working in 1952, had none. Each
              part signaled the next one when its work was done. That design works, but it is harder to get right, so
              almost every CPU today uses a clock.
            </>
          }
          ja={
            <>
              すべてのコンピュータがクロックを使ってきたわけではありません。プリンストンで作られ、1952年に本格的に動き出したIASマシンには、クロックがありませんでした。各部分は、自分の仕事が終わると次の部分に知らせていました。この方式でも動きますが、正しく設計するのが難しいので、今のCPUはほとんどすべてクロックを使っています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Clock speed is measured in hertz (Hz), meaning ticks per second. One gigahertz (GHz) is a billion ticks
              per second, so a 3 GHz CPU ticks 3,000,000,000 times every second.
            </>
          }
          ja={
            <>
              クロックの速さは、1秒あたりのティック数を表すヘルツ（Hz）という単位で測ります。1ギガヘルツ（GHz）は1秒に10億ティックなので、3 GHzのCPUは、1秒間に30億回（3,000,000,000回）ティックします。
            </>
          }
        />
      </p>
      <RealPhotos ids={["crystal-oscillator"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                At 3 GHz, one tick lasts a third of a nanosecond. In that time, light travels only about 10 cm, roughly
                the width of your hand. Electrical signals in a chip are slower than light, so designers keep the wires
                on the slowest paths short.
              </>
            }
            ja={
              <>
                3 GHzでは、1ティックは3分の1ナノ秒しかありません。その間に光が進むのはわずか約10 cm、手のひらの幅くらいです。チップの中の電気信号は光より遅いので、設計者は、いちばん遅い経路の配線をできるだけ短くします。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
