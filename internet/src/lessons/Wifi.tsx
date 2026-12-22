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
        <T en="Bits on a wave" ja="波にビットを乗せる" />
      </h2>
      <p>
        <T
          en={
            <>
              A radio wave goes up and down at a fixed rate, its <strong>frequency</strong>. Wi-Fi uses about 2.4 GHz or 5
              GHz, which is 2.4 or 5 billion times a second. A smooth wave carries no message. To send bits, the radio
              changes the wave for a moment. It can make the wave taller or shorter, which changes its{" "}
              <strong>amplitude</strong>. It can also flip it upside down, which changes its <strong>phase</strong>. Each
              change is one <strong>symbol</strong>.
            </>
          }
          ja={
            <>
              電波は、決まった速さで上下する波です。その速さを<strong>周波数</strong>といいます。Wi-Fiが使うのは約2.4GHzか5GHz、つまり1秒に24億回か50億回です。ただなめらかな波は、何の情報も運びません。ビットを送るには、無線機が波を少しのあいだ変えます。波を高くしたり低くしたりすると、<strong>振幅</strong>が変わります。波の上下を反転させると、<strong>位相</strong>が変わります。この1回の変化を<strong>シンボル</strong>とよびます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Put bits on a wave", ja: "波にビットを乗せる" }}
        hint={{
          en: "Flip some bits and watch the wave change. Try both ways of changing the wave, then switch to 5 GHz.",
          ja: "ビットをいくつか切りかえて、波の変化を見てみましょう。2つの変え方を試してから、5GHzに切りかえてみましょう。",
        }}
      >
        <BitsOnWave />
      </Stage>
      <RealPhotos ids={["ap-board"]} />
      <p>
        <T
          en={
            <>
              The drawing gives each symbol 1 nanosecond, so you can count the waves. At 2.4 GHz there are 2.4 waves per symbol. A real
              Wi-Fi 6 symbol lasts 12.8 microseconds, so a real 2.4 GHz wave goes up and down about 30,000 times in one
              symbol. The length of one wave in the air, its <strong>wavelength</strong>, is the speed of light divided by the
              frequency. It is 12.5 cm at 2.4 GHz and 6 cm at 5 GHz.
            </>
          }
          ja={
            <>
              この図では1つのシンボルを1ナノ秒としているので、波の数を数えられます。2.4GHzならシンボル1つで2.4回です。本物のWi-Fi
              6では、シンボル1つが12.8マイクロ秒続くので、2.4GHzの波はその間に約30,000回上下します。空気中での波1つの長さ（
              <strong>波長</strong>）は、光の速さを周波数でわったものです。2.4GHzでは12.5cm、5GHzでは6cmになります。
            </>
          }
        />
      </p>

      <h2>
        <T en="More patterns, more bits, more noise" ja="パターンが多いほど、ビットも雑音の影響も大きい" />
      </h2>
      <p>
        <T
          en={
            <>
              Real Wi-Fi changes the height and the shift of the wave together. Draw every allowed combination as a dot,
              and you get a grid. With 4 dots, each symbol picks one of 4 patterns and carries 2 bits. With 1024 dots, the
              method called <strong>1024-QAM</strong>, each symbol carries 10 bits.
            </>
          }
          ja={
            <>
              本物のWi-Fiは、波の高さとずれを同時に変えます。使ってよい組み合わせを1つずつ点で描くと、ます目のような図になります。点が4個なら、シンボル1つで4つのパターンから1つを選び、2ビットを運びます。点が1024個の方式（<strong>1024-QAM</strong>）なら、シンボル1つで10ビットを運びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The catch is <strong>noise</strong>. Other radios, electronics, and heat all add small random changes to the
              wave. Far from the router the signal is weak, so the same noise pushes the received dots farther from where
              they belong. When dots blur into their neighbors, the receiver reads the wrong pattern. The radios then
              switch to a code with fewer dots spaced farther apart. Each symbol carries fewer bits, so the download gets
              slower. The waves themselves still travel at the speed of light, at any distance.
            </>
          }
          ja={
            <>
              問題は<strong>雑音（ノイズ）</strong>です。ほかの無線機や電子機器、熱などが、波に小さなでたらめな変化を加えます。ルーターから遠いと信号が弱いので、同じ雑音でも受け取った点が本来の位置から大きくずれます。点がとなりの点とまざると、受信側はパターンを読みまちがえます。そこで無線機は、点が少なく間隔の広い方式に切りかえます。シンボル1つで運べるビットが減るので、ダウンロードは遅くなります。電波そのものは、どの距離でも光の速さで進みます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Walk away from the router", ja: "ルーターから離れてみる" }}
        hint={{
          en: "Drag the phone away and watch the dots spread. Then click 1024-QAM to force it at 30 m and count the red dots.",
          ja: "スマホを遠ざけて、点が広がるようすを見ましょう。次に30mで1024-QAMをクリックして、赤い点を数えてみましょう。",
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
              networks change the numbers a lot. The "needs" column is the signal at which about 1 symbol in 100 comes out
              wrong. Real Wi-Fi adds error-correcting codes, which fix many of those wrong symbols, so its limits differ
              by a few dB.
            </>
          }
          ja={
            <>
              このデモでは、5GHzの信号が室内で弱まるようすを1つの簡単な式で計算しています。本物の部屋では、かべや家具、近くのほかのネットワークによって数字が大きく変わります。「必要な強さ」の列は、シンボル100個に約1個がまちがう強さです。本物のWi-Fiはまちがいを直す符号を加えて、まちがったシンボルの多くを直すので、限界の値は数dBちがいます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Real Wi-Fi does not send one symbol at a time. Wi-Fi 6 splits a 20 MHz channel into 256 narrow subcarriers
                and sends a symbol on most of them at the same moment. This method is called OFDM. The demo above shows
                what happens on one subcarrier.
              </>
            }
            ja={
              <>
                本物のWi-Fiは、シンボルを1つずつ送るわけではありません。Wi-Fi
                6は20MHzのチャンネルを256本の細いサブキャリアに分け、その多くで同時にシンボルを送ります。この方法をOFDMといいます。上のデモは、そのうち1本のサブキャリアで起きることを表しています。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
