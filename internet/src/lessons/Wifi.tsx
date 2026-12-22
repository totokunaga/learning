import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { BitsOnWave } from "./wifi/BitsOnWave";
import { DistanceNoise } from "./wifi/DistanceNoise";
import "./Wifi.css";

export default function WifiLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The packet is ready. It is 141 bytes, which is 1,128 bits. The router is a few meters away, and no wire connects
              it to the phone. The phone's Wi-Fi chip sends the bits as a <strong>radio wave</strong>.
            </>
          }
          ja={
            <>
              パケットの準備ができました。141バイト、つまり1,128ビットです。ルーターは数メートル先にあり、スマホとは線でつながっていません。スマホのWi-Fiチップは、ビットを<strong>電波</strong>にして送ります。
            </>
          }
        />
      </p>

      <h2>
        <T en="Bits on a wave" ja="波に乗るビット" />
      </h2>
      <p>
        <T
          en={
            <>
              A radio wave goes up and down at a fixed rate. That rate is its <strong>frequency</strong>. Wi-Fi uses about
              2.4 GHz or 5 GHz, which is 2.4 or 5 billion times a second. A wave that never changes carries no message. To
              send bits, the radio changes the wave for a moment. It can make the wave taller or shorter, which changes its{" "}
              <strong>amplitude</strong>. It can also flip it upside down, which changes its <strong>phase</strong>. Each
              change is one <strong>symbol</strong>.
            </>
          }
          ja={
            <>
              電波は、1秒に決まった回数だけ上下する波です。この回数を<strong>周波数</strong>といいます。Wi-Fiが使うのは約2.4GHzか5GHz、つまり1秒に24億回か50億回です。同じ形がずっと続くだけの波は、何も伝えません。ビットを送るには、無線機が波を少しのあいだ変えます。波を高くしたり低くしたりすると、<strong>振幅</strong>が変わります。波の上下を反転させると、<strong>位相</strong>が変わります。この1回の変化を<strong>シンボル</strong>とよびます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Put bits on a wave", ja: "波にビットを乗せる" }}
        hint={{
          en: "Flip some bits and watch the wave change. Try both ways of changing the wave, then switch to 5 GHz.",
          ja: "ビットをいくつか切りかえて、波がどう変わるか見てみましょう。波の2つの変え方を両方試したら、5GHzにしてみましょう。",
        }}
      >
        <BitsOnWave />
      </Stage>
      <RealPhotos ids={["ap-board"]} />
      <p>
        <T
          en={
            <>
              The drawing pretends each symbol lasts 1 nanosecond, so you can count the waves. At 2.4 GHz there are 2.4
              waves per symbol. A real Wi-Fi 6 symbol lasts 12.8 microseconds, so a real 2.4 GHz wave goes up and down
              about 30,000 times in one symbol. The length of one wave in the air is its <strong>wavelength</strong>. It
              equals the speed of light divided by the frequency, which gives 12.5 cm at 2.4 GHz and 6 cm at 5 GHz.
            </>
          }
          ja={
            <>
              この図では、シンボル1つを1ナノ秒として描いているので、波の数を数えられます。2.4GHzなら、シンボル1つの間に波が2.4回上下します。実際のWi-Fi
              6では、シンボル1つが12.8マイクロ秒続くので、2.4GHzの波はその間に約30,000回上下します。空気中での波1つの長さ（
              <strong>波長</strong>）は、光の速さを周波数でわったものです。2.4GHzでは12.5cm、5GHzでは6cmになります。
            </>
          }
        />
      </p>

      <h2>
        <T en="More patterns, more bits, less room for noise" ja="パターンが多いほどビットは増え、雑音に弱くなる" />
      </h2>
      <p>
        <T
          en={
            <>
              Real Wi-Fi changes the amplitude and the phase of the wave together. Draw every allowed combination as a
              dot, and you get a grid. With 4 dots, each symbol picks one of 4 patterns and carries 2 bits. The code with
              1024 dots is called <strong>1024-QAM</strong>, and each of its symbols carries 10 bits.
            </>
          }
          ja={
            <>
              実際のWi-Fiは、波の振幅と位相を同時に変えます。使ってよい組み合わせを1つずつ点で描くと、ます目のような図になります。点が4個なら、シンボル1つで4つのパターンから1つを選び、2ビットを運びます。点が1024個の方式（<strong>1024-QAM</strong>）なら、シンボル1つで10ビットを運びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The problem is <strong>noise</strong>. Other radios, electronics, and heat all add small random changes to
              the wave. Far from the router the signal is weak, so the same noise moves the received dots farther from
              where they belong. When a dot lands nearer a neighbor than its own spot, the receiver reads the wrong
              pattern. So the radios switch to a code with fewer dots spaced farther apart. Each symbol carries fewer
              bits, and the download gets slower. The waves themselves still travel at the speed of light, at any
              distance.
            </>
          }
          ja={
            <>
              問題は<strong>雑音（ノイズ）</strong>です。ほかの無線機や電子機器、熱などが、波に小さなでたらめな変化を加えます。ルーターから遠いと信号が弱いので、同じ雑音でも受け取った点が本来の位置から大きくずれます。点が、本来の点よりもとなりの点に近い位置までずれると、受信側はパターンを読みまちがえます。そこで無線機は、点が少なく間隔の広い方式に切りかえます。シンボル1つで運べるビットが減るので、ダウンロードは遅くなります。電波そのものは、どの距離でも光の速さで進みます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Walk away from the router", ja: "ルーターから離れてみる" }}
        hint={{
          en: "Move the phone away with the slider and watch the dots spread. Then, at 30 m, click 1024-QAM to force it and count the red dots.",
          ja: "スライダーでスマホを遠ざけて、点が広がるようすを見ましょう。次に30mの位置で1024-QAMをクリックして無理に使わせ、赤い点を数えてみましょう。",
        }}
      >
        <DistanceNoise />
      </Stage>
      <RealPhotos ids={["home-router"]} />
      <p>
        <T
          en={
            <>
              This demo uses one simple formula for how a 5 GHz signal fades indoors. Real walls, furniture, and nearby
              networks change the numbers a lot. The "Needs" column shows the signal at which about 1 symbol in 100 comes
              out wrong. Real Wi-Fi also sends extra bits that let the receiver fix many wrong symbols, so its real limits
              differ by a few dB.
            </>
          }
          ja={
            <>
              このデモでは、5GHzの信号が室内で弱まるようすを1つの簡単な式で計算しています。実際の部屋では、かべや家具、近くのほかのネットワークによって数字が大きく変わります。「必要な強さ」の列は、シンボルが100個に約1個の割合でまちがうときの信号の強さです。実際のWi-Fiは、まちがいを直すための余分なビットもいっしょに送り、まちがったシンボルの多くを受信側で直せるようにしています。そのため、限界の値はデモと数dBちがいます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Real Wi-Fi does not send one symbol at a time. Wi-Fi 6 splits a 20 MHz channel into 256 narrow bands called
                subcarriers, and sends a symbol on most of them at the same moment. This method is called OFDM. The demo
                above shows what happens on one subcarrier.
              </>
            }
            ja={
              <>
                実際のWi-Fiは、シンボルを1つずつ送るわけではありません。Wi-Fi
                6は20MHzのチャンネルを、サブキャリアとよばれる256本の細い周波数の帯に分け、その多くで同時にシンボルを送ります。この方法をOFDMといいます。上のデモは、そのうち1本のサブキャリアで起きることを表しています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
