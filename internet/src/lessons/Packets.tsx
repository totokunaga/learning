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
              send: <code>GET /hello.html</code>. Before it leaves the phone, several programs each wrap it in an envelope
              with a label of their own. The wrapped request is a <strong>packet</strong>.
            </>
          }
          ja={
            <>
              DNSのおかげで、スマホはサーバーのアドレス <code>203.0.113.80</code>{" "}
              を知りました。ブラウザには、<code>GET /hello.html</code>{" "}
              という短いリクエストがあります。これがスマホを出る前に、いくつかのプログラムが順番に、自分のラベルつきの封筒で包みます。包み終わったものが<strong>パケット</strong>です。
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
              Each program is a <strong>layer</strong>, and each one has one job. TLS encrypts the request. TCP adds port
              numbers, which say which program on each end the data is for. IP adds the addresses of the phone and the
              server. Wi-Fi adds the hardware addresses of the phone and the router, the only two devices this first hop
              connects. Each layer treats everything it gets from the layer above as one sealed bundle and writes its
              label, the <strong>header</strong>, on the front. This is called <strong>encapsulation</strong>.
            </>
          }
          ja={
            <>
              それぞれのプログラムを<strong>層（レイヤー）</strong>とよび、どの層にも1つずつ仕事があります。TLSはリクエストを暗号化します。TCPは、両はしのどのプログラムあてのデータかを表すポート番号をつけます。IPは、スマホとサーバーのアドレスをつけます。Wi-Fiは、最初の1区間をつなぐ2台、スマホとルーターのハードウェアアドレスをつけます。どの層も、上の層から受け取ったものを中身の見えない1つの包みとしてあつかい、表に自分のラベルを書きます。このラベルが<strong>ヘッダー</strong>で、包んでいくことを<strong>カプセル化</strong>といいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Wrap the request", ja: "リクエストを包む" }}
        hint={{
          en: "Wrap the request one layer at a time. Then click each label and find the one that holds the server's IP address.",
          ja: "リクエストを1層ずつ包んでみましょう。次に各ラベルをクリックして、サーバーのIPアドレスが書かれたラベルをさがしましょう。",
        }}
      >
        <Envelopes />
      </Stage>
      <p>
        <T
          en={
            <>
              The sizes in the demo are the smallest each standard allows. Real headers often carry extra options, and a
              real browser sends more header lines than this request, so a real packet is a little larger.
            </>
          }
          ja={
            <>
              このデモのバイト数は、それぞれの規格で許されるいちばん小さい値です。本物のヘッダーにはよく追加の情報がつき、本物のブラウザはこのリクエストより多くの行を送るので、本物のパケットはもう少し大きくなります。
            </>
          }
        />
      </p>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of a letter inside an envelope inside a parcel. The courier reads only the parcel label. At the
                router, the Wi-Fi label is thrown away and the packet gets a new outer label for the next hop. The IP label
                inside stays the same all the way to the server.
              </>
            }
            ja={
              <>
                手紙を封筒に入れ、それをさらに小包に入れるところを思いうかべてください。配達する人が読むのは小包のラベルだけです。ルーターに着くとWi-Fiのラベルは捨てられ、パケットは次の区間用の新しい外側のラベルをもらいます。中にあるIPのラベルは、サーバーに着くまで変わりません。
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
              Our request fits in one packet, but a photo does not. Most networks, including Wi-Fi at home, carry at most
              1,500 bytes of IP packet at a time. After 20 bytes for the IP header and 20 for the TCP header, 1,460 bytes are left
              for data. So the sender cuts a big file into pieces. TCP writes a <strong>sequence number</strong> on each
              piece. It is the position of the piece's first byte in the file, counted from 0.
            </>
          }
          ja={
            <>
              今回のリクエストは1つのパケットに入りますが、写真は入りません。家のWi-Fiをふくめ、ほとんどのネットワークが一度に運べるIPパケットは、最大1,500バイトです。IPヘッダーの20バイトとTCPヘッダーの20バイトを引くと、データに使えるのは1,460バイトです。そこで送る側は、大きなファイルを小さく切り分けます。TCPは切ったものそれぞれに<strong>シーケンス番号</strong>を書きます。これは、そのかけらの最初のバイトがファイルの何バイト目にあたるかを、0から数えた数です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Packets of one file can take different routes and wait in different queues, so they may arrive out of order.
              The receiver sorts them by sequence number and gets the file back.
            </>
          }
          ja={
            <>
              同じファイルのパケットでも、通る道や待たされる場所がちがうことがあるので、届く順番がばらばらになることがあります。受け取る側はシーケンス番号の順に並べ直して、元のファイルをとりもどします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Cut, mix, and reassemble", ja: "切って、まぜて、組み立て直す" }}
        hint={{
          en: "Send the picture, watch it arrive scrambled, then sort the packets. Change the file size and count the packets.",
          ja: "絵を送ると、バラバラの順番で届きます。そのあとパケットを並べ直してみましょう。ファイルの大きさを変えて、パケットの数も数えてみましょう。",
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
                インターネットのもとになったネットワーク、ARPANETで最初のメッセージが送られたのは、1969年10月29日です。カリフォルニア大学ロサンゼルス校（UCLA）からスタンフォード研究所へ、チャーリー・クラインが{" "}
                <code>login</code>{" "}
                と打ちこみましたが、受け取る側のコンピューターは2文字で止まってしまいました。ネットワークが最初に運んだ言葉は「lo」でした。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["imp-panel"]} />
    </MotionConfig>
  );
}
