import { MotionConfig } from "motion/react";
import { RealPhotos } from "../components/RealPhotos";
import { Callout, Stage } from "../components/ui";
import { T } from "../i18n";
import { RequestBuilder } from "./http/RequestBuilder";
import { ResponseAnatomy } from "./http/ResponseAnatomy";
import "./Http.css";

export default function HttpLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The connection is open and private. Now the phone uses it to ask for the page. The two sides follow a
              protocol called <strong>HTTP</strong>. The phone sends one <strong>request</strong>, and the server sends
              one <strong>response</strong> back.
            </>
          }
          ja={
            <>
              通り道が開き、秘密も守られるようになりました。いよいよ、スマホがページをたのみます。このやりとりの約束ごとが
              <strong>HTTP</strong>です。スマホが<strong>リクエスト</strong>を1つ送り、サーバーが
              <strong>レスポンス</strong>を1つ返します。
            </>
          }
        />
      </p>

      <h2>
        <T en="A request is a few lines of text" ja="リクエストは数行のテキスト" />
      </h2>
      <p>
        <T
          en={
            <>
              An HTTP/1.1 request starts with a request line that holds a <strong>method</strong>, a path, and the
              version. GET asks for a file. HEAD asks only for the headers that GET would get, without the file.{" "}
              <strong>Header fields</strong> come next, one per line. Host, for example, names the site. A blank line
              ends the request. HTTP/2 and HTTP/3 carry the same method, path, and headers, but they send them as binary
              frames instead of lines of text.
            </>
          }
          ja={
            <>
              HTTP/1.1のリクエストは、<strong>メソッド</strong>
              、パス、バージョンが並んだ1行目（リクエスト行）から始まります。GETはファイルをたのみ、HEADはファイルぬきでヘッダーだけをたのみます。そのあとに
              <strong>ヘッダーフィールド</strong>
              が1行に1つずつ続きます。たとえば Host は、どのサイトかを伝えます。最後の空の行で、リクエストは終わります。HTTP/2やHTTP/3も同じメソッド、パス、ヘッダーを運びますが、文字の行ではなく、コンピューターが読みやすい決まった形のかたまり（バイナリのフレーム）にして送ります。
            </>
          }
        />
      </p>

      <h2>
        <T en="The status code says what happened" ja="ステータスコードが結果を伝える" />
      </h2>
      <p>
        <T
          en={
            <>
              The first line of the response holds a three-digit <strong>status code</strong>. 200 means "here it is."
              301 means the file moved, and the Location header says where. 304 means the phone's copy is still good,
              so no body follows. 404 means the server has nothing at that path. The first digit tells you what kind of
              answer it is. 2 means success, 3 sends the browser to another place or back to its own copy, 4 means a
              problem with the request, and 5 means a failure on the server.
            </>
          }
          ja={
            <>
              レスポンスの1行目には、3けたの<strong>ステータスコード</strong>
              が入っています。200は「はい、どうぞ」という返事です。301は、ファイルが引っこしたことを表します。行き先は Location
              ヘッダーに書かれています。304はスマホのコピーがまだ使えるという意味なので、本文は送られません。404は、そのパスには何もないという知らせです。最初の数字はコードの種類を表します。2は成功、3は別の場所や手元のコピーへの案内、4はリクエスト側の問題、5はサーバー側の失敗です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build a request", ja: "リクエストを組み立てる" }}
        hint={{
          en: "Try all three paths. Then pick /hello.html and check the box. When /old-page answers 301, press Follow Location.",
          ja: "3つのパスを全部ためしましょう。次に /hello.html を選んで、チェックを入れてみましょう。/old-page で301が返ってきたら、「Location の場所へ行く」を押しましょう。",
        }}
      >
        <RequestBuilder />
      </Stage>
      <p>
        <T
          en="A web server is a program that runs on a computer like the ones below. It waits for requests, looks up each path, and sends back a response. A large data center holds thousands of these computers."
          ja="ウェブサーバーは、下の写真のようなコンピューターで動くプログラムです。リクエストを待ち、パスを調べ、レスポンスを返します。大きなデータセンターには、こうしたコンピューターが何千台も並んでいます。"
        />
      </p>
      <RealPhotos ids={["data-center"]} />

      <h2>
        <T en="Inside the response" ja="レスポンスの中身" />
      </h2>
      <p>
        <T
          en={
            <>
              Headers describe the <strong>body</strong> that follows them. Content-Type says the body is HTML in
              UTF-8. Content-Length says how many bytes to read. That number counts bytes, not characters. The page has
              109 characters but 119 bytes, because each Japanese character takes 3 bytes. Real servers also add a few
              more headers, such as Date.
            </>
          }
          ja={
            <>
              ヘッダーは、そのあとに続く<strong>本文（ボディ）</strong>
              について説明します。Content-Type は本文がUTF-8のHTMLだと伝え、Content-Length
              は何バイト読めばよいかを伝えます。この数は文字の数ではなく、バイトの数です。このページは109文字ですが119バイトあります。日本語の文字は1文字で3バイトを使うからです。実際のサーバーは、Date（日時）などのヘッダーもいくつか加えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Anatomy of a 200 response", ja: "200のレスポンスを分解する" }}
        hint={{ en: "Click each line to see what it does. Click the body to see its bytes.", ja: "1行ずつクリックして、役目を見てみましょう。本文をクリックすると、バイトが見えます。" }}
      >
        <ResponseAnatomy />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="The first web server ran on a NeXT computer at CERN, near Geneva, in 1990. Tim Berners-Lee wrote the server program, along with the first browser. A label on the machine warned people not to switch it off."
            ja="最初のウェブサーバーは1990年、ジュネーブ近くのCERNにあるNeXT社のコンピューターで動きました。ティム・バーナーズ＝リーが、最初のブラウザといっしょにこのサーバーのプログラムを書きました。本体には「電源を切らないで」という注意書きが貼られていました。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["first-web-server"]} />
    </MotionConfig>
  );
}
