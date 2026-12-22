import { MotionConfig } from "motion/react";
import { RealPhotos } from "../components/RealPhotos";
import { Callout, Stage } from "../components/ui";
import { T } from "../i18n";
import { PixelMixer } from "./pixels/PixelMixer";
import { PixelRefresh } from "./pixels/PixelRefresh";
import { PixelZoom } from "./pixels/PixelZoom";
import "./Pixels.css";

export default function PixelsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="Paint decided a color for every pixel of the page. One step is left. The screen has to turn those colors into light."
          ja="描画で、ページの画素1つ1つの色が決まりました。残る仕事は1つだけです。画面が、その色を光に変えます。"
        />
      </p>

      <h2>
        <T en="Zoom into one pixel" ja="1つの画素まで拡大する" />
      </h2>
      <p>
        <T
          en={
            <>
              A phone screen is a grid of <strong>pixels</strong>. A screen with 1080 × 2400 pixels, like the Google
              Pixel 7's, has 2,592,000 of them. Each pixel is made of three tiny lights called{" "}
              <strong>subpixels</strong>: one red, one green, and one blue. They are too close together for your eye to
              tell apart, so you see one mixed color.
            </>
          }
          ja={
            <>
              スマホの画面には、<strong>画素（ピクセル）</strong>がマス目のように並んでいます。Google Pixel 7 のように 1080 × 2400
              画素の画面なら、画素は2,592,000個あります。1つの画素は、赤・緑・青の3つの小さな光でできています。この1つ1つの光を
              <strong>サブピクセル</strong>
              といいます。3つはとても近くに並んでいるので目では見分けられず、まざった1つの色に見えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "From the page down to one pixel", ja: "ページから1つの画素まで" }}
        hint={{
          en: "Drag the zoom slider, or click any spot on the screen to zoom in there. Compare a white pixel with a black one.",
          ja: "拡大のスライダーを動かすか、画面のどこかをクリックしてその場所を拡大しましょう。白い画素と黒い画素をくらべてみましょう。",
        }}
      >
        <PixelZoom />
      </Stage>
      <p>
        <T
          en="The toy screen in the demo has only 72 × 160 pixels, and it draws the subpixels as three equal stripes. Many phone OLED screens arrange them in other patterns, like the one in the photo."
          ja="この図のおもちゃの画面は 72 × 160 画素しかなく、サブピクセルを同じ大きさの3本のすじで描いています。スマホの有機EL画面の多くは、写真のように別の並べ方をしています。"
        />
      </p>
      <RealPhotos ids={["oled-subpixels"]} />

      <h2>
        <T en="Three bytes make a color" ja="3バイトで1つの色" />
      </h2>
      <p>
        <T
          en={
            <>
              The <strong>frame buffer</strong> is the part of memory that holds the finished picture. It stores each
              pixel as 3 bytes, one per subpixel. Each byte holds a number from 0 for off to 255 for full brightness.
              That makes 256 × 256 × 256 = 16,777,216 possible colors. Red and green at full brightness with blue off
              look yellow. All three at full look white, and all three off look black.
            </>
          }
          ja={
            <>
              <strong>フレームバッファ</strong>
              は、メモリの中で、できあがった絵をしまっておく場所です。1つの画素を、サブピクセルごとに1バイトずつ、合わせて3バイトで記録します。1バイトには0から255までの数が入り、0は消えた状態、255はいちばん明るい状態を表します。色の組み合わせは
              256 × 256 × 256 = 16,777,216 通りになります。赤と緑を最大にして青を消すと黄色に、3つとも最大なら白に、3つとも消すと黒に見えます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>OLED</strong> is short for organic light-emitting diode. In an OLED screen, each subpixel makes
              its own light, so a subpixel at 0 gives no light at all. <strong>LCD</strong> is short for liquid crystal
              display. An LCD has one white backlight behind the whole screen. For each subpixel, a layer of liquid
              crystal lets more or less of that light through a red, green, or blue filter.
            </>
          }
          ja={
            <>
              <strong>有機EL（OLED）</strong>
              の画面では、サブピクセルの1つ1つが自分で光ります。そのため、0のサブピクセルはまったく光りません。<strong>液晶（LCD）</strong>
              の画面では、画面全体のうしろに白いバックライトが1枚あります。サブピクセルごとに液晶の層があり、その光が赤・緑・青のフィルターをどれだけ通るかを調節します。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Mix a color, then light it", ja: "色をまぜて、光らせる" }}
        hint={{
          en: "Match each goal color. Then set all three to 0 and switch between OLED and LCD.",
          ja: "目標の色に合わせてみましょう。次に3つとも0にして、有機ELと液晶を切りかえてみましょう。",
        }}
      >
        <PixelMixer />
      </Stage>
      <RealPhotos ids={["lcd-subpixels"]} />

      <h2>
        <T en="A new picture 60 or 120 times a second" ja="1秒に60回か120回、絵を描き直す" />
      </h2>
      <p>
        <T
          en={
            <>
              The screen does not keep a picture forever. Many times each second it reads the frame buffer and draws a
              new picture, called a frame, row by row from top to bottom. The number of frames per second is the{" "}
              <strong>refresh rate</strong>. At 60 Hz each frame lasts 16.7 ms. At 120 Hz each one lasts 8.3 ms, so
              a moving object jumps a shorter distance each time and looks smoother.
            </>
          }
          ja={
            <>
              画面は、1つの絵をずっと表示し続けるわけではありません。1秒に何十回もフレームバッファを読み、上の行から下の行へ順に、新しい絵を描きます。この1枚1枚の絵をフレームといい、1秒に描き直す回数を
              <strong>リフレッシュレート</strong>
              といいます。60Hzなら1枚の絵は16.7ms、120Hzなら8.3msだけ表示されます。120Hzでは、動くものが1回に進む幅が小さくなるので、なめらかに見えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Two screens, slowed down", ja: "2つの画面をスローモーションで" }}
        hint={{
          en: "Press Play. Watch the bright line move down the screen and the ball jump to its new place row by row. Then step forward one 120 Hz frame at a time.",
          ja: "「再生」を押しましょう。明るい線が上から下へ動き、ボールが1行ずつ新しい位置に描き直されるようすを見ましょう。そのあと、120Hzの1枚分ずつ進めてみましょう。",
        }}
      >
        <PixelRefresh />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="One 1080 × 2400 frame at 3 bytes per pixel takes 7,776,000 bytes, about 7.8 MB. At 120 Hz the screen reads 933 MB of pixels every second. Many phones store 4 bytes per pixel, with the fourth byte for transparency."
            ja="1080 × 2400 の絵を1画素3バイトで記録すると、7,776,000バイト、約7.8MBになります。120Hzの画面は、1秒に933MB分の画素を読みます。多くのスマホは1画素を4バイトで記録し、4バイト目に透明度を入れています。"
          />
        </p>
      </Callout>

      <h2>
        <T en="The end of the trip" ja="旅の終わり" />
      </h2>
      <p>
        <T
          en="Your taps on the keys became a URL, and the host name in the URL became an IP address. Packets carried the request through the air and through glass fiber to a server. The server's 119 bytes came back the same way. The phone turned them into characters, a tree, boxes, and finally light."
          ja="キーにふれた指の動きはURLになり、URLのホスト名はIPアドレスになりました。パケットはリクエストを乗せて、空気の中とガラスの光ファイバーの中を通り、サーバーへ届きました。サーバーの119バイトは同じ道を帰ってきました。スマホはそのバイトを文字に、木に、箱に、そして最後に光に変えました。"
        />
      </p>
    </MotionConfig>
  );
}
