import { MotionConfig } from "motion/react";
import { RealPhotos } from "../components/RealPhotos";
import { Callout, Stage } from "../components/ui";
import { T } from "../i18n";
import { Handshake } from "./connection/ThreeWay";
import { LossyLine } from "./connection/LossyLine";
import { TlsStage } from "./connection/TlsDemo";
import "./Connection.css";

export default function ConnectionLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The phone now knows the server's address, 203.0.113.80. Before it asks for the page, it opens a
              connection to the server's port 443. Two protocols build that connection. <strong>TCP</strong> makes it
              reliable, and <strong>TLS</strong> makes it private.
            </>
          }
          ja={
            <>
              スマホは、サーバーのアドレスが 203.0.113.80 だとわかりました。ページをたのむ前に、サーバーのポート443への通り道（コネクション）を開きます。この通り道は2つのプロトコルでつくります。
              <strong>TCP</strong>が通り道を確かなものにし、<strong>TLS</strong>が秘密のものにします。
            </>
          }
        />
      </p>

      <h2>
        <T en="Three messages open the line" ja="3つのメッセージで通り道を開く" />
      </h2>
      <p>
        <T
          en={
            <>
              IP carries each packet on its own. Some packets get lost, and some arrive out of order. TCP fixes this by
              giving every byte it sends a number, called a <strong>sequence number</strong>. Before any data flows, the
              two sides trade starting numbers in three messages: SYN, SYN-ACK, and ACK. An ACK, short for
              acknowledgment, names the next number its sender expects.
            </>
          }
          ja={
            <>
              IPは、パケットを1つずつばらばらに運びます。とちゅうで失われるパケットもあれば、順番が入れかわって届くパケットもあります。TCPは、送るバイトの1つ1つに番号をつけてこれを解決します。この番号を
              <strong>シーケンス番号</strong>
              といいます。データを送る前に、両方が最初の番号を3つのメッセージで伝え合います。SYN、SYN-ACK、ACKです。ACKは受け取りの返事で、次に待っている番号を伝えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The three-way handshake", ja: "3回のあいさつ（3ウェイハンドシェイク）" }}
        hint={{
          en: "Guess each ACK number before it arrives, or click Next step. Then try random starting numbers.",
          ja: "ACKの番号を、届く前に予想してみましょう。「次へ」で進めてもかまいません。そのあと、最初の番号をランダムにして試しましょう。",
        }}
      >
        <Handshake />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Real TCP picks each starting number at random from 4,294,967,296 possible values. A random start makes it hard for an attacker to forge segments that fit into someone else's connection."
            ja="本物のTCPは、最初の番号を4,294,967,296通りの中からランダムに選びます。最初の番号がランダムだと、攻撃する人が他人の通り道にまぎれこむにせのセグメントをつくりにくくなります。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["tcp-inventors"]} />

      <h2>
        <T en="Lost pieces come back" ja="失われたピースは送り直される" />
      </h2>
      <p>
        <T
          en={
            <>
              The server sends the page in numbered pieces called <strong>segments</strong>. The phone answers each one
              with an ACK that names the next byte it still needs. When a segment goes missing, the ACKs keep asking for
              the same byte. The server waits a set time for an ACK, then <strong>retransmits</strong> the missing
              segment. Meanwhile the phone holds the later segments aside and puts everything back in order.
            </>
          }
          ja={
            <>
              サーバーは、ページを番号つきのピースに分けて送ります。このピースを<strong>セグメント</strong>
              といいます。スマホは1つ届くたびに、まだ足りない次のバイトの番号をACKで返します。セグメントが1つ失われると、ACKは同じバイトを求め続けます。サーバーは決まった時間だけACKを待ち、来なければ失われたセグメントを
              <strong>再送</strong>します。そのあいだスマホは後ろのセグメントを取っておき、最後に全部を正しい順番に並べます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Real TCP fits about 1,460 bytes into each segment, so this 119-byte page would travel in one. The demo cuts it into four. Real TCP also resends early when three repeated ACKs arrive, and it waits twice as long after each timeout."
          ja="本物のTCPは1つのセグメントに約1,460バイト入れるので、この119バイトのページなら1つで届きます。この図では4つに分けています。また本物のTCPは、同じACKが3回続けて届くと早めに再送し、時間切れが起きるたびに待ち時間を2倍にのばします。"
        />
      </p>
      <Stage
        title={{ en: "A line that loses pieces", ja: "ピースを失う通り道" }}
        hint={{
          en: "Press Play, then click a piece while it flies. Try losing the resend too.",
          ja: "「再生」を押して、飛んでいるピースをクリックしましょう。再送されたピースも失わせてみましょう。",
        }}
      >
        <LossyLine />
      </Stage>

      <h2>
        <T en="A private line: TLS" ja="秘密の通り道：TLS" />
      </h2>
      <p>
        <T
          en={
            <>
              Anyone on the same Wi-Fi can capture the phone's packets. <strong>TLS</strong> encrypts the bytes inside
              TCP, so only the phone and the server can read them. First the two sides agree on a key. Each one picks a
              secret number and sends only a public number made from it. Each side then combines its own secret with
              the other's public number, and both get the same key. Someone who sees both public numbers still cannot
              work out the key.
            </>
          }
          ja={
            <>
              同じWi-Fiにいる人なら、だれでもスマホのパケットを拾えます。<strong>TLS</strong>
              はTCPの中を流れるバイトを暗号化して、スマホとサーバーにしか読めないようにします。まず両方で鍵を決めます。それぞれが秘密の数を1つ選び、そこからつくった公開してよい数だけを送ります。そして自分の秘密の数と相手の公開の数を組み合わせると、両方が同じ鍵を手に入れます。公開の数を2つとも見た人でも、鍵はわかりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In the demo, <code>5^4</code> means 5 × 5 × 5 × 5, and <code>x mod 23</code> means the remainder after
              dividing x by 23. The numbers are tiny, so a
              person could find the secret by trying every number up to 22. Real TLS 1.3 usually uses a method called X25519,
              whose numbers are about 77 digits long. The server also sends a <strong>certificate</strong>. It ties a
              public key to the name www.example.com, and the server proves that it holds the matching private key. A
              certificate authority that the phone already trusts signs the certificate.
            </>
          }
          ja={
            <>
              図の <code>5^4</code> は 5 × 5 × 5 × 5 のこと、<code>x mod 23</code>{" "}
              は、xを23で割ったあまりという意味です。ここでは数がとても小さいので、22までの数を全部ためせば秘密の数がわかってしまいます。本物のTLS
              1.3はふつう X25519 という方法を使い、その数は約77けたもあります。サーバーは<strong>証明書</strong>
              も送ります。証明書は、ある公開鍵が www.example.com のものだと示し、サーバーはその鍵と対になる秘密の鍵をもっていることを証明します。証明書には、スマホが前から信頼している認証局が署名しています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "TLS 1.3, simplified", ja: "TLS 1.3（簡単にしたもの）" }}
        hint={{
          en: "Step through the handshake and move the phone's secret. Then switch TLS off and edit the message.",
          ja: "あいさつを1つずつ進めて、スマホの秘密の数を動かしてみましょう。次にTLSを切って、中身を書きかえてみましょう。",
        }}
      >
        <TlsStage />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="The padlock in the address bar means the TLS handshake worked and the certificate names the site in the address bar. It does not tell you whether the people who run the site are honest."
            ja="アドレスバーの錠前マークは、TLSのあいさつがうまくいき、証明書にアドレスバーのサイト名が書かれていたという意味です。そのサイトを運営する人が正直かどうかまでは教えてくれません。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
