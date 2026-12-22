import { useState } from "react";
import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { TRIP } from "./shared/trip";
import { TouchKeyboard } from "./enter/TouchKeyboard";
import { UrlDissector } from "./enter/UrlDissector";
import "./Enter.css";

export default function EnterLesson() {
  const [address, setAddress] = useState<string>(TRIP.url);
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Every trip in this course starts the same way. You type <code>{TRIP.url}</code> into your phone's browser and press Enter.
              Before any data leaves the phone, it has to work out which keys you touched and what the text in the address bar means.
            </>
          }
          ja={
            <>
              このコースの旅は、いつも同じところから始まります。スマホのブラウザに <code>{TRIP.url}</code>{" "}
              と入力して、エンターを押すところです。データがスマホの外に出る前に、スマホはまず、指がどのキーにふれたのか、アドレスバーの文字が何を意味するのかを読み解かなければなりません。
            </>
          }
        />
      </p>

      <h2>
        <T en="The glass feels a point, not a letter" ja="ガラスが感じるのは文字ではなく点" />
      </h2>
      <p>
        <T
          en={
            <>
              A phone screen is a sheet of glass with a grid of transparent wires under it. The wires are made of a material such as indium
              tin oxide. One set runs across and the other runs down. Your finger conducts electricity, so it changes the{" "}
              <strong>capacitance</strong> at the crossings near it. Capacitance is the ability to hold electric charge. A small chip called
              the touch controller measures every crossing many times a second, finds the center of the change, and reports one point as
              (x, y).
            </>
          }
          ja={
            <>
              スマホの画面は1枚のガラスで、その下に透明な電線の格子があります。電線は酸化インジウムスズ（ITO）などの材料でできていて、横に走る線と縦に走る線があります。指は電気を通すので、指が近づくと、そのあたりの交点の
              <strong>静電容量</strong>
              （電気をためる力）が変わります。タッチコントローラーという小さなチップが、1秒間に何度もすべての交点を測り、変化の中心を見つけて、1つの点
              (x, y) として報告します。
            </>
          }
        />
      </p>
      <p>
        <T
          en="The keyboard on the screen is only a picture. The keyboard software keeps a table of where each key is drawn. It looks up the reported point in that table and types the letter of the key it finds."
          ja="画面のキーボードは、ただの絵です。キーボードのソフトウェアは、どのキーがどこに描かれているかの表をもっています。コントローラーが報告した点をその表で調べ、そこにあるキーの文字を入力します。"
        />
      </p>
      <Stage
        title={{ en: "From finger to letter", ja: "指から文字へ" }}
        hint={{
          en: "Tap a few keys, or press the play button. Then tap right between two keys and see which letter you get.",
          ja: "キーをいくつかタップするか、再生ボタンを押してみましょう。次に、2つのキーのちょうど間をタップして、どちらの文字が入力されるかを見てください。",
        }}
      >
        <TouchKeyboard onEnter={setAddress} />
      </Stage>
      <p>
        <T
          en="This demo simplifies the sensor. It draws only the part of the grid under the keyboard, and it spreads every touch in a perfect circle. A real fingertip touches the glass in an oval that changes shape as you press."
          ja="このデモでは、センサーを単純にしてあります。キーボードの下の格子だけを描き、どのタッチもきれいな円の形に広がるようにしています。実際の指先がガラスにふれる部分はだ円形で、押し方によって形が変わります。"
        />
      </p>
      <RealPhotos ids={["touch-panel", "cern-touchscreens"]} />
      <Callout kind="idea">
        <p>
          <T
            en="Every tap on a phone goes through the same two steps. The touch controller reports one point, and the software looks up what is drawn there. A button in an app works the same way as a key on the keyboard."
            ja="スマホのタップは、どれも同じ2つの手順を通ります。タッチコントローラーが1つの点を報告し、ソフトウェアがそこに何が描かれているかを表で調べます。アプリのボタンも、キーボードのキーと同じしくみで動きます。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Read the address" ja="アドレスを読む" />
      </h2>
      <p>
        <T
          en={
            <>
              When you press Enter, the browser reads the text in the address bar. If it looks like a web address, the browser splits it into
              parts. In{" "}
              <code>{TRIP.url}</code>, <code>{TRIP.scheme}</code> is the <strong>scheme</strong>, which says how to talk to the other
              computer. <code>{TRIP.host}</code> is the <strong>host name</strong>, which names that computer. <code>{TRIP.path}</code> is
              the <strong>path</strong>, which says which file to ask it for.
            </>
          }
          ja={
            <>
              エンターを押すと、ブラウザはアドレスバーの文字を読みます。Webのアドレスらしければ、いくつかの部分に分けます。<code>{TRIP.url}</code>{" "}
              では、<code>{TRIP.scheme}</code> が<strong>スキーム</strong>で、相手のコンピューターとの通信のしかたを表します。
              <code>{TRIP.host}</code> は<strong>ホスト名</strong>で、そのコンピューターの名前です。<code>{TRIP.path}</code> は
              <strong>パス</strong>で、どのファイルをたのむかを表します。
            </>
          }
        />
      </p>
      <p>
        <T
          en="An address also has a port, a number that picks one program on the host. You almost never type it, because each scheme has a standard one. The browser fills in 443 for https and 80 for http. If the text does not look like an address at all, the browser sends it to a search engine instead."
          ja="アドレスには、ポートという番号もあります。相手のコンピューターの中の、どのプログラムと話すかを決める番号です。スキームごとに決まった番号があるので、ふつうは入力しません。https なら443、http なら80を、ブラウザが自動で補います。文字がまったくアドレスらしくなければ、ブラウザはかわりにその文字を検索エンジンに送ります。"
        />
      </p>
      <Stage
        title={{ en: "Take the address apart", ja: "アドレスを分解する" }}
        hint={{
          en: "Edit the address or pick an example. Try one with no https, and one with spaces. Press Enter on the keyboard above to send your own text here.",
          ja: "アドレスを書きかえるか、例を選んでみましょう。https のないものや、空白の入ったものも試してください。上のキーボードでエンターを押すと、入力した文字がここに届きます。",
        }}
      >
        <UrlDissector value={address} onChange={setAddress} />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Tim Berners-Lee, who invented the web, said in 2009 that the two slashes in http:// and https:// were never needed. He added them when he designed web addresses in the early 1990s."
            ja="Webを発明したティム・バーナーズ＝リーは2009年に、http:// や https:// の2本のスラッシュは本当はいらなかったと語りました。このスラッシュは、彼が1990年代のはじめにWebのアドレスを設計したときに入れたものです。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
