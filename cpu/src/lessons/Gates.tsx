import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { CmosGates } from "./gates/CmosGates";
import { GatePlayground } from "./gates/GatePlayground";
import { SwitchCircuits } from "./gates/SwitchCircuits";

export default function GatesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              One transistor is a switch, and a switch on its own can't decide anything. Wire a few of them together,
              though, and they start answering little yes-or-no questions: <em>are both of these on?</em>{" "}
              <em>Is at least one on?</em> A circuit that answers one of these questions is called a{" "}
              <strong>logic gate</strong>.
            </>
          }
          ja={
            <>
              トランジスタ1個は、ただのスイッチです。スイッチ1つだけでは何も判断できません。でも何個かをつなぎ合わせると、「はい・いいえ」で答える小さな質問に答えられるようになります。たとえば
              <em>「両方ともONか？」</em>や<em>「少なくとも1つはONか？」</em>
              といった質問です。こうした質問の1つに答える回路を<strong>論理ゲート</strong>と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              We'll use the same code as before: <strong>1</strong> means on and <strong>0</strong> means off. On means
              voltage is present. Each switch below is a transistor, and the letter next to it names the input that flips
              it on.
            </>
          }
          ja={
            <>
              ここでも前と同じ決まりを使います。<strong>1</strong>はON、<strong>0</strong>
              はOFFです。ONとは、電圧がかかっている状態のことです。下のスイッチはどれもトランジスタで、横の文字は、そのスイッチをONにする入力の名前です。
            </>
          }
        />
      </p>

      <h2>
        <T en="Switches in a row, switches side by side" ja="直列のスイッチと並列のスイッチ" />
      </h2>
      <SwitchCircuits />
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Series is a hallway with two doors. You get through only if <em>both</em> are open. Parallel is two doors
                side by side. <em>Either</em> one will do.
              </>
            }
            ja={
              <>
                直列は、ドアが2枚続いている廊下のようなものです。<em>両方</em>
                開いていないと通り抜けられません。並列は、ドアが2枚横に並んでいる状態です。<em>どちらか</em>
                1枚が開いていれば通れます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["zuse-z3-relays"]} />

      <h2>
        <T en="Inside a real gate" ja="本物のゲートの中身" />
      </h2>
      <p>
        <T
          en={
            <>
              The lamp circuits above are a model. In a chip, a gate's output is a wire that feeds the gates of the next
              transistors, and that wire must sit at either 1 volt or 0 volts. Picking the line takes a second kind of
              transistor. The <strong>nMOS</strong> transistor from lesson 2 turns on when its gate is 1. A{" "}
              <strong>pMOS</strong> transistor is its mirror image and turns on when its gate is 0.
            </>
          }
          ja={
            <>
              上のランプの回路は、わかりやすくした模型です。チップの中では、ゲートの出力は次のトランジスタのゲートにつながる配線で、その配線は1ボルトか0ボルトのどちらかになっていなければなりません。どちらの線につなぐかを選ぶには、もう1種類のトランジスタが必要です。レッスン2の
              <strong>nMOS</strong>
              トランジスタは、ゲートが1のときにONになります。
              <strong>pMOS</strong>
              トランジスタはその逆で、ゲートが0のときにONになります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Put a pMOS between the power line and the output, put an nMOS between the output and ground, and wire both
              gates to the same input. Input 1 turns on the nMOS, so the output connects to ground and reads 0. Input 0
              turns on the pMOS, so the output connects to the power line and reads 1. That pair is a NOT gate. This
              design is called <strong>CMOS</strong>, short for complementary MOS, and almost every digital chip made
              today uses it.
            </>
          }
          ja={
            <>
              電源線と出力の間にpMOSを、出力とグラウンドの間にnMOSを置き、2つのゲートを同じ入力につなぎます。入力が1ならnMOSがONになり、出力はグラウンドにつながって0になります。入力が0ならpMOSがONになり、出力は電源線につながって1になります。この組がNOTゲートです。このつくりを
              <strong>CMOS</strong>
              （相補型MOS）と呼び、今作られているデジタルチップのほとんどがこの方式です。
            </>
          }
        />
      </p>
      <CmosGates />
      <p>
        <T
          en={
            <>
              Bigger gates follow the same plan. In a NAND, the two nMOS transistors sit in a row, like the AND circuit
              above, so the output reaches ground only when A and B are both 1. The two pMOS transistors sit side by
              side, so an input at 0 connects the output to the power line. Once the inputs settle, there is no path
              from the power line straight to ground, so a gate that holds still uses almost no current.
            </>
          }
          ja={
            <>
              もっと大きなゲートも、同じ考え方でできています。NANDでは、2つのnMOSが上のANDの回路と同じように直列に並んでいるので、出力がグラウンドにつながるのはAとBが両方1のときだけです。2つのpMOSは並列に並んでいるので、どちらかの入力が0なら出力は電源線につながります。入力が落ち着けば、電源線からグラウンドへまっすぐ通じる道はないので、じっとしているゲートは電流をほとんど使いません。
            </>
          }
        />
      </p>

      <h2>
        <T en="The gate family" ja="ゲートの仲間たち" />
      </h2>
      <p>
        <T
          en={
            <>
              Engineers don't draw the switches every time. Each gate gets its own symbol, and we describe it with a{" "}
              <strong>truth table</strong>. A truth table lists every possible input and the output the gate gives for
              it. Two inputs can only be 00, 01, 10, or 11, so the whole table fits in four rows.
            </>
          }
          ja={
            <>
              エンジニアは毎回スイッチを描いたりはしません。ゲートごとに専用の記号があり、その動きは
              <strong>真理値表</strong>
              で表します。真理値表とは、ありうる入力をすべて並べて、それぞれに対するゲートの出力を書いた表です。入力が2つなら組み合わせは00、01、10、11の4通りしかないので、表は4行に収まります。
            </>
          }
        />
      </p>
      <GatePlayground />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                <strong>NAND is universal.</strong> Feed the same signal into both inputs of a NAND and you get NOT. Put
                a NOT after a NAND and you get AND. With enough NAND gates you can build every other gate, and from those
                a whole CPU. A NAND takes only four transistors, so chip designers use it often.
              </>
            }
            ja={
              <>
                <strong>NANDは万能です。</strong>
                NANDの2つの入力に同じ信号を入れると、NOTになります。NANDのあとにNOTをつなぐと、ANDになります。NANDゲートさえたくさんあれば、ほかのどのゲートも作れます。そこからCPUをまるごと作ることもできます。NANDはトランジスタ4個だけで作れるので、チップの設計者がよく使います。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["sn7400-nand-chip", "ls00-nand-die"]} />
      <p>
        <T
          en={
            <>
              Look at XOR. It outputs 1 exactly when the inputs <em>differ</em>. The next lesson uses that rule to add
              numbers.
            </>
          }
          ja={
            <>
              XORに注目してください。XORは、入力が<em>異なる</em>
              ときにだけ1を出力します。次のレッスンでは、このルールを使って数の足し算をします。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
