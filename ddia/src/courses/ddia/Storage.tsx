import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { Callout, KeyTerms, Metrics, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { Amplification } from "./storage/Amplification";
import { BTreeLab } from "./storage/BTreeLab";
import { LsmLab } from "./storage/LsmLab";
import "./Storage.css";

export default function StorageLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Ask a shop's database for one customer's address, and the answer comes back in a few milliseconds, even
              when the database holds millions of customers. Underneath, the database is a program that writes bytes to
              a disk and later has to find them again. The part that decides how those bytes are laid out is the{" "}
              <strong>storage engine</strong>. You will rarely write one, but you will choose one, and the right choice
              depends on whether your app mostly writes or mostly reads.
            </>
          }
          ja={
            <>
              お店のデータベースに客1人の住所をたずねると、客が何百万人いても、数ミリ秒で答えが返ってきます。データベースの中身は、バイトをディスクに書き、あとでそれをもう一度見つけるプログラムです。そのバイトをどう並べるかを決める部分を
              <strong>ストレージエンジン</strong>
              といいます。自分で書くことはめったにありませんが、選ぶことはあります。どれが合うかは、アプリが書き込み中心か読み取り中心かで変わります。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Log", ja: "ログ" },
            def: {
              en: "A file that only grows. Each write adds a record to the end, and nothing already written is changed.",
              ja: "伸びるだけのファイル。書き込みのたびに末尾へレコードを足し、すでに書いた部分は変えません。",
            },
          },
          {
            term: { en: "Index", ja: "インデックス" },
            def: {
              en: "An extra structure, built from the data, that tells a read where to look. It speeds up reads and slows down writes, because every write must update it too.",
              ja: "データから作る追加の構造で、読み取りにどこを見ればよいかを教えます。読み取りは速くなりますが、書き込みのたびにこれも更新するので、書き込みは遅くなります。",
            },
          },
          {
            term: { en: "SSTable", ja: "SSTable（ソート済み文字列テーブル）" },
            def: {
              en: "Short for Sorted String Table. A file of key-value pairs sorted by key, never changed after it is written.",
              ja: "「Sorted」「String」「Table」（並べ替えた文字列の表）の頭文字から取った名前。キーの順に並べたキーと値の組のファイルで、書いたあとは変えません。",
            },
          },
          {
            term: { en: "Memtable", ja: "memtable（メムテーブル）" },
            def: {
              en: "A sorted structure in memory that collects the newest writes. When it grows too big, it is written to disk as one SSTable.",
              ja: "最新の書き込みを集める、メモリ上の並べ替え済みの構造。大きくなりすぎると、1つのSSTableとしてディスクに書き出します。",
            },
          },
          {
            term: { en: "Compaction", ja: "コンパクション" },
            def: {
              en: "Merging files in the background, keeping only the newest value for each key and throwing the older ones away.",
              ja: "裏でファイルどうしをマージし、キーごとにいちばん新しい値だけを残して、古い値を捨てる作業。",
            },
          },
          {
            term: { en: "LSM-tree", ja: "LSMツリー" },
            def: {
              en: "Short for Log-Structured Merge-Tree. A storage engine built from a memtable and layers of SSTables that compaction merges.",
              ja: "Log-Structured Merge-Treeの略。memtableと、コンパクションでマージするSSTableの層からなるストレージエンジン。",
            },
          },
          {
            term: { en: "B-tree", ja: "B-tree（ビーツリー）" },
            def: {
              en: "A tree of fixed-size pages on disk. Each page holds sorted keys and points to child pages. A write overwrites one page in place.",
              ja: "ディスク上の決まった大きさのページでできた木。各ページは並べ替えたキーを持ち、子のページを指します。書き込みは1つのページをその場で上書きします。",
            },
          },
          {
            term: { en: "Write amplification", ja: "書き込み増幅" },
            def: {
              en: "How many bytes the disk ends up writing for each byte the application asked to write.",
              ja: "アプリが書いてほしいと頼んだ1バイトに対して、ディスクが実際に書くバイト数。",
            },
          },
        ]}
      />

      <h2>
        <T en="Write it down, then find it again" ja="書きとめて、もう一度見つける" />
      </h2>
      <p>
        <T
          en={
            <>
              The book starts with the smallest database it can: two shell functions. <code>db_set</code> adds a line{" "}
              <code>key,value</code> to the end of a file, and <code>db_get</code> searches the whole file for the last
              line with that key. Writing is as fast as it gets, because the file is a <strong>log</strong>. Reading is
              slow. The search reads every line, so twice the data means twice the wait.
            </>
          }
          ja={
            <>
              本は、考えられるいちばん小さなデータベースから始めます。シェルの関数2つです。<code>db_set</code>
              はファイルの末尾に <code>key,value</code> という1行を足し、<code>db_get</code>
              はファイル全体から、そのキーを持つ最後の行を探します。ファイルは<strong>ログ</strong>
              なので、書き込みはこれ以上ないほど速くなります。読み取りは遅く、探すたびに全部の行を読むので、データが2倍になると待ち時間も2倍になります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An <strong>index</strong> fixes the reads. The simplest one is a hash map in memory from each key to the
              byte position of its newest value in the file. Bitcask, the default engine of the Riak database, works
              this way. It is fast, but every key must fit in memory, and a question such as "all keys from 1000 to
              1999" means looking up each key one at a time. Sorting the data by key solves both problems, and that idea
              leads to the LSM-tree.
            </>
          }
          ja={
            <>
              読み取りを速くするのが<strong>インデックス</strong>
              です。いちばん単純なのは、キーごとに、その最新の値がファイルの何バイト目にあるかを覚えておく、メモリ上のハッシュマップです。Riakというデータベースの標準エンジンBitcaskはこの方式です。速いのですが、すべてのキーがメモリに収まる必要があり、「1000から1999までのキー全部」のような問いでは、キーを1つずつ探すことになります。データをキーの順に並べておけば両方とも解決します。この考えがLSMツリーにつながります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In an <strong>LSM-tree</strong>, new writes go into the memtable, which keeps them sorted. When the
              memtable reaches a size limit, usually a few megabytes, the engine writes it to disk in one pass as an
              SSTable and starts an empty memtable. A read checks the memtable first, then the SSTables from newest to
              oldest. In the background, compaction merges the SSTables so that old versions do not pile up. A crash
              would wipe the memtable, so each write is also appended to a log on disk right away.
            </>
          }
          ja={
            <>
              <strong>LSMツリー</strong>
              では、新しい書き込みはmemtableに入り、キーの順に並びます。memtableが上限（ふつうは数メガバイト）に達すると、エンジンはそれを1回でSSTableとしてディスクに書き出し、空のmemtableで次を始めます。読み取りは、まずmemtableを、次にSSTableを新しい順に調べます。裏ではコンパクションがSSTableをマージし、古い版がたまらないようにします。クラッシュするとmemtableは消えてしまうので、どの書き込みも、すぐにディスク上のログにも足しておきます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "An LSM-tree, one write at a time", ja: "1回ずつ書いて見るLSMツリー" }}
        hint={{
          en: "Write keys until the memtable fills and drops to disk. Keep going until compaction merges level 0. Then delete a key and read it back.",
          ja: "memtableがいっぱいになってディスクに落ちるまで、キーを書いてみましょう。さらに続けて、コンパクションでレベル0がまとまるのを見ましょう。次に、キーを削除してから読んでみましょう。",
        }}
      >
        <LsmLab />
      </Stage>
      <p>
        <T
          en={
            <>
              The <strong>B-tree</strong> is older. It was introduced in 1970, called "ubiquitous" less than ten years
              later, and is still the standard index in almost every relational database. It splits the disk into
              fixed-size pages, traditionally 4 KB each, and reads or writes one page at a time. Each page covers a
              range of keys and points to the child pages for the ranges in between. To change a key, the engine walks
              down to its page and overwrites it. When a page is full, it splits in two and its parent gains a key. Each
              page usually has several hundred children, so a tree four levels deep with 4 KB pages and 500 children per
              page can hold up to 256 TB.
            </>
          }
          ja={
            <>
              <strong>B-tree</strong>
              のほうが古い方式です。1970年に発表され、10年たたないうちに「どこにでもある」と呼ばれ、今もほとんどのリレーショナルデータベースで標準のインデックスです。ディスクを決まった大きさのページ（昔からの大きさは4KB）に分け、1ページずつ読み書きします。各ページはキーの範囲を受けもち、そのあいだの範囲を受けもつ子のページを指します。キーを変えるときは、エンジンがそのページまで下りていって上書きします。ページがいっぱいなら2つに分かれ、親のページにキーが1つ増えます。1ページの子はふつう数百あるので、4KBのページで子が500ずつの木なら、4段の深さで最大256TBまで入ります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A B-tree, page by page", ja: "1ページずつ見るB-tree" }}
        hint={{
          en: "Insert keys until the root splits and the tree grows a level. Then look up and update keys, and count the pages each one touches.",
          ja: "根が分かれて木が1段深くなるまで、キーを挿入してみましょう。次にキーを検索したり更新したりして、それぞれが何ページにふれるか数えましょう。",
        }}
      >
        <BTreeLab />
      </Stage>
      <RealPhotos ids={["card-catalog"]} />
      <Callout kind="analogy">
        <p>
          <T
            en="An LSM-tree works like a reporter's notebook. Every new fact goes on the next blank line, and now and then the reporter copies the notes into a clean, sorted list and drops the facts that changed. A B-tree works like a card catalog. Each card is filed in its one correct drawer, and when a drawer overflows, the librarian splits it in two and relabels the drawers."
            ja="LSMツリーは記者のメモ帳に似ています。新しい事実は次の空いた行に書き、ときどきメモを整理された一覧に書きうつして、変わった事実を消します。B-treeはカード目録に似ています。カードはそれぞれ決まった1つの引き出しにしまい、引き出しがあふれたら、司書がそれを2つに分けてラベルを貼りなおします。"
          />
        </p>
      </Callout>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en="Both engines do more disk work than the app asks for. An LSM-tree writes each value again every time compaction merges it, and a B-tree writes a whole page to change one key. A common rule of thumb says LSM-trees are faster for writes and B-trees are faster for reads. Benchmarks often disagree, because the answer depends on the workload, so test with your own data. Three ratios describe the cost."
          ja="どちらのエンジンも、アプリが頼んだより多くディスクを使います。LSMツリーはコンパクションでマージするたびに同じ値をもう一度書き、B-treeはキー1つを変えるのにページ全体を書きます。よく言われる目安は「書き込みはLSMツリーが速く、読み取りはB-treeが速い」です。ただし答えは作業の中身で変わるので、ベンチマークの結果はよく食いちがいます。自分のデータで試しましょう。コストは次の3つの比で表せます。"
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Write amplification", ja: "書き込み増幅" },
            how: {
              en: (
                <>
                  Divide the bytes the disk wrote by the bytes the application wrote. RocksDB prints a W-Amp column in
                  its compaction statistics, which <code>db-&gt;GetProperty("rocksdb.stats")</code> returns.
                </>
              ),
              ja: (
                <>
                  ディスクが書いたバイト数を、アプリが書いたバイト数で割ります。RocksDBは、
                  <code>db-&gt;GetProperty("rocksdb.stats")</code>
                  が返すコンパクションの統計に、W-Ampという列を出します。
                </>
              ),
            },
            example: {
              en: "RocksDB's own documentation says leveled compaction, its default, usually has write amplification above 10 (RocksDB wiki, Leveled Compaction; DDIA p. 84).",
              ja: "RocksDBの公式ドキュメントによると、標準のレベル型コンパクションの書き込み増幅は、ふつう10を超えます（RocksDB wiki「Leveled Compaction」、DDIA 84ページ）。",
            },
          },
          {
            name: { en: "Pages read per lookup", ja: "検索1回で読むページ数" },
            how: {
              en: (
                <>
                  Count the pages or files one query touches. In PostgreSQL, <code>EXPLAIN (ANALYZE, BUFFERS)</code>{" "}
                  shows how many pages the query found in PostgreSQL's cache and how many it had to fetch from storage.
                </>
              ),
              ja: (
                <>
                  クエリ1回がふれるページやファイルの数を数えます。PostgreSQLでは
                  <code>EXPLAIN (ANALYZE, BUFFERS)</code>
                  が、PostgreSQLのキャッシュで見つかったページ数と、ストレージから取ってきたページ数を表示します。
                </>
              ),
            },
            example: {
              en: "A B-tree four levels deep, with 4 KB pages and 500 children per page, holds up to 256 TB, so a lookup reads at most four pages (DDIA p. 81).",
              ja: "4KBのページで子が500ずつのB-treeは、4段で最大256TBまで入るので、検索で読むのは多くても4ページです（DDIA 81ページ）。",
            },
          },
          {
            name: { en: "Space amplification", ja: "空間増幅" },
            how: {
              en: "Divide the space the database takes on disk by the size of the data that is still live. Stale versions waiting for compaction and half-empty pages both push it above 1.",
              ja: "データベースがディスク上で使う領域を、まだ生きているデータの大きさで割ります。コンパクションを待つ古い版も、半分空いたページも、この値を1より大きくします。",
            },
            example: {
              en: "In Facebook's production databases, B-tree pages were only 1/2 to 2/3 full, so space amplification was worse than 1.5. A leveled LSM-tree whose levels grow 10 times each stays near 1.11 at worst (Dong et al., CIDR 2017).",
              ja: "Facebookの本番のデータベースでは、B-treeのページは1/2から2/3しか埋まっておらず、空間増幅は1.5より悪くなっていました。レベルが10倍ずつ大きくなるレベル型のLSMツリーなら、最悪でも約1.11です（Dongら、CIDR 2017）。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "Same writes, two engines", ja: "同じ書き込み、2つのエンジン" }}
        hint={{
          en: "Both engines take the same 2,000 random writes. Change how many distinct keys those writes touch, and watch which engine pays more for each ratio.",
          ja: "2つのエンジンに、同じ2,000回のランダムな書き込みをします。その書き込みが使う異なるキーの数を変えて、それぞれの比でどちらが多く払うかを見ましょう。",
        }}
      >
        <Amplification />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Compaction runs in the background, but it shares the disk with the reads and writes that keep arriving. A request that lands during a big compaction can wait, and that shows up in the p99 rather than the median. Write amplification also matters on SSDs, whose flash memory survives only a limited number of writes before it wears out."
            ja="コンパクションは裏で動きますが、次々と届く読み書きとディスクを分けあいます。大きなコンパクションの最中に届いたリクエストは待たされることがあり、それは中央値ではなくp99に表れます。書き込み増幅はSSDでも問題になります。SSDのフラッシュメモリは、決まった回数書くとすり減ってしまうからです。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["ssd-open"]} />

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>From Bigtable to RocksDB, 2006 to 2013.</strong> Google's Bigtable paper, presented at OSDI in
              2006, introduced the names SSTable and memtable for a system that spread petabytes over thousands of
              ordinary servers. In July 2011, Google open-sourced LevelDB, a library descended from the code that
              stores Bigtable's data. Facebook forked LevelDB and open-sourced the result as RocksDB on November 21,
              2013. In its tests, RocksDB handled random writes 10 times faster than LevelDB.
            </>
          }
          ja={
            <>
              <strong>BigtableからRocksDBへ、2006〜2013年。</strong>
              2006年のOSDIで発表されたGoogleのBigtableの論文は、ペタバイト単位のデータを何千台ものふつうのサーバーに分けて置くシステムのために、SSTableとmemtableという名前を使いはじめました。2011年7月、Googleは、Bigtableのデータを保存するコードの流れをくむライブラリLevelDBをオープンソースにしました。Facebookはこれをフォークし、2013年11月21日にRocksDBとして公開しました。Facebookのテストでは、ランダムな書き込みがLevelDBの10倍速くなりました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["google-dalles"]} />
      <p>
        <T
          en={
            <>
              <strong>Facebook's MySQL moves to an LSM-tree, 2017.</strong> Facebook runs one of the largest MySQL
              installations in the world, with many tens of petabytes of data. A paper from January 2017 reports that
              it was switching the storage engine under MySQL from InnoDB, which uses B-trees, to MyRocks, which is
              built on RocksDB. The reason was space. MyRocks used half the storage InnoDB needed and handled more{" "}
              <Term def={GLOSSARY.foundations_transaction}>transactions</Term> per second, with reads only slightly
              slower.
            </>
          }
          ja={
            <>
              <strong>FacebookのMySQLがLSMツリーへ、2017年。</strong>
              Facebookは、何十ペタバイトものデータを持つ、世界でも最大級のMySQLを動かしています。2017年1月の論文によると、FacebookはMySQLの下のストレージエンジンを、B-treeを使うInnoDBから、RocksDBの上に作ったMyRocksへ切りかえていました。理由は容量です。MyRocksはInnoDBの半分の領域で済み、1秒に処理できる<Term def={GLOSSARY.foundations_transaction}>トランザクション</Term>も多く、読み取りがわずかに遅くなるだけでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Data warehouses read columns, not rows.</strong> Not every database serves one user at a time.
              Analysts run queries that scan millions of rows to compute totals, a pattern called OLAP, and companies
              copy their data into a separate data warehouse for it. Apple, Walmart and eBay have warehouses holding
              tens of petabytes. Their main tables often have more than 100 columns, but a typical query reads only 4
              or 5. Column-oriented storage keeps each column in its own file, so such a query reads only those few
              columns, a small slice of the table.
            </>
          }
          ja={
            <>
              <strong>データウェアハウスは行ではなく列を読む。</strong>
              データベースがいつも1人の利用者に答えているとはかぎりません。分析担当者は何百万行も読んで合計を出すクエリを実行します。この使い方をOLAPといい、会社はそのためにデータを別のデータウェアハウスへコピーします。Apple、Walmart、eBayのデータウェアハウスには何十ペタバイトものデータがあります。中心となる表には100を超える列があることも多いのですが、ふつうのクエリが読むのは4つか5つです。列指向ストレージは列ごとに別のファイルにしまうので、こうしたクエリはその数列だけ、つまり表のごく一部を読むだけで済みます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
