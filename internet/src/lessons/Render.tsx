import { MotionConfig } from "motion/react";
import { RealPhotos } from "../components/RealPhotos";
import { Callout, Stage } from "../components/ui";
import { T } from "../i18n";
import { ByteDecoder } from "./render/ByteDecoder";
import { LayoutPaint } from "./render/LayoutPaint";
import { TreeBuilder } from "./render/TreeBuilder";
import "./Render.css";

export default function RenderLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="The phone now holds the page's 119 bytes. To the browser they are only numbers until it works on them. It decodes the bytes into characters, parses the characters into a tree, lays the tree out as boxes, and paints the boxes."
          ja="スマホは、ページの119バイトを受け取りました。ブラウザにとって、これはまだただの数の列です。ブラウザはバイトを文字に読みかえ（デコード）、文字を木の形に組み立て（パース）、木を箱に並べ（レイアウト）、箱に色をぬります（ペイント）。"
        />
      </p>

      <h2>
        <T en="Bytes become characters" ja="バイトが文字になる" />
      </h2>
      <p>
        <T
          en={
            <>
              Content-Type said the body is <strong>UTF-8</strong>. In UTF-8, a byte below 0x80 is one whole
              character, with the same number ASCII has used since 1963. 0x48 is 72, the number for H, and 0x69 is 105,
              the number for i. A character outside that range, such as こ, takes 2 to 4 bytes. The 1 bits at the front
              of the first byte say how many bytes there are, and each later byte starts with the bits 10.
            </>
          }
          ja={
            <>
              Content-Type は、本文が<strong>UTF-8</strong>
              だと伝えていました。UTF-8では、0x80より小さいバイトは1つで1文字です。番号は、1963年から使われているASCIIと同じです。0x48
              は72でHの番号、0x69 は105で小文字のiの番号です。「こ」のように、その範囲の外にある文字は2〜4バイトを使います。最初のバイトの先頭にある1の数がバイトの数を表し、後ろのバイトはどれも
              10 というビットで始まります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Decode UTF-8, one character at a time", ja: "UTF-8を1文字ずつ読む" }}
        hint={{
          en: "Step through the first few bytes. Then jump to こ and compare its three bytes with its number. You can also click any byte.",
          ja: "最初のいくつかのバイトを1つずつ読んでみましょう。次に「こ」まで進み、3つのバイトと文字の番号をくらべましょう。どのバイトをクリックしてもかまいません。",
        }}
      >
        <ByteDecoder />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Ken Thompson and Rob Pike designed UTF-8 in September 1992. Pike later wrote that it was drawn up on a placemat in a New Jersey diner. Its first 128 numbers match ASCII, so plain English text from decades earlier was already valid UTF-8."
            ja="UTF-8は、1992年9月にケン・トンプソンとロブ・パイクが考えました。パイクはのちに、ニュージャージー州の食堂でランチョンマットの上に書いて決めたと振り返っています。最初の128個の番号がASCIIと同じなので、何十年も前の英語の文章も、そのままUTF-8として読めました。"
          />
        </p>
      </Callout>

      <h2>
        <T en="Characters become a tree" ja="文字が木になる" />
      </h2>
      <p>
        <T
          en={
            <>
              Next the browser's parser cuts the characters into <strong>tokens</strong>: start tags such as{" "}
              <code>&lt;h1&gt;</code>, end tags such as <code>&lt;/h1&gt;</code>, and text. Each start tag makes an{" "}
              <strong>element</strong> inside the element that is still open. The result is the <strong>DOM tree</strong>
              , short for Document Object Model. Programs in the page, written in JavaScript, read and change this tree.
            </>
          }
          ja={
            <>
              次に、ブラウザのパーサー（解析するプログラム）が文字を<strong>トークン</strong>に区切ります。
              <code>&lt;h1&gt;</code> のような開始タグ、<code>&lt;/h1&gt;</code>{" "}
              のような終了タグ、そして文字です。開始タグは、そのとき開いている要素の中に新しい<strong>要素</strong>
              をつくります。できあがるのが<strong>DOMツリー</strong>
              です。DOMは Document Object Model の略です。ページの中のJavaScriptのプログラムは、この木を読んだり書きかえたりします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build the DOM tree", ja: "DOMツリーを組み立てる" }}
        hint={{
          en: "Press Next token and watch where each new node lands. The open elements decide where it goes.",
          ja: "「次のトークンへ」を押して、新しいノードがどこに入るかを見ましょう。入る場所は、開いている要素で決まります。",
        }}
      >
        <TreeBuilder />
      </Stage>
      <p>
        <T
          en="The demo skips the spaces and line breaks between tags. A real HTML parser keeps them as text nodes, and it also repairs broken HTML, such as a missing end tag. In 1991 Tim Berners-Lee published the first list of HTML tags, for the first web pages at CERN. Many of them, such as <title>, <h1>, and <p>, still work the same way."
          ja="この図では、タグとタグのあいだの空白や改行を飛ばしています。本物のHTMLパーサーはそれも文字のノードとして残し、終了タグが足りないようなこわれたHTMLも直して読みます。1991年、ティム・バーナーズ＝リーは、CERNの最初のウェブページのために、HTMLのタグの最初の一覧を公開しました。<title>、<h1>、<p> など、その多くは今も同じように使えます。"
        />
      </p>
      <RealPhotos ids={["berners-lee"]} />

      <h2>
        <T en="The tree becomes boxes and pixels" ja="木が箱になり、画素になる" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Layout</strong> gives every visible element a box with a position and a size. The head and its
              title make no box, and the title goes to the browser's tab instead. Elements such as h1 and p stack from
              top to bottom, each as wide as the screen allows, and their text breaks into lines that fit.{" "}
              <strong>Paint</strong> then decides the color of every pixel inside each box.
            </>
          }
          ja={
            <>
              <strong>レイアウト</strong>
              では、見える要素の1つ1つに、位置と大きさをもった箱を決めます。head とその中の title は箱をつくらず、title
              はブラウザのタブに表示されます。h1 や p のような要素は上から下へ積み重なり、画面の幅いっぱいに広がります。中の文字は、幅に収まるように行に分かれます。そのあと
              <strong>ペイント</strong>で、箱の中の画素1つ1つの色を決めます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="The demo uses the default sizes from the HTML standard and pretends every Latin letter has the same width. Real engines, such as Blink in Chrome and WebKit in Safari, also handle CSS, fonts whose letters have different widths, images, scrolling, and the line-breaking rules of each language."
          ja="この図は、HTMLの標準で決まっている初期の大きさを使い、英字はどれも同じ幅だとみなしています。ChromeのBlinkやSafariのWebKitのような本物のしくみは、CSS、文字ごとに幅のちがうフォント、画像、スクロール、言語ごとの改行のルールなども扱います。"
        />
      </p>
      <Stage
        title={{ en: "Layout, then paint", ja: "レイアウトしてから、ペイント" }}
        hint={{
          en: "Shrink the screen or raise the font size until こんにちは breaks into two lines. Type a long sentence into the <p> box. Then switch to Paint.",
          ja: "画面をせまくするか文字を大きくして、「こんにちは」を2行に分けてみましょう。<p> の欄に長い文を書いてから、「描画」に切りかえましょう。",
        }}
      >
        <LayoutPaint />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="Turning the phone sideways changes the screen width. The browser runs layout again for the new width and paints the new boxes."
            ja="スマホを横にすると、画面の幅が変わります。ブラウザは新しい幅でもう一度レイアウトし、新しい箱をペイントします。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
