import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { BlinkByte } from "./cables/BlinkByte";
import { LatencyMap } from "./cables/LatencyMap";
import { TrapLight } from "./cables/TrapLight";
import "./Cables.css";

export default function CablesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The router hands the packet to the internet provider. Inside a building, the last few meters are often
              copper Ethernet cable, which carries bits as changes in voltage. Over longer distances the bits travel as
              light inside an <strong>optical fiber</strong>, a glass thread thinner than a hair.
            </>
          }
          ja={
            <>
              ルーターは、パケットをプロバイダにわたします。建物の中の最後の数メートルには、銅線のイーサネットケーブルがよく使われます。このケーブルは、電圧の変化でビットを運びます。もっと長い距離では、ビットは光になって、髪の毛より細いガラスの糸の中を進みます。これが<strong>光ファイバー</strong>です。
            </>
          }
        />
      </p>

      <h2>
        <T en="Light that cannot get out" ja="外に出られない光" />
      </h2>
      <p>
        <T
          en={
            <>
              A fiber has two layers of glass, the <strong>core</strong> in the middle and the <strong>cladding</strong>{" "}
              around it. The refractive index of a glass says how many times slower light moves in it than in a vacuum. The
              core's index is about 1.47, and the cladding's is about 1.46. When light in the core meets the cladding at a
              shallow angle, none of it gets through. All of it bounces back into the core. This is{" "}
              <strong>total internal reflection</strong>. Snell's law gives the limit. With these two numbers, light
              stays trapped only if it runs within about 6.7° of the fiber's direction.
            </>
          }
          ja={
            <>
              光ファイバーは、真ん中の<strong>コア</strong>と、そのまわりの<strong>クラッド</strong>
              という2層のガラスでできています。ガラスの屈折率は、その中の光が真空中にくらべて何倍遅くなるかを表す数です。コアの屈折率は約1.47、クラッドは約1.46です。コアの中の光が浅い角度でクラッドに当たると、光は少しも外に出られず、すべてコアにはね返ります。これを
              <strong>全反射</strong>
              といいます。どこまでの角度なら全反射するかは、スネルの法則で決まります。この2つの屈折率なら、光の向きとファイバーの向きのずれが約6.7°以内のときだけ、光はコアに閉じこめられます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Trap the light", ja: "光を閉じこめる" }}
        hint={{
          en: "Tilt the laser slowly past 6.7° and watch the light start to leak into the cladding.",
          ja: "レーザーの角度を少しずつ上げて、6.7°をこえると光がクラッドにもれ出すようすを見ましょう。",
        }}
      >
        <TrapLight />
      </Stage>
      <RealPhotos ids={["laser-fiber"]} />
      <p>
        <T
          en={
            <>
              The drawing treats light as straight rays. The fibers used for long distances have a core only about 9
              micrometers wide. In a core that thin, light behaves more like a wave, but it stays inside for the same
              reason.
            </>
          }
          ja={
            <>
              この図では、光をまっすぐな線としてあつかっています。長い距離に使う光ファイバーのコアは幅が約9マイクロメートルしかなく、その中の光は波に近いふるまいをします。それでも、光が外に出ない理由は同じです。
            </>
          }
        />
      </p>

      <h2>
        <T en="Bits as blinks" ja="ビットを点滅で送る" />
      </h2>
      <p>
        <T
          en={
            <>
              At one end a <strong>laser</strong> turns on for a 1 and stays dark for a 0. At the other end a sensor turns
              light back into electricity and reads the bits. The light is infrared, so your eye cannot see it. Glass is
              clear, but not perfectly clear. Standard fiber loses about 0.2 dB per kilometer, so after 100 km only
              1% of the light is left. Long cables have amplifiers along the way that make the light bright again.
            </>
          }
          ja={
            <>
              片方のはしでは、<strong>レーザー</strong>
              が1のときに光り、0のときは暗いままです。もう片方のはしでは、受光器が光を電気にもどしてビットを読みます。この光は赤外線なので、目には見えません。ガラスはとても透明ですが、完全に透明ではありません。ふつうの光ファイバーでは光が1kmごとに約0.2dB弱まるので、100km進むと1%しか残りません。長いケーブルでは、途中に増幅器を置いて光の明るさをもとにもどします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Blink a letter down the fiber", ja: "1文字を点滅で送る" }}
        hint={{
          en: "Type a letter, then stretch the fiber past 100 km. When the sensor goes dark, add an amplifier.",
          ja: "文字を入力してから、ファイバーを100kmより長くしてみましょう。受光器が暗くなったら、増幅器を足しましょう。",
        }}
      >
        <BlinkByte />
      </Stage>
      <RealPhotos ids={["fiber-cable-section", "cat6-section"]} />
      <p>
        <T
          en={
            <>
              A real link blinks billions of times a second. One fiber can also carry dozens of colors of light at once,
              and each color carries its own stream of bits.
            </>
          }
          ja={
            <>
              実際の通信では、光は1秒に何十億回も点滅します。さらに、1本の光ファイバーで何十もの色の光を同時に送れます。色ごとに、別々のビットの列を運びます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Cables on the sea floor carry about 99% of the data that crosses the oceans. In deep water such a cable is
                only about 25 mm thick. Most of that thickness is steel wire, copper, and plastic that protect a few
                fibers in the middle.
              </>
            }
            ja={
              <>
                海をこえるデータの約99%は、海底ケーブルが運んでいます。深い海の底のケーブルは、太さが約25mmしかありません。そのほとんどは、真ん中の数本の光ファイバーを守る鋼線、銅、プラスチックです。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="How long the trip takes" ja="どれくらい時間がかかる？" />
      </h2>
      <p>
        <T
          en={
            <>
              Light in a vacuum covers about 300,000 km per second. Glass slows it by its refractive index, 1.47, to about
              200,000 km per second. Pick a route below. The shortest path over the Earth's surface gives the smallest
              possible time. Real cables follow coasts and the sea floor, so they are longer. Every router on the way also
              adds a little time.
            </>
          }
          ja={
            <>
              真空中の光は、1秒に約30万km進みます。ガラスの中では屈折率どおり1.47倍遅くなり、1秒に約20万kmになります。下でルートを選んでみましょう。地球の表面での最短距離から、考えられるいちばん短い時間がわかります。実際のケーブルは海岸や海底にそって通るので、これより長くなります。途中のルーターも、それぞれ少しずつ時間を足します。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Race light across the world", ja: "光を世界に走らせる" }}
        hint={{
          en: "Pick a route to a far city, send a pulse, and compare the one-way time with the round trip.",
          ja: "遠くの都市へのルートを選んで光を送り、片道と往復の時間をくらべてみましょう。",
        }}
      >
        <LatencyMap />
      </Stage>
    </MotionConfig>
  );
}
