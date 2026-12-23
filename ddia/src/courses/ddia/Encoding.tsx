import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { Callout, KeyTerms, Metrics, Stage } from "../../components/ui";
import { T } from "../../i18n";
import { BytesLab } from "./encoding/BytesLab";
import { SizeLab } from "./encoding/SizeLab";
import { UpgradeLab } from "./encoding/UpgradeLab";
import "./Encoding.css";

export default function EncodingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Inside a running program, a user's profile is an object in memory, full of pointers that only make sense
              to that one process. To save the profile in a file or send it to another computer, the program must turn
              it into a plain sequence of bytes. Later, maybe years later, different code turns those bytes back into an
              object. That code may be a newer version that expects new fields, or an older one that has never heard of
              them. This lesson is about choosing a byte format and changing it without breaking either side.
            </>
          }
          ja={
            <>
              動いているプログラムの中では、利用者のプロフィールはメモリ上のオブジェクトで、そのプロセスの中でしか意味のないポインタがたくさん入っています。プロフィールをファイルに保存したり、別のコンピュータに送ったりするには、ただのバイトの並びに変えなければなりません。あとで（何年もあとかもしれません）、別のコードがそのバイトをオブジェクトに戻します。そのコードは、新しいフィールドを期待する新しい版かもしれないし、それを聞いたこともない古い版かもしれません。このレッスンでは、バイトの形式を選び、どちらの側も壊さずにそれを変える方法を学びます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Encoding", ja: "エンコード" },
            def: {
              en: "Turning data in memory into a sequence of bytes that can be stored or sent. Also called serialization.",
              ja: "メモリ上のデータを、保存したり送ったりできるバイトの並びに変えること。シリアライズとも呼びます。",
            },
          },
          {
            term: { en: "Decoding", ja: "デコード" },
            def: {
              en: "The reverse: reading a sequence of bytes and rebuilding the data in memory.",
              ja: "その逆。バイトの並びを読んで、メモリ上にデータを組み立てなおすこと。",
            },
          },
          {
            term: { en: "Schema", ja: "スキーマ" },
            def: {
              en: "A written description of the fields a record has, with their names and types. Binary formats use it to leave the names out of the bytes.",
              ja: "レコードがどんなフィールドを持つかを、名前と型とともに書いた説明。バイナリ形式はこれを使って、バイトから名前を省きます。",
            },
          },
          {
            term: { en: "Field tag", ja: "フィールドタグ" },
            def: {
              en: "A small number that stands for a field in the encoded bytes, such as 1 for userName. Thrift and Protocol Buffers use tags instead of names.",
              ja: "エンコードしたバイトの中でフィールドを表す小さな番号。たとえばuserNameなら1です。ThriftとProtocol Buffersは、名前のかわりにタグを使います。",
            },
          },
          {
            term: { en: "Backward compatibility", ja: "後方互換性" },
            def: {
              en: "Newer code can read data that older code wrote.",
              ja: "新しいコードが、古いコードの書いたデータを読めること。",
            },
          },
          {
            term: { en: "Forward compatibility", ja: "前方互換性" },
            def: {
              en: "Older code can read data that newer code wrote, by skipping the parts it does not know.",
              ja: "古いコードが、新しいコードの書いたデータを、知らない部分を読み飛ばして読めること。",
            },
          },
          {
            term: { en: "Rolling upgrade", ja: "ローリングアップグレード" },
            def: {
              en: "Moving a service to a new version a few machines at a time, so it never stops. Old and new code run side by side until it ends.",
              ja: "サービスを止めずに、数台ずつ新しい版へ入れかえること。終わるまでは、古いコードと新しいコードが並んで動きます。",
            },
          },
          {
            term: { en: "Schema evolution", ja: "スキーマの進化" },
            def: {
              en: "Changing a schema over time, such as adding a field, while data written under every earlier version stays readable.",
              ja: "フィールドを足すなどしてスキーマを少しずつ変えながら、それまでのどの版で書いたデータも読めるようにしておくこと。",
            },
          },
        ]}
      />

      <h2>
        <T en="Same record, six byte formats" ja="同じレコード、6つのバイト形式" />
      </h2>
      <p>
        <T
          en={
            <>
              The book uses one small record throughout: a person with the userName <code>Martin</code>, the
              favoriteNumber <code>1337</code>, and the interests <code>daydreaming</code> and <code>hacking</code>.
              Written as JSON without spaces, it takes 81 bytes, and most of them spell out field names and punctuation.
              JSON is easy to read and every language supports it, but it has gaps. It cannot tell an integer from a
              decimal number, and it has no type for raw binary data.
            </>
          }
          ja={
            <>
              本はずっと1つの小さなレコードを使います。userNameが<code>Martin</code>、favoriteNumberが
              <code>1337</code>、interestsが<code>daydreaming</code>と<code>hacking</code>
              の人です。空白なしのJSONで書くと81バイトになり、その大半はフィールド名と記号です。JSONは読みやすく、どの言語でも使えますが、穴もあります。整数と小数の区別がなく、生のバイナリデータを入れる型もありません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Thrift, from Facebook, and Protocol Buffers, from Google, were both made open source in 2007 and 2008.
              Each needs a <strong>schema</strong> that lists the fields, gives each one a type, and numbers it with a{" "}
              <strong>field tag</strong>. The bytes then carry the tag instead of the name. Avro, which began in 2009
              as part of the Hadoop project, goes further and writes no tags at all. Pick a format below and tap the
              cubes to see what each byte is for.
            </>
          }
          ja={
            <>
              FacebookのThriftとGoogleのProtocol Buffersは、2007年から2008年にかけてオープンソースになりました。どちらも、フィールドを並べてそれぞれに型をつけ、
              <strong>フィールドタグ</strong>という番号をふった<strong>スキーマ</strong>
              が必要です。バイトには名前のかわりにタグが入ります。2009年にHadoopの一部として始まったAvroはさらに進んで、タグも書きません。下で形式を選び、立方体をタップして、それぞれのバイトの役目を見てみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One record, byte by byte", ja: "1バイトずつ見るレコード" }}
        hint={{
          en: "Switch between the six formats and watch the field names disappear. Highlight a field, then tap a cube to read what it means.",
          ja: "6つの形式を切りかえて、フィールド名が消えていくのを見ましょう。フィールドを1つ目立たせてから、立方体をタップして意味を読みましょう。",
        }}
      >
        <BytesLab />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en="A schema works like the column headings on a paper form. Once both sides have the same blank form, you only need to send the answers in their boxes, not the question printed above each one. Avro sends the answers in order with no box numbers, so both sides must hold the very same form."
            ja="スキーマは、紙の申込書の欄の見出しに似ています。両方の側が同じ白紙の申込書を持っていれば、送るのは欄に書いた答えだけでよく、欄の上の質問まで送る必要はありません。Avroは欄の番号もつけずに答えを順に送るので、両方がまったく同じ申込書を持っていなければなりません。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["rosetta-stone"]} />

      <h2>
        <T en="Changing the format while it runs" ja="動かしながら形式を変える" />
      </h2>
      <p>
        <T
          en={
            <>
              A large service cannot stop all its servers to install new code. It does a <strong>rolling upgrade</strong>,
              a few servers at a time, so for a while old and new code run side by side and share one database. A record
              written by new code may be read by old code, so the system needs <strong>forward compatibility</strong>.
              A record written five years ago is still in the database after the upgrade, so it also needs{" "}
              <strong>backward compatibility</strong>. The book sums this up as "data outlives code".
            </>
          }
          ja={
            <>
              大きなサービスは、新しいコードを入れるためにすべてのサーバーを止めることはできません。数台ずつ入れかえる
              <strong>ローリングアップグレード</strong>
              を行うので、しばらくは古いコードと新しいコードが並んで動き、1つのデータベースを共有します。新しいコードが書いたレコードを古いコードが読むことがあるので、
              <strong>前方互換性</strong>
              が必要です。5年前に書いたレコードもアップグレード後のデータベースに残っているので、
              <strong>後方互換性</strong>も必要です。本はこれを「データはコードより長生きする」とまとめています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Field tags make this manageable. Old code skips any tag it does not know, and new code fills in a default
              for a field that old data lacks. That leads to a few rules. A new field must be optional or have a default.
              Only an optional field may be removed. A tag number must never change or be reused. One trap remains even
              when you follow the rules. If old code decodes a record into its own objects and writes it back, a field
              it never knew about can silently vanish.
            </>
          }
          ja={
            <>
              フィールドタグがあれば、これに対処できます。古いコードは知らないタグを読み飛ばし、新しいコードは古いデータにないフィールドに既定値を入れます。そこから、いくつかの決まりが生まれます。新しいフィールドは、任意にするか既定値を持たせます。消してよいのは任意のフィールドだけです。タグ番号は決して変えず、使いまわしもしません。決まりを守っても、落とし穴が1つ残ります。古いコードがレコードを自分のオブジェクトにデコードしてから書きもどすと、知らなかったフィールドが黙って消えることがあるのです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A rolling upgrade", ja: "ローリングアップグレード" }}
        hint={{
          en: "Pick a change, run the upgrade, and watch what each request reports. Then switch on keeping unknown fields and run the optional field again.",
          ja: "変更を1つ選んでアップグレードを動かし、リクエストごとの結果を見ましょう。次に、知らないフィールドを残す設定を入れて、任意のフィールドをもう一度試しましょう。",
        }}
      >
        <UpgradeLab />
      </Stage>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en="Two things decide whether a format serves you well: how many bytes each record costs, and whether a schema change is safe for every reader and writer that will meet it. Both can be checked by a program before anything ships."
          ja="形式が役に立つかどうかは、2つのことで決まります。レコード1件に何バイトかかるか、そしてスキーマの変更が、それに出会うすべての読み手と書き手にとって安全かどうかです。どちらも、出荷する前にプログラムで確かめられます。"
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Encoded size", ja: "エンコード後の大きさ" },
            how: {
              en: (
                <>
                  Encode a typical record and count the bytes, such as <code>len(msg.SerializeToString())</code> for
                  Protocol Buffers in Python. Multiply by the number of records you store or send.
                </>
              ),
              ja: (
                <>
                  ふつうのレコードを1件エンコードしてバイト数を数えます。PythonのProtocol Buffersなら
                  <code>len(msg.SerializeToString())</code>
                  です。それに、保存したり送ったりするレコードの数をかけます。
                </>
              ),
            },
            example: {
              en: "The book's record takes 81 bytes as JSON, 66 as MessagePack, 59 as Thrift BinaryProtocol, 34 as Thrift CompactProtocol, 33 as Protocol Buffers and 32 as Avro (DDIA pp. 115-122).",
              ja: "本のレコードは、JSONで81バイト、MessagePackで66バイト、Thrift BinaryProtocolで59バイト、Thrift CompactProtocolで34バイト、Protocol Buffersで33バイト、Avroで32バイトです（DDIA 115〜122ページ）。",
            },
          },
          {
            name: { en: "Compatibility check", ja: "互換性の検査" },
            how: {
              en: (
                <>
                  Compare each new schema with the one in use before you deploy it. For Protocol Buffers,{" "}
                  <code>buf breaking --against '.git#branch=main'</code> lists every change that would break existing
                  readers or writers. A schema registry can reject a bad Avro schema the same way.
                </>
              ),
              ja: (
                <>
                  新しいスキーマを、デプロイする前に今使っているものと比べます。Protocol Buffersなら
                  <code>buf breaking --against '.git#branch=main'</code>
                  が、今の読み手や書き手を壊す変更をすべて挙げます。スキーマレジストリも、同じように危ないAvroのスキーマを拒否できます。
                </>
              ),
            },
            example: {
              en: "Confluent Schema Registry, used with Kafka, checks BACKWARD compatibility by default. Programs that read with the new schema must be able to read data written with the previous one (Confluent documentation).",
              ja: "Kafkaと組みあわせて使うConfluentのSchema Registryは、標準でBACKWARD（後方）互換性を検査します。新しいスキーマを使う読み手が、1つ前のスキーマで書いたデータを読めなければなりません（Confluentのドキュメント）。",
            },
          },
          {
            name: { en: "Largest exact integer", ja: "正確に表せる最大の整数" },
            how: {
              en: (
                <>
                  Encode edge values, decode them in every language that reads the data, and compare. In JavaScript,{" "}
                  <code>Number.MAX_SAFE_INTEGER</code> is 2<sup>53</sup> − 1, and larger integers come back rounded.
                </>
              ),
              ja: (
                <>
                  境目の値をエンコードし、そのデータを読むすべての言語でデコードして比べます。JavaScriptでは
                  <code>Number.MAX_SAFE_INTEGER</code>が2<sup>53</sup> − 1で、それより大きい整数は丸められて返ってきます。
                </>
              ),
            },
            example: {
              en: "Twitter identifies each tweet with a 64-bit number, beyond what JavaScript can hold exactly, so its JSON API sends every ID twice: once as a number and once as a decimal string (DDIA p. 114).",
              ja: "Twitterは、ツイートを64ビットの数で識別しています。JavaScriptが正確に持てる範囲を超えるので、JSONのAPIは、どのIDも数と10進数の文字列の2回送ります（DDIA 114ページ）。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "Bytes per record", ja: "レコード1件のバイト数" }}
        hint={{
          en: "Make the name longer, add interests, and try a huge favoriteNumber. Watch which part of each bar grows.",
          ja: "名前を長くしたり、interestsを増やしたり、とても大きなfavoriteNumberを試したりしましょう。それぞれの棒のどの部分が伸びるかを見ましょう。",
        }}
      >
        <SizeLab />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Smaller is not the only reason to use a schema. The schema doubles as documentation that cannot go out of date, because decoding fails without it. Tools can generate code from it, and a checker can compare two versions and say whether a change is safe before any server sees it."
            ja="スキーマを使う理由は、小さくなることだけではありません。スキーマがないとデコードできないので、古くなることのない説明書にもなります。そこからコードを生成するツールもあり、検査ツールは2つの版を比べて、どのサーバーにも届く前に変更が安全かどうかを教えてくれます。"
          />
        </p>
      </Callout>

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Ariane 5, flight 501, June 4, 1996.</strong> The new European rocket reused the inertial
              reference software of the older Ariane 4. About 37 seconds after its main engine ignited, a 64-bit
              floating-point value called BH, the horizontal bias, was converted to a 16-bit signed integer and did not
              fit, because Ariane 5 builds up horizontal speed much faster than Ariane 4 did early in its flight. Both reference units
              stopped. The flight computer then read a diagnostic bit pattern as if it were flight data, steered hard,
              and the rocket broke up and destroyed itself. Old code had met data it was never built to read.
            </>
          }
          ja={
            <>
              <strong>アリアン5、501便、1996年6月4日。</strong>
              ヨーロッパの新しいロケットは、古いアリアン4の慣性基準装置のソフトウェアを使いまわしていました。メインエンジンの点火から約37秒後、BH（水平バイアス）という64ビットの浮動小数点数を16ビットの符号つき整数に変えたところ、値が収まりませんでした。アリアン5は飛びはじめに、アリアン4よりずっと速く水平方向の速度が上がるからです。2台の基準装置はどちらも止まりました。すると飛行コンピュータは、診断用のビットの並びを飛行データとして読んで急に舵を切り、ロケットは分解して自爆しました。古いコードが、読むようには作られていないデータに出会ったのです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["ariane-501-fragment"]} />
      <p>
        <T
          en={
            <>
              <strong>Google opens up Protocol Buffers, July 7, 2008.</strong> Google released the format it had built
              for the messages its servers exchange and the records they store. The announcement explained why. Google
              had thousands of different data formats and tens of thousands of structures to encode, too many to write
              and maintain encoding code for by hand. A schema compiler generates that code instead.
            </>
          }
          ja={
            <>
              <strong>GoogleがProtocol Buffersを公開、2008年7月7日。</strong>
              Googleは、自社のサーバーがやりとりするメッセージや保存するレコードのために作った形式を公開しました。発表は、その理由も説明しています。Googleには何千ものデータ形式と、エンコードの必要な何万もの構造があり、そのコードを手で書いて保守するには多すぎました。そこで、スキーマのコンパイラがそのコードを生成するようにしたのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>LinkedIn's Espresso, 2015.</strong> LinkedIn's document database Espresso, which LinkedIn described
              publicly in January 2015, stores its records in Avro.
              Every record keeps the version of the schema it was written with, so the database can read a five-year-old
              record next to one written a moment ago, using Avro's rules for changing schemas. Rewriting every old
              record each time the schema changes would be slow and costly on a large dataset, so most databases avoid it.
            </>
          }
          ja={
            <>
              <strong>LinkedInのEspresso、2015年。</strong>
              2015年1月にLinkedInが公に紹介したドキュメントデータベースEspressoは、レコードをAvroで保存しています。どのレコードも、書いたときのスキーマの版を覚えているので、Avroのスキーマ変更の決まりを使って、5年前のレコードもいま書いたレコードも並べて読めます。スキーマを変えるたびに古いレコードを全部書きなおすのは、大きなデータでは時間もお金もかかるので、たいていのデータベースはそれを避けます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
