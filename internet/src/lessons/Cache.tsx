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
              Before the browser sends anything over the air, it checks whether it already has the page. A saved copy is called a{" "}
              <strong>cache</strong>. If you opened <code>{TRIP.path}</code> a minute ago, a copy may still be on the phone, and reading it
              there is at least a thousand times faster than asking the server again.
            </>
          }
          ja={
            <>
              ブラウザは、電波で何かを送る前に、そのページをもうもっていないかを調べます。保存したコピーを<strong>キャッシュ</strong>
              といいます。1分前に <code>{TRIP.path}</code>{" "}
              を開いていれば、コピーがまだスマホに残っているかもしれません。そこから読むほうが、サーバーにもう一度たのむより1000倍以上速いのです。
            </>
          }
        />
      </p>

      <h2>
        <T en="Memory, then disk, then the network" ja="メモリ、ディスク、そしてネットワーク" />
      </h2>
      <p>
        <T
          en={
            <>
              The browser looks in two places on the phone. The <strong>memory cache</strong> is in RAM, which is fast but empties when the
              app closes. The <strong>disk cache</strong> is in the phone's flash storage, which is slower but keeps its contents when the
              phone restarts. Only when both have no copy does the request leave the phone.
            </>
          }
          ja={
            <>
              ブラウザは、スマホの中の2か所を探します。<strong>メモリキャッシュ</strong>
              はRAMの中にあり、速いのですが、アプリを閉じると空になります。<strong>ディスクキャッシュ</strong>
              はスマホのフラッシュメモリの中にあり、メモリより遅いのですが、スマホを再起動しても中身が残ります。どちらにもコピーがないときだけ、リクエストはスマホの外に出ます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Here are rough times for reading a small file. Memory takes about 0.001 ms, flash storage about 0.1 ms, and a trip to a server and back about 100 ms. Each step down is 100 to 1,000 times slower than the one above it."
          ja="小さなファイルを読む、おおよその時間を見てみましょう。メモリからは約0.001ms、フラッシュメモリからは約0.1ms、サーバーまで行って帰ってくると約100msです。1段下がるごとに、100倍から1,000倍遅くなります。"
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
            en="Stretch time so that reading from memory takes 1 second. Then reading from flash storage takes about 100 seconds, close to 2 minutes. A trip to the server takes about 100,000 seconds, which is more than a whole day."
            ja="メモリから読む時間が1秒になるように、時間を引きのばしてみましょう。すると、フラッシュメモリからは約100秒で、2分近くかかります。サーバーまでの往復は約10万秒で、まる1日以上かかります。"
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
              A copy goes out of date when the server changes the page. So with every page, the server sends a rule in a header field called{" "}
              <code>Cache-Control</code>. <code>Cache-Control: max-age=3600</code> means the copy stays <strong>fresh</strong> for 3,600
              seconds, which is one hour. While a copy is fresh, the browser uses it and sends nothing at all.
            </>
          }
          ja={
            <>
              サーバーがページを変えると、コピーは古くなります。そこでサーバーは、ページといっしょに <code>Cache-Control</code>{" "}
              というヘッダーフィールドで決まりを送ります。<code>Cache-Control: max-age=3600</code> は、コピーが3,600秒、つまり1時間は
              <strong>新しい</strong>ままという意味です。コピーが新しいあいだ、ブラウザはそれを使い、何も送りません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              After that the copy is <strong>stale</strong>, but its contents may still be right. The server also sent an <code>ETag</code>,
              a label for that version of the page. The browser sends the label back and asks whether the page changed. If it has not, the
              server answers <code>304 Not Modified</code> with no page attached, so the whole page does not travel again.
            </>
          }
          ja={
            <>
              その時間がすぎるとコピーは<strong>古く</strong>なりますが、中身はまだ正しいかもしれません。サーバーは <code>ETag</code>{" "}
              という、そのページの版を表すラベルも送っています。ブラウザはそのラベルを送り返して、ページが変わったかをたずねます。変わっていなければ、サーバーはページをつけずに{" "}
              <code>304 Not Modified</code> と答えるので、ページをまるごと送り直さずにすみます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The freshness clock", ja: "新しさの時計" }}
        hint={{
          en: "Keep max-age=3600 and drag the age past one hour. Then tick the box to change the page, and try no-cache and no-store.",
          ja: "max-age=3600 のまま、コピーの古さを1時間より先へ動かしてみましょう。次にチェックを入れてページを変え、no-cache と no-store も試してください。",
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
              スマホが保存するのは、ページだけではありません。スマホのOSは、DNSの答え、つまりホスト名ごとに調べたIPアドレスもキャッシュしています。1分前に{" "}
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
                You can watch this on a computer. In Chrome's developer tools, the Network panel marks a file that never left the computer
                with <code>(memory cache)</code> or <code>(disk cache)</code>.
              </>
            }
            ja={
              <>
                コンピューターで、これを実際に見られます。Chromeのデベロッパーツールの「ネットワーク」パネルでは、コンピューターの外に出なかったファイルに{" "}
                <code>(memory cache)</code> や <code>(disk cache)</code> と表示されます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
