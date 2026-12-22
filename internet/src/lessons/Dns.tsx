import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { TRIP } from "./shared/trip";
import { AskAgain } from "./dns/AskAgain";
import { TTL } from "./dns/resolve";
import { WalkTheTree } from "./dns/WalkTheTree";
import "./Dns.css";

export default function DnsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The phone now knows the host name, <code>{TRIP.host}</code>. Packets cannot travel to a name, though. Each packet needs an{" "}
              <strong>IP address</strong>, a number such as <code>{TRIP.serverIp}</code>. The Domain Name System, or <strong>DNS</strong>,
              turns names into addresses.
            </>
          }
          ja={
            <>
              スマホは、ホスト名 <code>{TRIP.host}</code> を知りました。しかし、パケットは名前あてには送れません。パケットには{" "}
              <code>{TRIP.serverIp}</code> のような数字、<strong>IPアドレス</strong>が必要です。名前をアドレスに変えるしくみが、
              <strong>DNS</strong>（ドメインネームシステム）です。
            </>
          }
        />
      </p>

      <h2>
        <T en="Ask one resolver" ja="たずねる相手は1台のリゾルバー" />
      </h2>
      <p>
        <T
          en={
            <>
              The phone first checks its own cache. If the name is not there, it sends one question to a <strong>recursive resolver</strong>
              . A resolver is a server that finds answers on behalf of many phones, and your internet provider often runs one. The phone
              learned its resolver's address, <code>{TRIP.resolverIp}</code>, from the router when it joined the Wi-Fi.
            </>
          }
          ja={
            <>
              スマホはまず、自分のキャッシュを調べます。名前がなければ、<strong>フルサービスリゾルバー</strong>
              に質問を1つ送ります。リゾルバーは、たくさんのスマホのかわりに答えを探すサーバーで、プロバイダが運用していることがよくあります。リゾルバーのアドレス{" "}
              <code>{TRIP.resolverIp}</code> は、Wi-Fiにつないだときにルーターから教わっています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Read the name from right to left" ja="名前を右から左へ読む" />
      </h2>
      <p>
        <T
          en={
            <>
              No single server knows every name. Names form a tree. Its top is the <strong>root</strong>, written as a dot at the very end
              that people usually leave out: <code>{TRIP.host}.</code> Below the root sit top-level domains such as <code>com</code>, and
              below <code>com</code> sits <code>example</code>. The resolver walks down the tree. Each server either knows the answer or
              refers the resolver to a server one level down.
            </>
          }
          ja={
            <>
              すべての名前を知っているサーバーはありません。名前は木の形に並んでいます。いちばん上は<strong>ルート</strong>
              で、名前の最後の点で表します。ふだんは省きますが、正式には <code>{TRIP.host}.</code> と書きます。ルートの下に <code>com</code>{" "}
              のようなトップレベルドメインがあり、<code>com</code> の下に <code>example</code>{" "}
              があります。リゾルバーはこの木を上から下へたどります。どのサーバーも、答えを知っていれば答え、知らなければ1段下のサーバーを紹介します。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Follow one question", ja: "1つの質問を追いかける" }}
        hint={{
          en: "Press Step to send one message at a time. Watch which part of the name each server is in charge of.",
          ja: "ステップを押すと、メッセージが1通ずつ進みます。それぞれのサーバーが、名前のどの部分を受けもっているかを見てください。",
        }}
      >
        <WalkTheTree />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                There are 13 root server names, from <code>a.root-servers.net</code> to <code>m.root-servers.net</code>, run by 12
                organizations. A name is not one machine. More than a thousand machines around the world share the 13 names, and a question
                goes to whichever copy is closest on the network. This is called <strong>anycast</strong>.
              </>
            }
            ja={
              <>
                ルートサーバーの名前は <code>a.root-servers.net</code> から <code>m.root-servers.net</code>{" "}
                までの13個で、12の組織が運用しています。1つの名前が1台の機械というわけではありません。世界中の1,000台をこえる機械がこの13個の名前を分けあっていて、質問はネットワーク上でいちばん近い1台に届きます。このしくみを
                <strong>エニーキャスト</strong>といいます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["root-server", "mockapetris"]} />

      <h2>
        <T en="Save the answer for later" ja="答えをとっておく" />
      </h2>
      <p>
        <T
          en={`Walking the tree takes several round trips, so the resolver saves everything it learns, and so does the phone. Each answer carries a TTL, short for time to live. The TTL is the number of seconds anyone may keep the answer. In this demo, the answer for ${TRIP.host} has a TTL of ${TTL.answer} seconds. Referrals last much longer. In the root zone, the referral to the .com servers has a TTL of 172,800 seconds, which is two days. In the stage below, each lookup comes from a different phone that uses the same resolver.`}
          ja={`木をたどるには、何回も往復しなければなりません。そこでリゾルバーは、知ったことをすべて保存します。スマホも同じです。どの答えにも TTL（生存時間）がついています。TTL は、その答えを保存してよい秒数です。このデモでは、${TRIP.host} の答えの TTL は${TTL.answer}秒です。紹介の情報は、もっと長く使えます。ルートゾーンでは、.com のサーバーへの紹介の TTL は172,800秒、つまり2日です。下のステージでは、同じリゾルバーを使う別々のスマホが、1回ずつたずねます。`}
        />
      </p>
      <Stage
        title={{ en: "Ask again", ja: "もう一度たずねる" }}
        hint={{
          en: "Look the name up twice. Then run the clock until the answer expires, and look it up again. Finally, skip 2 days.",
          ja: "名前を2回調べてみましょう。次に、答えの期限が切れるまで時計を進めて、もう一度調べます。最後に、2日すすめてみてください。",
        }}
      >
        <AskAgain />
      </Stage>

      <h2>
        <T en="Who can see your questions?" ja="質問は誰に見える？" />
      </h2>
      <p>
        <T
          en="Classic DNS sends each question as a plain, readable UDP packet to port 53, so any device on the path can see which names you look up. Many phones can now send DNS through an encrypted connection instead. Android has offered this as Private DNS since Android 9 in 2018, using DNS over TLS."
          ja="昔ながらのDNSは、質問を読めるままのUDPパケットにして、ポート53に送ります。そのため、途中のどの機器からも、どの名前を調べたかが見えてしまいます。いまでは多くのスマホが、DNSを暗号化した通り道で送れます。Androidは、2018年のAndroid 9から「プライベートDNS」としてこれを用意していて、TLS という暗号化のしくみでDNSを包んで送ります。"
        />
      </p>
      <p>
        <T
          en={
            <>
              The addresses in this course, such as <code>{TRIP.serverIp}</code> and <code>{TRIP.resolverIp}</code>, come from ranges that
              RFC 5737 sets aside for documentation. They never point at a real machine.
            </>
          }
          ja={
            <>
              このコースのアドレス（<code>{TRIP.serverIp}</code> や <code>{TRIP.resolverIp}</code>
              など）は、RFC 5737 が説明用にとっておいた範囲のものです。本物の機械を指すことはありません。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
