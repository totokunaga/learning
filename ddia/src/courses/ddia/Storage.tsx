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
              ja: "「並べ替えた文字列の表」という意味の英語の略。キーの順に並べた、キーと値の組のファイルです。書いたあとは変えません。",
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
              The book starts with the smallest possible database. It is two functions written for Bash, the command-line shell of Linux and macOS.{" "}
              <code>db_set 42 Tokyo</code> adds the line <code>42,Tokyo</code> to the end of a file. Each line is a
              key, the name you look the data up by, and a value, the data stored under it, like one entry in a Python
              dictionary. <code>db_get 42</code> searches the whole file for the last line with the key 42. It needs
              the last one, because <code>db_set 42 Osaka</code> does not change the old line. It adds a new line{" "}
              <code>42,Osaka</code> at the end. Writing is as fast as it gets, because the file is a{" "}
              <strong>log</strong>. Reading is slow. The search reads every line, so twice the data means twice the
              wait.
            </>
          }
          ja={
            <>
              本は、考えられるいちばん小さなデータベースから始めます。LinuxやmacOSのコマンドラインであるBashシェルで書いた、関数2つです。
              <code>db_set 42 Tokyo</code>は、ファイルの末尾に<code>42,Tokyo</code>
              という1行を足します。1行は、キー（データを探すときの名前）と値（そこにしまうデータ）の組で、Pythonの辞書の1項目と同じです。
              <code>db_get 42</code>は、ファイル全体から、キーが42の最後の行を探します。最後の行を探すのは、
              <code>db_set 42 Osaka</code>が古い行を変えずに、末尾に<code>42,Osaka</code>
              という新しい行を足すからです。ファイルは<strong>ログ</strong>
              なので、書き込みはこれ以上ないほど速くなります。読み取りは遅く、探すたびに全部の行を読むので、データが2倍になると待ち時間も2倍になります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An <strong>index</strong> fixes the reads. The simplest one is a hash map in memory, like a Python
              dictionary, from each key to the byte position of its newest value in the file. Bitcask, the default
              storage engine of the Riak database, works this way. It is fast, but every key must fit in memory, and a
              question such as "all keys from 1000 to 1999" means looking up each key one at a time. Sorting the data
              by key solves both problems. In a sorted file, a range of keys sits side by side, so one read finds them
              all. The index also needs only one key for every few kilobytes of the file, because the keys in between
              are in order. A read jumps to the nearest indexed key before the one it wants and scans forward. But writes arrive in any order, and inserting a line into the middle of a sorted file
              means rewriting the file. So the engine sorts new writes in memory first and writes each sorted batch
              out in one pass. That idea leads to the LSM-tree.
            </>
          }
          ja={
            <>
              読み取りを速くするのが<strong>インデックス</strong>
              です。いちばん単純なのは、メモリ上のハッシュマップ（Pythonの辞書のようなもの）です。キーごとに、その最新の値がファイルの何バイト目にあるかを覚えておきます。Riakというデータベースの標準のストレージエンジンBitcaskは、この方式です。速いのですが、すべてのキーがメモリに収まる必要があります。また、「1000から1999までのキー全部」のような問いでは、キーを1つずつ探すことになります。データをキーの順に並べておけば、両方とも解決します。並べたファイルでは、範囲内のキーが隣りあっているので、1回でまとめて読めます。インデックスも、ファイルの数キロバイトごとに1つのキーを覚えるだけで済みます。あいだのキーは順に並んでいるからです。読み取りは、ほしいキーの手前にあるいちばん近いインデックスのキーに飛び、そこから先へ順に読みます。ただし書き込みはキーの順に届くとはかぎらず、並べたファイルの途中に1行足すにはファイルを書きなおす必要があります。そこで、新しい書き込みはまずメモリの中で並べ、並んだまとまりを1回で書き出します。この考えがLSMツリーにつながります。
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
              SSTable and starts an empty memtable. This step is a flush. New SSTables go into level 0. When level 0
              holds too many, compaction merges them in the background into one larger SSTable in level 1, so old
              versions do not pile up. A read checks the memtable first, then the SSTables from newest to oldest.
            </>
          }
          ja={
            <>
              <strong>LSMツリー</strong>
              では、新しい書き込みはmemtableに入り、キーの順に並びます。memtableが上限（ふつうは数メガバイト）に達すると、エンジンはそれを1回でSSTableとしてディスクに書き出し、空のmemtableで次を始めます。この書き出しをフラッシュといいます。新しいSSTableはレベル0に入ります。レベル0の表が多くなりすぎると、コンパクションが裏でそれらをマージし、レベル1の大きな1つのSSTableにします。これで古い版がたまりません。読み取りは、まずmemtableを、次にSSTableを新しい順に調べます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An SSTable is never changed after it is written, so a delete cannot erase anything. Instead it writes
              a tombstone, a marker that says the key is gone. Compaction later drops the key and its tombstone. A
              crash would wipe the memtable, so each write is also appended to a log on disk right away.
            </>
          }
          ja={
            <>
              SSTableは書いたあと変えないので、削除しても何も消せません。そのかわり削除は、「このキーは消えた」という印のトゥームストーン（墓石）を書きます。キーとトゥームストーンは、あとでコンパクションが捨てます。クラッシュするとmemtableは消えてしまうので、どの書き込みも、すぐにディスク上のログにも足しておきます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "An LSM-tree, one write at a time", ja: "1回ずつ書いて見るLSMツリー" }}
        hint={{
          en: "Press Write 4 random keys a few times. Watch a full memtable drop to disk as a new level-0 table, then watch compaction merge level 0 into level 1. Last, press Delete key 7 and then Read key 7.",
          ja: "「ランダムなキーを4つ書く」を何回か押しましょう。いっぱいになったmemtableがレベル0の新しい表としてディスクに落ち、やがてコンパクションでレベル0がレベル1にまとまるのを見ます。最後に「キー7を削除」、続けて「キー7を読む」を押しましょう。",
        }}
      >
        <LsmLab />
      </Stage>
      <p>
        <T
          en={
            <>
              The <strong>B-tree</strong> is older. It was introduced in 1970 and called "ubiquitous", meaning found
              everywhere, less than ten years later. It is still the standard index in almost every relational
              database. A B-tree splits the disk into fixed-size pages, traditionally 4 KB each, and reads or writes
              one page at a time. Each page covers a range of keys. Say the root page, the page at the top, holds the
              keys 100, 200 and 300. The three keys split the key range into four parts: below 100, 100 to
              200, 200 to 300, and above 300. Each part points to a child page. To find key 251, the engine reads the root, follows the pointer between 200 and 300, and
              repeats on each child until it reaches the page that holds 251.
            </>
          }
          ja={
            <>
              <strong>B-tree</strong>
              のほうが古い方式です。1970年に発表され、10年たたないうちに「どこにでもある」と呼ばれました。今もほとんどのリレーショナルデータベースで標準のインデックスです。B-treeは、ディスクを決まった大きさのページ（従来は4KB）に分け、1ページずつ読み書きします。各ページは、キーの範囲を受けもちます。たとえば、いちばん上の根のページに、キー100、200、300があるとします。この3つのキーは、キーの範囲を100未満、100〜200、200〜300、300より上の4つに分けます。そのそれぞれが、子のページを指しています。キー251を探すときは、根を読み、200と300のあいだの子へ進み、251のあるページに着くまでこれをくり返します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              To change a key, the engine walks down to
              its page the same way and overwrites it. When a page is full, it splits in two and its parent gains a
              key. A page usually has several hundred children, so each level holds several hundred times as many pages
              as the one above. Take 4 KB pages with 500 children each. Below the
              root, one level has 500 pages, the next 250,000 and the next 125,000,000, about 512 GB, the whole disk of
              a laptop. A fourth level below the root makes it 500 times bigger, up to 256 TB.
            </>
          }
          ja={
            <>
              キーを変えるときも、同じようにそのページまで下りていって上書きします。ページがいっぱいなら2つに分かれ、親のページにキーが1つ増えます。1ページの子はふつう数百あるので、段が1つ下がるたびにページの数は数百倍になります。4KBのページで子が500ずつだとしましょう。根の下の1段目は500ページ、2段目は25万ページ、3段目は1億2,500万ページで、約512GB、ノートパソコンのディスクまるごとです。根の下に4段目を足すと500倍になり、最大256TBまで入ります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A B-tree, page by page", ja: "1ページずつ見るB-tree" }}
        hint={{
          en: "Press Insert a new key until the root page splits and the tree grows a level. Then press Look up a key and Update a key in place, and count the pages each one lights up.",
          ja: "根のページが分かれて木が1段深くなるまで、「新しいキーを挿入」を押しましょう。次に「キーを検索」と「キーをその場で更新」を押して、それぞれが光らせるページの数を数えましょう。",
        }}
      >
        <BTreeLab />
      </Stage>
      <RealPhotos ids={["card-catalog"]} />
      <Callout kind="analogy">
        <p>
          <T
            en="An LSM-tree works like a reporter's notebook. Every new fact goes on the next blank line, and now and then the reporter copies the notes into a clean, sorted list, leaving out facts that are out of date. A B-tree works like a card catalog. Each card is filed in its one correct drawer, and when a drawer overflows, the librarian splits it in two and relabels the drawers."
            ja="LSMツリーは記者のメモ帳に似ています。新しい事実は次の空いた行に書き、ときどきメモを、並べ替えたきれいな一覧に書きうつします。そのとき、古くなった事実は書きうつしません。B-treeはカード目録に似ています。カードはそれぞれ決まった1つの引き出しにしまい、引き出しがあふれたら、司書がそれを2つに分けてラベルを貼りなおします。"
          />
        </p>
      </Callout>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en="Both engines do more disk work than the app asks for. An LSM-tree writes each value again every time compaction merges it, and a B-tree writes a whole page to change one key. Disks write one long run of bytes much faster than many small writes scattered over the disk. So a common guideline says LSM-trees, which write in long runs, are faster for writes, and B-trees are faster for reads. A B-tree read follows one path of pages, while an LSM-tree read may have to check the memtable and several SSTables. Speed tests, called benchmarks, often give mixed results. The answer depends on the workload, the mix of reads and writes an app makes, so test with your own data. Three numbers describe the cost."
          ja="どちらのエンジンも、アプリが頼んだより多くディスクを使います。LSMツリーはコンパクションでマージするたびに同じ値をもう一度書き、B-treeはキー1つを変えるのにページ全体を書きます。ディスクは、ばらばらの場所への小さな書き込みをたくさんするより、ひと続きの長いバイトの列を書くほうがずっと速く書けます。だから、よく言われる目安は「長い列で書くLSMツリーは書き込みが速く、B-treeは読み取りが速い」です。B-treeの読み取りはページの道を1本たどるだけですが、LSMツリーの読み取りはmemtableといくつものSSTableを調べることがあります。ただ、ベンチマーク（速さを比べる試験）の結果は、まちまちなことがよくあります。答えは、アプリがどんな読み書きをどれだけするかで変わるからです。自分のデータで試しましょう。コストは次の3つの数で表せます。"
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Write amplification", ja: "書き込み増幅" },
            how: {
              en: (
                <>
                  Divide the bytes the disk wrote by the bytes the application wrote. RocksDB, a widely used LSM-tree
                  engine, prints a W-Amp column in its compaction statistics, which{" "}
                  <code>db-&gt;GetProperty("rocksdb.stats")</code> returns.
                </>
              ),
              ja: (
                <>
                  ディスクが書いたバイト数を、アプリが書いたバイト数で割ります。広く使われているLSMツリーのエンジンRocksDBは、
                  <code>db-&gt;GetProperty("rocksdb.stats")</code>
                  が返すコンパクションの統計に、W-Ampという列を出します。
                </>
              ),
            },
            example: {
              en: "RocksDB's default is leveled compaction, which keeps tables in levels as described above. RocksDB's own documentation says leveled compaction usually has write amplification above 10 (RocksDB wiki, Leveled Compaction).",
              ja: "RocksDBの標準は、上で見たように表をレベルに分けて重ねる、レベル型コンパクションです。RocksDBの公式ドキュメントによると、その書き込み増幅はふつう10を超えます（RocksDB wiki「Leveled Compaction」）。",
            },
          },
          {
            name: { en: "Pages read per lookup", ja: "検索1回で読むページ数" },
            how: {
              en: (
                <>
                  Count the pages or files one query touches. In the PostgreSQL database,{" "}
                  <code>EXPLAIN (ANALYZE, BUFFERS)</code>{" "}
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
              en: "A B-tree with 4 KB pages, 500 children per page and four levels below the root holds up to 256 TB, so a lookup reads at most five pages, and the root usually sits in memory.",
              ja: "4KBのページで子が500ずつ、根の下に4段あるB-treeには最大256TBまで入ります。検索で読むのは多くても5ページで、根はたいていメモリにあります。",
            },
          },
          {
            name: { en: "Space amplification", ja: "空間増幅" },
            how: {
              en: "Divide the space the database takes on disk by the size of the data that is still live. Stale versions waiting for compaction and half-empty pages both push it above 1.",
              ja: "データベースがディスク上で使う領域を、まだ生きているデータの大きさで割ります。コンパクションを待つ古い版も、半分空いたページも、この値を1より大きくします。",
            },
            example: {
              en: "In Facebook's production databases, B-tree pages were only 1/2 to 2/3 full, so space amplification was 1.5 to 2. An LSM-tree whose levels each hold 10 times more than the level above stays at about 1.11 at worst (Dong et al., CIDR 2017).",
              ja: "Facebookの本番のデータベースでは、B-treeのページは1/2から2/3しか埋まっておらず、空間増幅は1.5から2でした。各レベルが1つ上のレベルの10倍を持つLSMツリーなら、最悪でも約1.11です（Dongら、CIDR 2017）。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "Same writes, two engines", ja: "同じ書き込み、2つのエンジン" }}
        hint={{
          en: "Both engines take the same 2,000 random writes. Tap the numbers to change how many distinct keys those writes use, from 8 to 200. Watch which engine has the longer bar for each of the three numbers. A longer bar means more cost.",
          ja: "2つのエンジンに、同じ2,000回のランダムな書き込みをします。数字をタップして、その書き込みが使う異なるキーの数を8から200まで変えましょう。3つの数それぞれで、どちらのエンジンの棒が長いかを見ます。棒が長いほど、コストが大きいことを表します。",
        }}
      >
        <Amplification />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en="Compaction runs in the background, but it shares the disk with the reads and writes that keep arriving. A request that lands during a big compaction can wait, and that shows up in the p99 rather than the median. Write amplification also matters on SSDs, solid-state drives, whose flash memory survives only a limited number of writes before it wears out."
            ja="コンパクションは裏で動きますが、次々と届く読み書きとディスクを分けあいます。大きなコンパクションの最中に届いたリクエストは待たされることがあり、それは中央値ではなくp99に表れます。書き込み増幅は、SSD（フラッシュメモリを使うドライブ）でも問題になります。SSDのフラッシュメモリは、決まった回数書くとすり減ってしまうからです。"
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
              <strong>From Bigtable to RocksDB, 2006 to 2013.</strong> Google's Bigtable paper, presented at the OSDI
              research conference in 2006, introduced the names SSTable and memtable. Bigtable spread petabytes of
              data over thousands of ordinary servers. In July 2011, Google released LevelDB as open source. LevelDB is
              a library that grew out of the code that stores Bigtable's data. Facebook made its own copy of the
              LevelDB code, changed it, and released it as RocksDB on November 21, 2013. In Facebook's tests, RocksDB
              handled random writes 10 times faster than LevelDB.
            </>
          }
          ja={
            <>
              <strong>BigtableからRocksDBへ、2006〜2013年。</strong>
              2006年に研究者の会議OSDIで発表されたGoogleのBigtableの論文が、SSTableとmemtableという名前を使いはじめました。Bigtableは、ペタバイト単位のデータを、何千台ものふつうのサーバーに分けて置くシステムです。2011年7月、GoogleはLevelDBをオープンソースとして公開しました。LevelDBは、Bigtableのデータを保存するコードから生まれたライブラリです。FacebookはLevelDBのコードを写して手を加え、2013年11月21日にRocksDBとして公開しました。Facebookのテストでは、RocksDBのランダムな書き込みはLevelDBの10倍速くなりました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["google-dalles"]} />
      <p>
        <T
          en={
            <>
              <strong>Facebook's MySQL moves to an LSM-tree, 2017.</strong> Facebook runs one of the largest
              installations in the world of MySQL, a relational database, with many tens of petabytes of data. A paper
              from January 2017 reports that Facebook was switching the storage engine under MySQL from InnoDB, which
              uses B-trees, to MyRocks, which is built on RocksDB. The reason was space. MyRocks used half the storage InnoDB needed and handled more{" "}
              <Term def={GLOSSARY.foundations_transaction}>transactions</Term> per second, with reads only slightly
              slower.
            </>
          }
          ja={
            <>
              <strong>FacebookのMySQLがLSMツリーへ、2017年。</strong>
              Facebookは、リレーショナルデータベースMySQLを、何十ペタバイトものデータで動かしています。世界でも最大級の規模です。2017年1月の論文によると、FacebookはMySQLの下のストレージエンジンを、B-treeを使うInnoDBから、RocksDBの上に作ったMyRocksへ切りかえていました。理由は容量です。MyRocksはInnoDBの半分の領域で済み、1秒に処理できる<Term def={GLOSSARY.foundations_transaction}>トランザクション</Term>も多く、読み取りがわずかに遅くなるだけでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Data warehouses read columns, not rows.</strong> Not every database serves one user at a time.
              Analysts run queries that scan millions of rows to compute totals. This use is called online analytic
              processing (OLAP). Companies copy their data into a separate database for it, called a data warehouse.
              A big company such as Apple, Walmart or eBay may have tens of petabytes in its warehouse. The main tables
              often have more than 100 columns, but a typical query reads only 4 or 5. Column-oriented storage keeps
              each column in its own file, so such a query reads only those few columns, a small slice of the table.
            </>
          }
          ja={
            <>
              <strong>データウェアハウスは行ではなく列を読む。</strong>
              データベースがいつも1人の利用者に答えているとはかぎりません。分析担当者は、何百万行も読んで合計を出すクエリを実行します。この使い方をOLAP（online analytic processing、オンライン分析処理）といいます。会社はそのために、データウェアハウスという別のデータベースへデータをコピーします。Apple、Walmart、eBayのような大きな会社では、データウェアハウスに何十ペタバイトものデータがあることもあります。中心となる表には100を超える列があることも多いのですが、ふつうのクエリが読むのは4つか5つです。列指向ストレージは列ごとに別のファイルにしまうので、こうしたクエリはその数列だけ、つまり表のごく一部を読むだけで済みます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
