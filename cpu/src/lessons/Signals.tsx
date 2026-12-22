import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { NoisyBits } from "./signals/NoisyBits";
import { WireDemo } from "./signals/Wire";
import { Clock } from "./signals/Clock";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import "./Signals.css";

export default function SignalsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Transistors switch voltages on and off. To compute anything, those voltages have to mean something. This
              lesson covers how a voltage on a wire becomes a bit, how bits travel, and the clock that keeps billions of
              switches in step.
            </>
          }
          ja={
            <>
              トランジスタは電圧をONにしたりOFFにしたりします。何かを計算するには、その電圧に意味を持たせなければなりません。このレッスンでは、配線の電圧がどうやってビットになるのか、ビットがどう伝わるのか、そして何十億個ものスイッチの足並みをそろえるクロックについて学びます。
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
              levels. A wire near the full supply voltage, around 1 volt on a modern chip, means <strong>1</strong>. A
              wire near 0 volts means <strong>0</strong>.
            </>
          }
          ja={
            <>
              電圧とは電気の圧力のことで、配線の中で電気がどれだけ強く押されているかを表します。チップが使う電圧の高さは2種類だけです。配線が電源の電圧（最新のチップでは約1ボルト）に近ければ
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
              So the chip never asks for an exact value. Anything above a high threshold reads as 1, anything below a
              low threshold reads as 0, and circuits are designed to stay out of the band in between.
            </>
          }
          ja={
            <>
              本物の配線にはノイズがあります。近くの配線や熱、電源のせいで、電圧は少しずつ上がったり下がったりします。そこでチップは、ぴったりの値を求めません。高いほうのしきい値より上なら1、低いほうのしきい値より下なら0と読みます。そして、その間の帯には入らないように回路を設計します。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sending 8 bits over a noisy wire", ja: "ノイズのある配線で8ビットを送る" }}
        hint={{
          en: "Flip the bits, then turn up the noise. The wave gets distorted long before any bit reads wrong.",
          ja: "ビットを切りかえてから、ノイズを大きくしてみましょう。ビットを読み間違えるよりずっと前から、波は乱れはじめます。",
        }}
      >
        <NoisyBits />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                This is why computers are digital. In an analog signal, any noise changes the message. A digital signal
                only has to answer one question, high or low, and a little noise doesn't change the answer.
              </>
            }
            ja={
              <>
                これが、コンピュータがデジタルである理由です。アナログ信号では、どんなノイズでもメッセージが変わってしまいます。デジタル信号が答えるのは「高いか、低いか」という1つの問いだけなので、少しくらいのノイズでは答えが変わりません。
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
              travels down the wire as a wave. It moves at a good fraction of the speed of light, which is fast but not
              instant.
            </>
          }
          ja={
            <>
              配線の片方の端が0から1に切りかわっても、反対側の端は同じ瞬間には変わりません。変化は波として配線を伝わっていきます。その速さは光の速さの何割にもなり、とても速いのですが、一瞬ではありません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A pulse traveling down a wire", ja: "配線を伝わるパルス" }}
        hint={{
          en: "Flip the sender, or send a quick pulse. This is slowed down billions of times.",
          ja: "送信側を切りかえるか、短いパルス（一瞬だけの1）を送ってみましょう。実際より何十億倍もゆっくり見せています。",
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
              A chip has billions of transistors, and their signals arrive at slightly different times. If every part
              acted the moment its inputs changed, some parts would read a bit that was still on its way. The fix is
              a <strong>clock</strong>, one signal that flips between 0 and 1 at a steady rate and reaches every part
              of the chip.
            </>
          }
          ja={
            <>
              チップには何十億個ものトランジスタがあり、それぞれの信号が届くタイミングは少しずつずれています。もしどの部分も入力が変わった瞬間に動いたら、まだ届く途中のビットを読んでしまう部分が出てきます。そこで使うのが
              <strong>クロック</strong>
              です。クロックは、一定のリズムで0と1を行き来する1本の信号で、チップのすみずみまで届きます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each time the clock rises from 0 to 1 is a <strong>tick</strong>. On every tick, every storage box in the
              chip saves its input at the same moment. Between ticks, signals have time to travel and settle.
              Everything in the chip moves in step.
            </>
          }
          ja={
            <>
              クロックが0から1に上がる瞬間を<strong>ティック</strong>
              と呼びます。ティックのたびに、チップの中にある記憶用の箱がすべて、同じ瞬間に入力を保存します。ティックとティックの間に、信号は伝わって落ち着く時間があります。こうして、チップの中のすべてが足並みをそろえて動きます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The clock ticking", ja: "時を刻むクロック" }}
        hint={{
          en: "Change the clock speed, or pause and step one tick at a time. The boxes only move on a tick.",
          ja: "クロックの速さを変えたり、一時停止して1ティックずつ進めたりしてみましょう。箱が動くのはティックのときだけです。",
        }}
      >
        <Clock />
      </Stage>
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
              クロックの速さは、1秒あたりのティック数を表すヘルツ（Hz）という単位で測ります。1ギガヘルツ（GHz）は1秒に10億ティックなので、3 GHzのCPUは1秒間に3,000,000,000回ティックします。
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
                At 3 GHz, one tick lasts a third of a nanosecond. In that time, light travels only about 10 cm, about
                the width of your hand. Electrical signals in a chip are slower than light, so designers keep the wires
                that matter most very short.
              </>
            }
            ja={
              <>
                3 GHzでは、1ティックは3分の1ナノ秒しかありません。その間に光が進むのはわずか約10 cm、手のひらの幅くらいです。チップの中の電気信号は光より遅いので、設計者はいちばん大事な配線をとても短くしています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
