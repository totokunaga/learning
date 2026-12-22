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
              The phone now knows the server's IP address, 203.0.113.80. Before it asks for the page, it opens a
              connection to port 443 on the server. Two protocols build that connection. <strong>TCP</strong> makes it
              reliable, and <strong>TLS</strong> makes it private.
            </>
          }
          ja={
            <>
              スマホは、サーバーのIPアドレスが 203.0.113.80 だとわかりました。ページをたのむ前に、サーバーのポート443との通り道（コネクション）を開きます。この通り道は2つのプロトコルでつくります。
              <strong>TCP</strong>は通り道を確実なものにし、<strong>TLS</strong>は秘密のものにします。
            </>
          }
        />
      </p>

      <h2>
        <T en="Three messages open the connection" ja="3つのメッセージで通り道を開く" />
      </h2>
      <p>
        <T
          en={
            <>
              IP carries each packet on its own. Some packets get lost, and some arrive out of order. TCP fixes this by
              giving every byte it sends a number, called a <strong>sequence number</strong>. Before either side sends
              any data, the two sides trade their starting numbers in three messages: SYN, SYN-ACK, and ACK. An ACK,
              short for acknowledgment, names the next number its sender expects.
            </>
          }
          ja={
            <>
              IPは、パケットを1つずつばらばらに運びます。途中で失われるパケットもあれば、順番が入れかわって届くパケットもあります。TCPは、送るバイトの1つ1つに番号をつけて、この問題を解決します。この番号を
              <strong>シーケンス番号</strong>
              といいます。データを送る前に、スマホとサーバーは最初の番号を3つのメッセージで伝え合います。SYN、SYN-ACK、ACKの3つです。ACKは受け取りの返事で、次に待っている番号を相手に伝えます。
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
            en="Real TCP picks each starting number at random from 4,294,967,296 possible values. A random start is hard to guess. That makes it hard for an attacker to forge a message that someone else's connection would accept."
            ja="実際のTCPは、最初の番号を4,294,967,296通りの中からランダムに選びます。ランダムな番号は推測しにくいので、攻撃者が、他人の通り道に受け入れられるにせのメッセージをつくるのはむずかしくなります。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["tcp-inventors"]} />

      <h2>
        <T en="Lost segments are sent again" ja="失われたセグメントを送り直す" />
      </h2>
      <p>
        <T
          en={
            <>
              The server sends the page in numbered pieces called <strong>segments</strong>. The phone answers each one
              with an ACK that names the next byte it still needs. When a segment goes missing, the ACKs keep asking for
              the same byte. The server waits a set time for an ACK, then <strong>retransmits</strong> the missing
              segment. Meanwhile the phone keeps the later segments aside and puts everything back in order.
            </>
          }
          ja={
            <>
              サーバーは、ページを番号つきのかたまりに分けて送ります。このかたまりを<strong>セグメント</strong>
              といいます。スマホはセグメントが1つ届くたびに、まだ足りない次のバイトの番号をACKで返します。セグメントが1つ失われると、ACKは同じバイトを求め続けます。サーバーは決まった時間だけACKを待ち、来なければ失われたセグメントを
              <strong>再送</strong>します。そのあいだスマホは後ろのセグメントを取っておき、最後に全部を正しい順番に並べます。
            </>
          }
        />
      </p>
      <p>
        <T
          en="Real TCP fits about 1,460 bytes into each segment, so this 119-byte page would travel in one. This demo cuts it into four. Real TCP also resends early when the same ACK comes back three more times, and it doubles its wait after each timeout."
          ja="実際のTCPは1つのセグメントに約1,460バイト入れるので、この119バイトのページなら1つで届きます。この図では4つに分けています。また実際のTCPは、同じACKがさらに3回届くと早めに再送し、時間切れが起きるたびに待ち時間を2倍にのばします。"
        />
      </p>
      <Stage
        title={{ en: "Segments lost on the way", ja: "途中で失われるセグメント" }}
        hint={{
          en: "Press Play, then click a segment on its way to the phone. Try losing the resent copy too.",
          ja: "「再生」を押して、スマホへ向かうセグメントをクリックしましょう。再送されたセグメントも失わせてみましょう。",
        }}
      >
        <LossyLine />
      </Stage>

      <h2>
        <T en="TLS makes the connection private" ja="TLSで通り道を秘密にする" />
      </h2>
      <p>
        <T
          en={
            <>
              Anyone on the same Wi-Fi can capture the phone's packets. <strong>TLS</strong> encrypts the bytes that TCP
              carries, so only the phone and the server can read them. First the two sides agree on a key. Each one picks
              a secret number and sends only a public number made from it. Each side then combines its own secret with
              the other's public number, and both get the same key. Someone who sees both public numbers still cannot
              work out the key.
            </>
          }
          ja={
            <>
              同じWi-Fiにつないでいる人なら、だれでもスマホのパケットを拾えます。<strong>TLS</strong>
              はTCPが運ぶバイトを暗号化して、スマホとサーバーにしか読めないようにします。まず、スマホとサーバーで鍵を決めます。それぞれが秘密の数を1つ選び、その数からつくった別の数だけを公開して送ります。次に、自分の秘密の数と相手が公開した数を組み合わせると、両方が同じ鍵を得られます。公開された2つの数を見ても、ほかの人には鍵がわかりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In the demo, <code>5^4</code> means 5 × 5 × 5 × 5, and <code>x mod 23</code> means the remainder after
              dividing x by 23. The numbers are tiny, so a person could find the secret by trying every number up to
              22. Real TLS 1.3 usually uses a method called X25519, whose numbers are about 77 digits long. The server
              also sends a <strong>certificate</strong>. The certificate says that a certain public key belongs to
              www.example.com, and the server proves that it holds the matching private key. A certificate authority
              that the phone already trusts signs the certificate.
            </>
          }
          ja={
            <>
              図の <code>5^4</code> は 5 × 5 × 5 × 5 のことで、<code>x mod 23</code>{" "}
              は x を23で割ったあまりのことです。ここでは数がとても小さいので、22までの数を全部ためせば秘密の数がわかってしまいます。実際のTLS
              1.3はふつう X25519 という方法を使い、その数は約77けたもあります。サーバーは<strong>証明書</strong>
              も送ります。証明書には、ある公開鍵が www.example.com のものだと書かれています。サーバーは、その公開鍵と対になる秘密鍵をもっていることを証明してみせます。証明書には、スマホが前から信頼している認証局が署名しています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "TLS 1.3, simplified", ja: "TLS 1.3（簡単にしたもの）" }}
        hint={{
          en: "Step through the handshake and change the phone's secret. Then switch TLS off and edit the message.",
          ja: "あいさつを1つずつ進めて、スマホの秘密の数を変えてみましょう。次にTLSを切って、送る中身を書きかえてみましょう。",
        }}
      >
        <TlsStage />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="The padlock in the address bar means two things. The TLS handshake worked, and the certificate names the site you asked for. It does not tell you whether the people who run the site are honest."
            ja="アドレスバーの錠前マークが表すのは、TLSのあいさつが成功したことと、たのんだサイトの名前が証明書に書かれていたことです。そのサイトを運営する人が正直かどうかまではわかりません。"
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
