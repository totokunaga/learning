import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { RouterHops } from "./routing/RouterHops";
import { Traceroute } from "./routing/Traceroute";
import "./Routing.css";

export default function RoutingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The fiber carries the packet to the internet provider. From there it crosses several networks owned by
              different companies before it reaches <code>203.0.113.80</code>. Wherever networks meet, there is a{" "}
              <strong>router</strong>. A router is a computer whose only job is to pass packets on. No router knows the
              whole way.
            </>
          }
          ja={
            <>
              光ファイバーは、パケットをプロバイダまで運びます。そこからパケットは、別々の会社がもついくつものネットワークを通って{" "}
              <code>203.0.113.80</code>{" "}
              に向かいます。ネットワークとネットワークのつなぎ目には、<strong>ルーター</strong>
              があります。ルーターは、パケットを先へわたすことだけを仕事にするコンピューターです。道のりをすべて知っているルーターは1台もありません。
            </>
          }
        />
      </p>

      <h2>
        <T en="Each router knows one step" ja="ルーターが知っているのは次の一歩だけ" />
      </h2>
      <p>
        <T
          en={
            <>
              A router keeps a <strong>routing table</strong>. Each row names a group of addresses and the neighbor that
              packets for those addresses go to. For example, <code>203.0.113.0/24</code> means every address that starts
              with <code>203.0.113</code>. When a packet arrives, the router reads the destination in the IP header, finds
              the matching row, and forwards the packet to that neighbor. Each pass from one router to the next is a{" "}
              <strong>hop</strong>.
            </>
          }
          ja={
            <>
              ルーターは<strong>経路表（ルーティングテーブル）</strong>
              をもっています。表の各行には、アドレスのまとまりと、そのアドレスあてのパケットをわたすとなりの機器が書かれています。たとえば{" "}
              <code>203.0.113.0/24</code> は、<code>203.0.113</code>{" "}
              で始まるすべてのアドレスを表します。パケットが届くと、ルーターはIPヘッダーの宛先を読み、合う行をさがして、そのとなりの機器へパケットを送ります。ルーターからルーターへの1回の受けわたしを
              <strong>ホップ</strong>といいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Before forwarding, each router subtracts 1 from the packet's <strong>TTL</strong>. If that leaves 0, the
              router drops the packet. So if a packet from a phone gets caught in a loop, some router drops it within 64
              hops. It never circles forever.
            </>
          }
          ja={
            <>
              パケットを送り出す前に、ルーターはパケットの<strong>TTL</strong>
              から1を引きます。0になったら、ルーターはそのパケットを捨てます。そのため、スマホから出たパケットが同じところをぐるぐる回ってしまっても、64ホップ以内に捨てられます。永遠に回り続けることはありません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Follow the packet hop by hop", ja: "パケットを1ホップずつ追う" }}
        hint={{
          en: "Play the trip. Then click a link on the path to break it, reset, and play again. Click any router to read its table.",
          ja: "まず再生してみましょう。次に、通り道の線をクリックして切り、最初からもう一度再生しましょう。ルーターをクリックすると経路表が見られます。",
        }}
      >
        <RouterHops />
      </Stage>
      <RealPhotos ids={["cisco-ags", "carrier-router"]} />
      <p>
        <T
          en={
            <>
              One more change happens at the home router. The address <code>192.168.1.23</code> works only inside the
              home. So before the packet leaves, the router swaps that address for its own public address. When the
              answer comes back, the router puts the phone's address back. This is called NAT.
            </>
          }
          ja={
            <>
              家のルーターでは、もう1つ書きかえが起きます。<code>192.168.1.23</code>{" "}
              というアドレスは家の中でしか使えません。そこでルーターは、パケットが出ていく前に、このアドレスを自分の公開アドレスに書きかえます。返事が帰ってきたら、スマホのアドレスにもどします。これをNATといいます。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Real routers fill their tables automatically. Inside one company's network, a protocol such as OSPF finds
                the fastest paths. Between companies, BGP carries offers like "send traffic for these addresses to me."
                Each company picks routes by its business agreements, not only by the number of hops. When a link breaks,
                these protocols rewrite the tables.
              </>
            }
            ja={
              <>
                実際のルーターは、経路表を自動でうめていきます。1つの会社のネットワークの中では、OSPFのようなプロトコルが速い道すじをさがします。会社と会社の間では、BGPが「このアドレスあてのデータはこちらへ」という知らせを運びます。各社はホップ数だけでなく、会社どうしの契約もふまえて道を選びます。線が切れると、これらのプロトコルが表を書きかえます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Find the path with TTL" ja="TTLで道のりを調べる" />
      </h2>
      <p>
        <T
          en={
            <>
              You cannot ask the internet for the path, but you can find it with a trick. Send a test packet, called a
              probe, with TTL 1. The first router lowers the TTL to 0, drops the probe, and sends back a "time exceeded"
              message that includes its own address. Send another probe with TTL 2, and the second router answers. Keep
              going until the server itself replies. The tool that does this is called <code>traceroute</code>. It also
              measures how long each answer takes.
            </>
          }
          ja={
            <>
              インターネットに道のりをたずねることはできませんが、ちょっとした工夫で調べられます。TTLを1にした、調べるためのパケットを送ります。最初のルーターはTTLを0にしてパケットを捨て、自分のアドレス入りの「時間切れ」メッセージを返します。TTLを2にすると、2台目のルーターが返事をします。サーバー自身が返事をするまで、これを続けます。この方法で調べる道具が
              <code>traceroute</code>
              です。tracerouteは、返事が来るまでの時間もはかります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Run traceroute", ja: "tracerouteを実行する" }}
        hint={{
          en: "Send probes one TTL at a time. Find the hop where the round-trip time jumps, and think about which cable that hop crosses.",
          ja: "TTLを1つずつ増やして送ってみましょう。往復時間が急に増えるホップを見つけて、そこでどんなケーブルを通るのか考えてみましょう。",
        }}
      >
        <Traceroute />
      </Stage>
      <p>
        <T
          en={
            <>
              In this example the jump comes at the 9,000 km undersea cable, which adds about 90 ms to the round trip,
              just as the fiber lesson predicted. The delays in this network are made up to match that. Real traceroute
              output changes from second to second.
            </>
          }
          ja={
            <>
              この例では、9,000kmの海底ケーブルのところで往復時間が約90ms増えます。光ファイバーのレッスンで計算したとおりです。このネットワークの遅延は、それに合わせてつくったものです。実際のtracerouteでは、結果が1秒ごとに変わります。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Van Jacobson wrote the first traceroute in 1987, from a suggestion by Steve Deering. By default it still
                sends three probes per hop and gives up after 30 hops.
              </>
            }
            ja={
              <>
                最初のtracerouteは、1987年にヴァン・ジェイコブソンが、スティーブ・ディアリングの提案をもとに書きました。今でも初期設定では、1ホップにつき3つのパケットを送って調べ、30ホップで打ち切ります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
