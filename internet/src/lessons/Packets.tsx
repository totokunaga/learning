import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { Envelopes } from "./packets/Envelopes";
import { SplitDemo } from "./packets/SplitDemo";
import "./Packets.css";

export default function PacketsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              DNS gave the phone the server's address, <code>203.0.113.80</code>. The browser now has a short request to
              send: <code>GET /hello.html</code>. Before the request leaves the phone, several programs wrap it one after
              another. Each one puts it in an envelope with its own label. The wrapped request is a <strong>packet</strong>.
            </>
          }
          ja={
            <>
              DNSのおかげで、スマホはサーバーのアドレス <code>203.0.113.80</code>{" "}
              を知りました。ブラウザが送りたいのは、<code>GET /hello.html</code>{" "}
              という短いリクエストです。スマホを出る前に、いくつかのプログラムが順番に、このリクエストを封筒で包みます。どの封筒にも、包んだプログラムのラベルがつきます。包み終わったものが<strong>パケット</strong>です。
            </>
          }
        />
      </p>

      <h2>
        <T en="Envelopes inside envelopes" ja="封筒の中に封筒" />
      </h2>
      <p>
        <T
          en={
            <>
              Each program is called a <strong>layer</strong>, and each layer has one job. TLS encrypts the request. TCP
              adds port numbers, which say which program at each end the data is for. IP adds the addresses of the phone
              and the server. Wi-Fi adds the hardware addresses of the phone and the router, because this first hop
              connects only those two devices. Each layer treats what it gets from the layer above as one sealed bundle.
              It writes its own label on the front, and that label is the <strong>header</strong>. Wrapping data this way
              is called <strong>encapsulation</strong>.
            </>
          }
          ja={
            <>
              それぞれのプログラムを<strong>層（レイヤー）</strong>とよび、どの層にも1つずつ仕事があります。TLSはリクエストを暗号化します。TCPはポート番号をつけます。ポート番号は、データが両はしの機器のどのプログラムあてかを表します。IPは、スマホとサーバーのアドレスをつけます。Wi-Fiは、スマホとルーターのハードウェアアドレスをつけます。最初の1区間でつながっているのは、この2台だけだからです。どの層も、上の層から受け取ったものは開けずに1つの包みとしてあつかい、その表に自分のラベルを書きます。このラベルが<strong>ヘッダー</strong>で、このように包んでいくことを<strong>カプセル化</strong>といいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Wrap the request", ja: "リクエストを包む" }}
        hint={{
          en: "Wrap the request one layer at a time. Then click each label and find the one that holds the server's IP address.",
          ja: "リクエストを1層ずつ包んでみましょう。次にラベルを1つずつクリックして、サーバーのIPアドレスが書かれたラベルをさがしましょう。",
        }}
      >
        <Envelopes />
      </Stage>
      <p>
        <T
          en={
            <>
              Each size in the demo is the smallest its standard allows. Real headers often carry extra options, and a
              real browser sends more header lines than this request does. So real packets are larger.
            </>
          }
          ja={
            <>
              このデモのバイト数は、どれも規格で許されるいちばん小さい値です。実際には、ヘッダーに追加の情報がつくことが多く、ブラウザもこのリクエストより多くのヘッダーの行を送ります。そのため、実際のパケットはもっと大きくなります。
            </>
          }
        />
      </p>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of a letter inside an envelope inside a parcel. The courier reads only the parcel label. In the same
                way, the router throws away the Wi-Fi label and puts a new outer label on the packet for the next hop. The
                IP label inside stays the same all the way to the server.
              </>
            }
            ja={
              <>
                手紙を封筒に入れ、それをさらに小包に入れるところを思いうかべてください。配達員が読むのは、小包のラベルだけです。同じように、ルーターはWi-Fiのラベルを捨てて、次の区間用の新しいラベルを外側につけます。中にあるIPのラベルは、サーバーに着くまで変わりません。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Too big for one packet" ja="1つのパケットに入りきらない" />
      </h2>
      <p>
        <T
          en={
            <>
              Our request fits in one packet, but a photo does not. Most networks, including home Wi-Fi, carry IP packets
              of at most 1,500 bytes. After 20 bytes for the IP header and 20 for the TCP header, 1,460 bytes are left for
              data. So the sender cuts a big file into pieces, and each piece travels in its own packet. TCP writes a{" "}
              <strong>sequence number</strong> on each piece. The number says where the piece's first byte sits in the
              file, counting from 0.
            </>
          }
          ja={
            <>
              今回のリクエストは1つのパケットに入りますが、写真は入りません。家のWi-Fiをふくめ、ほとんどのネットワークが一度に運べるIPパケットは、最大1,500バイトです。IPヘッダーの20バイトとTCPヘッダーの20バイトを引くと、データに使えるのは1,460バイトです。そこで送る側は、大きなファイルをいくつかのかけらに切り分け、かけらを1つずつ別のパケットに入れます。TCPは、かけらごとに<strong>シーケンス番号</strong>を書きます。この番号は、かけらの最初のバイトがファイルの何バイト目かを、0から数えたものです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Packets of one file can take different routes and wait in different queues, so they may arrive out of order.
              The receiver sorts them by sequence number and puts the file back together.
            </>
          }
          ja={
            <>
              同じファイルのパケットでも、別々の道を通ったり、別々の場所で待たされたりします。そのため、届く順番がばらばらになることがあります。受け取る側はシーケンス番号の順に並べ直して、元のファイルを組み立て直します。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Cut, mix, and reassemble", ja: "切って、まぜて、組み立て直す" }}
        hint={{
          en: "Send the picture, watch it arrive scrambled, then sort the packets. Change the file size and count the packets.",
          ja: "絵を送ると、ばらばらの順番で届きます。届いたら、パケットを並べ直してみましょう。ファイルの大きさを変えて、パケットの数も数えてみましょう。",
        }}
      >
        <SplitDemo />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The first message on the ARPANET, the network that grew into the internet, went from UCLA to the Stanford
                Research Institute on 29 October 1969. Charley Kline typed <code>login</code>, and the receiving computer
                crashed after two letters. The first word the network carried was "lo".
              </>
            }
            ja={
              <>
                ARPANETは、のちにインターネットへと育ったネットワークです。その最初のメッセージは、1969年10月29日にカリフォルニア大学ロサンゼルス校（UCLA）からスタンフォード研究所へ送られました。チャーリー・クラインが{" "}
                <code>login</code>{" "}
                と打ちこむと、相手側のコンピューターは2文字を受け取ったところで止まってしまいました。こうして、ネットワークが最初に運んだ言葉は「lo」になりました。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["imp-panel"]} />
    </MotionConfig>
  );
}
