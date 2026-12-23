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
              Inside a running program, a user's profile is an object in memory. It points to other objects by their
              memory addresses, and those addresses mean nothing outside that one running program. To save the profile
              in a file or send it to another computer, the program must turn it into a plain sequence of bytes. Later,
              maybe years later, different code turns those bytes back into an object. That code may be a newer
              version that expects new fields, or an older one that has never heard of them. This lesson is about choosing a byte format and changing it without breaking either side.
            </>
          }
          ja={
            <>
              動いているプログラムの中では、利用者のプロフィールはメモリ上のオブジェクトです。このオブジェクトは、ほかのオブジェクトをメモリ上の番地で指しています。その番地は、動いているそのプログラムの外では意味がありません。プロフィールをファイルに保存したり、別のコンピュータに送ったりするには、ただのバイトの並びに変えなければなりません。あとで、もしかすると何年もあとに、別のコードがそのバイトをオブジェクトに戻します。そのコードは、新しいフィールドを期待する新しい版のこともあれば、そのフィールドを知らない古い版のこともあります。このレッスンでは、バイトの形式を選び、どちらの側も壊さずにそれを変える方法を学びます。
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
              en: "A written description of the fields a record has, with their names and types. Formats such as Thrift, Protocol Buffers and Avro use it to leave the names out of the bytes.",
              ja: "レコードがどんなフィールドを持つかを、名前と型とともに書いた説明。Thrift、Protocol Buffers、Avroのような形式はこれを使って、バイトから名前を省きます。",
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
              Written as JSON without spaces, it takes 81 bytes. Of those, 37 are the field names with their quotes and 10 are
              punctuation. JSON is easy to read and every language supports it, but it has gaps. It cannot tell an
              integer from a number with a fractional part, such as 1.5, and it has no type for raw bytes, such as the bytes of an image.
            </>
          }
          ja={
            <>
              本はずっと1つの小さなレコードを使います。userNameが<code>Martin</code>、favoriteNumberが
              <code>1337</code>、interestsが<code>daydreaming</code>と<code>hacking</code>
              の人です。空白なしのJSONで書くと81バイトになります。そのうち37バイトは引用符つきのフィールド名で、10バイトは記号です。JSONは読みやすく、どの言語でも使えますが、穴もあります。整数と小数の区別がなく、画像のバイトのような生のバイトを入れる型もありません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Thrift, from Facebook, became open source in 2007, and Protocol Buffers, from Google, in 2008. Both are
              binary formats, which are not text and are not meant for people to read. Each needs a{" "}
              <strong>schema</strong> that lists the fields, gives each one a type, and numbers it with a{" "}
              <strong>field tag</strong>. The bytes then carry the tag instead of the name. Avro began in 2009 as part
              of Hadoop, a project for processing large datasets on many machines. It goes further and writes no tags
              at all. Pick a format below and tap the cubes to see what each byte is for.
            </>
          }
          ja={
            <>
              FacebookのThriftは2007年に、GoogleのProtocol Buffersは2008年に、オープンソースになりました。どちらもバイナリ形式で、文字ではなく、人が読むためのものではありません。どちらも、フィールドを並べてそれぞれに型をつけ、
              <strong>フィールドタグ</strong>という番号をふった<strong>スキーマ</strong>
              が必要です。バイトには名前のかわりにタグが入ります。Avroは、たくさんのマシンで大きなデータを処理するプロジェクトHadoopの一部として、2009年に始まりました。Avroはさらに進んで、タグも書きません。下で形式を選び、立方体をタップして、それぞれのバイトの役目を見てみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One record, byte by byte", ja: "1バイトずつ見るレコード" }}
        hint={{
          en: "Tap the six format buttons in turn, and watch the purple field-name cubes disappear. Then pick one field, such as favoriteNumber, and tap one of its cubes to read what that byte means.",
          ja: "6つの形式のボタンを順に押して、紫のフィールド名の立方体が消えていくのを見ましょう。次に、favoriteNumberなどのフィールドを1つ選び、その立方体をタップして、そのバイトの意味を読みましょう。",
        }}
      >
        <BytesLab />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en="A schema works like the printed labels on a paper form. Once both sides have the same blank form, you only need to send the answers written in its boxes, not the label printed above each box. Thrift and Protocol Buffers number each box and send the number with each answer. Avro sends the answers in order with no box numbers, so the reader must have the exact form the writer used. It then copies each answer into its own, possibly newer, form by matching the labels."
            ja="スキーマは、紙の申込書に印刷された欄の見出しに似ています。両方の側が同じ白紙の申込書を持っていれば、送るのは欄に書いた答えだけでよく、欄の上に印刷された見出しまで送る必要はありません。ThriftとProtocol Buffersは欄に番号をふり、答えといっしょにその番号も送ります。Avroは欄の番号もつけずに答えを順に送るので、読む側は、書いた側が使ったのとまったく同じ申込書を持っていなければなりません。そのうえで、見出しを照らし合わせて、それぞれの答えを自分の（もっと新しいかもしれない）申込書に写します。"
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
              Field tags make this manageable. Say version 2 of the schema adds a field photoURL with the new tag 4.
              Old code that reads a new record meets tag 4, does not know it, and skips it. The type next to the tag tells it how many bytes to skip. New code that reads an old
              record finds no tag 4 and fills in a default value. That leads to a few rules. A new field must be
              optional, meaning a record may leave it out, or it must have a default value. Only an optional field may
              be removed, because old code rejects a record that leaves out a field it requires. A tag number must never change or be reused. Avro has no tags, so it matches fields by name between the writer's schema and the reader's instead, as in the paper form above. One trap remains even when you follow the
              rules. If old code decodes a record into its own objects and writes it back, a field
              it never knew about can silently vanish.
            </>
          }
          ja={
            <>
              フィールドタグがあれば、これに対処できます。たとえば、スキーマのバージョン2が、新しいタグ4でphotoURLというフィールドを足したとします。新しいレコードを読んだ古いコードは、タグ4に出会っても知らないので、読み飛ばします。タグの隣にある型から、何バイト飛ばせばよいかがわかります。古いレコードを読んだ新しいコードは、タグ4が見つからないので、既定値を入れます。そこから、いくつかの決まりが生まれます。新しいフィールドは任意（レコードに入っていなくてもよい）にするか、既定値を持たせます。消してよいのは任意のフィールドだけです。古いコードは、必須のフィールドがないレコードをはねてしまうからです。タグ番号は決して変えず、使いまわしもしません。Avroにはタグがないので、かわりに上の申込書のたとえのように、書いた側のスキーマと読む側のスキーマのフィールドを名前で照らし合わせます。決まりを守っても、落とし穴が1つ残ります。古いコードがレコードを自分のオブジェクトにデコードしてから書きもどすと、知らなかったフィールドが黙って消えることがあるのです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A rolling upgrade", ja: "ローリングアップグレード" }}
        hint={{
          en: "With Add an optional field picked, press Run the upgrade and read what each request reports under the picture. Watch for a red record that lost its field. Then tick the box to keep unknown fields and run it again. Try the other two changes too.",
          ja: "「任意のフィールドを足す」を選んだまま「アップグレードを動かす」を押し、図の下に出るリクエストごとの結果を読みましょう。フィールドを失った赤いレコードに注目します。次に、知らないフィールドを残すチェックを入れて、もう一度動かします。ほかの2つの変更も試しましょう。",
        }}
      >
        <UpgradeLab />
      </Stage>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en="Two things decide whether a format serves you well. One is how many bytes each record costs. The other is whether a schema change is safe for every reader and writer that will meet it. A program can check both before the new code is released."
          ja="形式が役に立つかどうかは、2つのことで決まります。1つは、レコード1件に何バイトかかるかです。もう1つは、スキーマの変更が、それに出会うすべての読み手と書き手にとって安全かどうかです。どちらも、新しいコードを出す前にプログラムで確かめられます。"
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
              en: "The book's record takes 81 bytes as JSON, 66 as MessagePack, 59 as Thrift BinaryProtocol, 34 as Thrift CompactProtocol, 33 as Protocol Buffers and 32 as Avro.",
              ja: "本のレコードは、JSONで81バイト、MessagePackで66バイト、Thrift BinaryProtocolで59バイト、Thrift CompactProtocolで34バイト、Protocol Buffersで33バイト、Avroで32バイトです。",
            },
          },
          {
            name: { en: "Compatibility check", ja: "互換性の検査" },
            how: {
              en: (
                <>
                  Compare each new schema with the one in use before you deploy it, which means installing it on
                  the servers. For Protocol Buffers, <code>buf breaking --against '.git#branch=main'</code> lists
                  every change that would break existing readers or writers. A schema registry, a server that keeps
                  every version of a schema, can reject a bad Avro schema the same way.
                </>
              ),
              ja: (
                <>
                  新しいスキーマを、デプロイする（サーバーに入れる）前に、今使っているものと比べます。Protocol Buffersなら
                  <code>buf breaking --against '.git#branch=main'</code>
                  が、今の読み手や書き手を壊す変更をすべて挙げます。スキーマレジストリ（スキーマのすべての版を持つサーバー）も、同じように危ないAvroのスキーマを拒否できます。
                </>
              ),
            },
            example: {
              en: "The Schema Registry from the company Confluent, used with Kafka, a system that passes messages between programs, checks BACKWARD compatibility by default. Programs that read with the new schema must be able to read data written with the previous one (Confluent documentation).",
              ja: "プログラムのあいだでメッセージを受けわたすシステムKafkaと組みあわせて使う、Confluentという会社のSchema Registryは、標準でBACKWARD（後方）互換性を検査します。新しいスキーマを使う読み手が、1つ前のスキーマで書いたデータを読めなければなりません（Confluentのドキュメント）。",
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
              en: "Twitter identifies each post with a 64-bit number, beyond what JavaScript can hold exactly. So its JSON API, the interface that other programs call over the web, sends every ID twice, once as a number and once as a string of decimal digits.",
              ja: "Twitterは、投稿を64ビットの数で識別しています。これはJavaScriptが正確に持てる範囲を超えます。そのため、JSONのAPI（ほかのプログラムがウェブ越しに呼び出す窓口）は、どのIDも、数として1回、10進数の文字列として1回の、合わせて2回送ります。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "Bytes per record", ja: "レコード1件のバイト数" }}
        hint={{
          en: "Drag the userName slider to make the name longer, drag the interests slider to add items, and pick 10,000,000,000 for favoriteNumber. Watch which colored part of each bar grows.",
          ja: "userNameのスライダーで名前を長くし、interestsのスライダーで項目を増やし、favoriteNumberで10,000,000,000を選びましょう。それぞれの棒の、どの色の部分が伸びるかを見ます。",
        }}
      >
        <SizeLab />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Smaller is not the only reason to use a schema. Decoding fails without the schema, so it is also documentation that cannot go out of date. Tools can generate code from it. A checker can compare two versions and say whether a change is safe before any server runs it."
            ja="スキーマを使う理由は、小さくなることだけではありません。スキーマがないとデコードできないので、古くなることのない説明書にもなります。スキーマからコードを生成するツールもあります。検査ツールは2つの版を比べて、どのサーバーで動かすより前に、変更が安全かどうかを教えてくれます。"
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
              <strong>Ariane 5, flight 501, June 4, 1996.</strong> The new European rocket reused software from the
              older Ariane 4 in its inertial reference units, the devices that measure how the rocket moves. About 37
              seconds after its main engine ignited, the software converted a 64-bit floating-point value called BH,
              the horizontal bias, to a 16-bit signed integer. A 16-bit signed integer holds only numbers from −32,768
              to 32,767. The value was larger, because Ariane 5 builds up horizontal speed much faster than Ariane 4
              did early in its flight. Both reference units stopped. The flight computer then read a diagnostic bit pattern as if it were flight data, steered hard,
              and the rocket broke up and destroyed itself. Old code had met data it was never built to read.
            </>
          }
          ja={
            <>
              <strong>アリアン5、501便、1996年6月4日。</strong>
              ヨーロッパの新しいロケットは、慣性基準装置（ロケットの動きを測る装置）に、古いアリアン4のソフトウェアを使いまわしていました。メインエンジンの点火から約37秒後、ソフトウェアは、BH（水平バイアス）という64ビットの浮動小数点数を、16ビットの符号つき整数に変えました。16ビットの符号つき整数に入るのは、−32,768から32,767までの数だけです。値はそれより大きくなっていました。アリアン5は飛びはじめに、アリアン4よりずっと速く水平方向の速度が上がるからです。2台の基準装置はどちらも止まりました。すると飛行コンピュータは、診断用のビットの並びを飛行データとして読んで急に舵を切り、ロケットは分解して自爆しました。古いコードが、読むようには作られていないデータに出会ったのです。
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
              had thousands of different data formats and tens of thousands of structures to encode. That was too many
              to write and maintain encoding code for by hand. Instead, a schema compiler, a program that reads a
              schema, generates that code.
            </>
          }
          ja={
            <>
              <strong>GoogleがProtocol Buffersを公開、2008年7月7日。</strong>
              Googleは、自社のサーバーがやりとりするメッセージや保存するレコードのために作った形式を公開しました。発表は、その理由も説明しています。Googleには何千ものデータ形式と、エンコードの必要な何万もの構造がありました。エンコードのコードを手で書いて保守するには、多すぎました。そこで、スキーマを読むプログラムであるスキーマコンパイラが、そのコードを生成するようにしたのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>LinkedIn's Espresso, 2015.</strong> LinkedIn described its document database Espresso in a
              January 2015 blog post. Espresso stores its records in Avro. Every record keeps the version of the schema it was
              written with. To read a record, the code looks up that version, matches its fields by name against its own
              schema, skips fields it does not know, and fills in defaults for missing ones. Using Avro's rules for changing schemas, the database can read a five-year-old record next
              to one written a moment ago. Rewriting every old record each time the schema changes would be slow and
              costly on a large dataset, so most databases avoid it.
            </>
          }
          ja={
            <>
              <strong>LinkedInのEspresso、2015年。</strong>
              LinkedInは2015年1月のブログ記事で、ドキュメントデータベースEspressoを紹介しました。Espressoは、レコードをAvroで保存しています。どのレコードも、書いたときのスキーマの版を覚えています。レコードを読むときは、コードがその版を調べ、自分のスキーマとフィールドを名前で照らし合わせます。知らないフィールドは読み飛ばし、足りないフィールドには既定値を入れます。こうして、Avroのスキーマ変更の決まりを使えば、5年前のレコードも、いま書いたレコードも並べて読めます。スキーマを変えるたびに古いレコードを全部書きなおすのは、大きなデータでは時間もお金もかかるので、たいていのデータベースはそれを避けます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
