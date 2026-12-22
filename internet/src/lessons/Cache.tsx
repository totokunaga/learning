import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { TRIP } from "./shared/trip";
import { CacheLadder } from "./cache/CacheLadder";
import { FreshnessClock } from "./cache/FreshnessClock";
import "./Cache.css";

export default function CacheLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Before the browser sends anything over the air, it checks whether it already has the page. The place where the browser saves
              copies of pages is called a <strong>cache</strong>. If you opened <code>{TRIP.path}</code> a minute ago, a copy may still be on
              the phone. Reading it from the phone is at least a thousand times faster than asking the server again.
            </>
          }
          ja={
            <>
              ブラウザは、電波で何かを送る前に、そのページをすでにもっていないかを調べます。ページのコピーを保存しておく場所を
              <strong>キャッシュ</strong>といいます。1分前に <code>{TRIP.path}</code>{" "}
              を開いていれば、コピーがまだスマホに残っているかもしれません。スマホの中から読めば、サーバーにもう一度たのむより1,000倍以上速く読めます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Memory, then disk, then the network" ja="まずメモリ、次にディスク、最後にネットワーク" />
      </h2>
      <p>
        <T
          en={
            <>
              The browser looks in two places on the phone. The <strong>memory cache</strong> is in RAM. It is fast, but it empties when the
              app closes. The <strong>disk cache</strong> is in the phone's flash storage. It is slower, but it keeps its contents when the
              phone restarts. The request leaves the phone only when neither cache has a copy.
            </>
          }
          ja={
            <>
              ブラウザは、スマホの中の2か所を探します。<strong>メモリキャッシュ</strong>
              はRAMの中にあります。速いかわりに、アプリを閉じると空になります。<strong>ディスクキャッシュ</strong>
              はスマホのフラッシュメモリの中にあります。RAMより遅いかわりに、スマホを再起動しても中身が消えません。どちらにもコピーがないときだけ、リクエストはスマホの外に出ます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Here are rough times for reading a small file. Memory takes about 0.001 ms, flash storage about 0.1 ms, and a trip to a server and back about 100 ms. Each step down is 100 to 1,000 times slower than the one above it."
          ja="小さなファイルを読むのにかかる、おおよその時間を見てみましょう。メモリからは約0.001ms、フラッシュメモリからは約0.1ms、サーバーまで行って帰ってくると約100msです。1段下がるごとに、100倍から1,000倍遅くなります。"
        />
      </p>
      <Stage
        title={{ en: "Where is the page?", ja: "ページはどこにある？" }}
        hint={{
          en: "Load the page twice. Then close the app and load it again. Finally, clear the browsing data and load it once more.",
          ja: "ページを2回読みこんでみましょう。次にアプリを閉じて、もう一度読みこみます。最後に閲覧データを消して、もう一度読みこんでください。",
        }}
      >
        <CacheLadder />
      </Stage>
      <RealPhotos ids={["phone-board-flash", "phone-board-a4"]} />
      <Callout kind="analogy">
        <p>
          <T
            en="Imagine that reading from memory took 1 second. On that scale, reading from flash storage takes about 100 seconds, close to 2 minutes. A trip to the server takes about 100,000 seconds, which is more than a whole day."
            ja="メモリから読むのに1秒かかるとして、ほかの時間も同じ割合でのばしてみましょう。するとフラッシュメモリからは約100秒、つまり2分近くかかります。サーバーまでの往復は約10万秒で、まる1日以上です。"
          />
        </p>
      </Callout>

      <h2>
        <T en="How long is a copy good?" ja="コピーはいつまで使える？" />
      </h2>
      <p>
        <T
          en={
            <>
              A copy goes out of date when the server changes the page. So the server sends a rule with every page, in a header field called{" "}
              <code>Cache-Control</code>. <code>Cache-Control: max-age=3600</code> means the copy stays <strong>fresh</strong> for 3,600
              seconds, which is one hour. While a copy is fresh, the browser uses it and sends nothing at all.
            </>
          }
          ja={
            <>
              サーバーがページを変えると、コピーは古くなります。そこでサーバーは、ページといっしょに <code>Cache-Control</code>{" "}
              というヘッダーフィールドで、コピーの使い方の決まりを送ります。<code>Cache-Control: max-age=3600</code>{" "}
              は、コピーが3,600秒、つまり1時間は<strong>新しい</strong>（有効な）ままという意味です。コピーが新しいあいだは、ブラウザはそのコピーを使い、ネットワークには何も送りません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              After that the copy is <strong>stale</strong>, but its contents may still be correct. The server also sent an{" "}
              <code>ETag</code>, a label for that version of the page. The browser sends the label back and asks whether the page has
              changed. If it has not, the server answers <code>304 Not Modified</code> with no page attached, so the whole page does not
              travel again.
            </>
          }
          ja={
            <>
              その時間がすぎると、コピーは<strong>古い</strong>（期限切れの）状態になります。それでも、中身はまだ正しいかもしれません。サーバーは、そのページの版を表すラベル{" "}
              <code>ETag</code> も送っています。ブラウザはそのラベルを送り返して、ページが変わったかをたずねます。変わっていなければ、サーバーはページをつけずに{" "}
              <code>304 Not Modified</code> と答えるので、ページをまるごと送り直さずにすみます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The freshness clock", ja: "新しさの時計" }}
        hint={{
          en: "Keep max-age=3600 and drag the age past one hour. Then tick the box to change the page, and try no-cache and no-store.",
          ja: "max-age=3600 のまま、保存してからの時間を1時間より先まで動かしてみましょう。次にチェックを入れてページを変え、no-cache と no-store も試してください。",
        }}
      >
        <FreshnessClock />
      </Stage>

      <h2>
        <T en="The phone saves names too" ja="スマホは名前も保存している" />
      </h2>
      <p>
        <T
          en={
            <>
              Pages are not the only thing the phone saves. The phone's operating system also keeps a cache of DNS answers, the IP addresses
              it found for host names. If the phone looked up <code>{TRIP.host}</code> a minute ago, it can skip all the work of the next
              lesson.
            </>
          }
          ja={
            <>
              スマホが保存するのは、ページだけではありません。スマホのOSは、DNSの答え、つまりホスト名ごとに調べたIPアドレスもキャッシュに保存しています。1分前に{" "}
              <code>{TRIP.host}</code> を調べたばかりなら、次のレッスンの作業をまるごと省けます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                You can watch this on a computer. In Chrome's developer tools, the Network panel shows <code>(memory cache)</code> or{" "}
                <code>(disk cache)</code> for each file the browser loaded without using the network.
              </>
            }
            ja={
              <>
                パソコンを使えば、このようすを実際に見られます。Chromeのデベロッパーツールを開くと、「ネットワーク」パネルで、ネットワークを使わずに読みこんだファイルに{" "}
                <code>(memory cache)</code> や <code>(disk cache)</code> と表示されます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
