import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { SaveFile } from "./files/SaveFile";
import { DeleteRecover } from "./files/DeleteRecover";
import { Fragments } from "./files/Fragments";
import "./Files.css";

export default function FilesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A drive reads and writes only numbered blocks. You think in files with names. The <strong>file system</strong>{" "}
              connects the two. It keeps records of which blocks belong to which file, and it stores those records in
              blocks on the same drive.
            </>
          }
          ja={
            <>
              ドライブが読み書きするのは、番号のついたブロックだけです。人は名前のついたファイルで考えます。その2つをつなぐのが
              <strong>ファイルシステム</strong>
              です。どのブロックがどのファイルのものかを記録し、その記録も同じドライブのブロックにしまっておきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Saving a file" ja="ファイルを保存する" />
      </h2>
      <p>
        <T
          en={
            <>
              A simple file system in the style of <Term def={GLOSSARY.unix}>Unix</Term> keeps three kinds of records, called <strong>metadata</strong>.
              The <strong>free-space bitmap</strong> has one bit per block, 1 for used and 0 for free. An{" "}
              <strong>inode</strong> describes one file and lists its blocks in order. A <strong>directory</strong> maps
              each name to an inode number. The name is not in the inode. Only the directory holds it. Real file systems
              such as ext4 and NTFS use 4096-byte blocks by default. On a drive that reports 512-byte blocks, one file system block covers 8 of the drive's blocks. The demos below treat the two as the same size.
            </>
          }
          ja={
            <>
              <Term def={GLOSSARY.unix}>Unix</Term>風のかんたんなファイルシステムは、<strong>メタデータ</strong>
              とよばれる3種類の記録を持っています。<strong>空き領域ビットマップ</strong>
              は、ブロック1つにつき1ビットで、1なら使用中、0なら空きです。<strong>inode</strong>
              は1つのファイルについての記録で、そのファイルのブロックを順番に並べた一覧を持っています。
              <strong>ディレクトリ</strong>
              は、名前とinodeの番号の対応表です。名前はinodeの中にはなく、ディレクトリにだけあります。ext4やNTFSのような本物のファイルシステムは、ふつう4096バイトのブロックを使います。512バイトのブロックとして見せるドライブでは、ファイルシステムのブロック1つがドライブのブロック8つにあたります。下の図では、この2つを同じ大きさとしています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A careful file system marks the blocks used and writes the data first. It writes the inode and the
              directory entry, the records that point to the data, last. If the power fails
              halfway, the file system may leave a block marked used that no file owns. It never leaves a name that
              points at blocks it has not written yet. If it did, opening that name would show leftover bytes from some old
              file.
            </>
          }
          ja={
            <>
              安全な順番で書くファイルシステムは、まずブロックを使用中にしてデータを書き、データを指す記録（inodeとディレクトリ）を最後に書きます。途中で電源が切れると、だれのものでもない使用中のブロックが残ることはあります。それでも、まだ書いていないブロックを指す名前が残ることはありません。もし残ったら、その名前を開くと、昔のファイルの残りのバイトが見えてしまいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Saving a file, write by write", ja: "ファイルの保存を、書き込み1回ずつ見る" }}
        hint={{
          en: "Save a file and watch the four steps light up in order. Each highlight is one write to the drive.",
          ja: "ファイルを保存して、4つの手順が順番に光るのを見てみましょう。光るたびに、ドライブへの書き込みが1回起きています。",
        }}
      >
        <SaveFile />
      </Stage>

      <h2>
        <T en="Deleting a file" ja="ファイルを削除する" />
      </h2>
      <p>
        <T
          en={
            <>
              Deleting a file only changes the records. The file system removes the name from the directory, frees
              the inode, and marks the blocks free in the bitmap. The bytes stay on the drive until a new file needs
              those blocks. Recovery tools such as PhotoRec scan every block for the start of known file types and
              rebuild what they find.
            </>
          }
          ja={
            <>
              ファイルを削除しても、変わるのは記録だけです。ファイルシステムは、ディレクトリから名前を消し、inodeを空きにし、ビットマップでブロックを空きにします。バイトは、新しいファイルがそのブロックを使うまでドライブに残ります。PhotoRecのような復元ツールは、すべてのブロックを調べて、よく知られたファイルの種類の始まりを探し、見つけたものを組み立て直します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              SSDs add one step. With the <strong>TRIM</strong> command, the operating system tells the SSD which blocks
              no file uses anymore. Windows sends TRIM when you delete a file, and Ubuntu and many other Linux systems
              send it in a batch once a week. Many SSDs then return zeros for those blocks. Garbage collection soon
              erases the old pages, so recovery tools often find nothing.
            </>
          }
          ja={
            <>
              SSDでは、もう1つ手順が増えます。OSは<strong>TRIM</strong>
              コマンドで、もうどのファイルも使っていないブロックをSSDに伝えます。Windowsはファイルを削除したときにTRIMを送り、UbuntuなどのLinuxの多くは週に1回まとめて送ります。そのあと多くのSSDは、そのブロックを読むとゼロを返すようになります。ガベージコレクションもまもなく古いページを消去するので、復元ツールは何も見つけられないことがよくあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Delete, then try to recover", ja: "削除してから、復元してみる" }}
        hint={{
          en: "Delete cat.jpg and run the recovery tool. Then start over, delete it again, and save song.mp3 before you recover. Try the SSD too.",
          ja: "cat.jpgを削除して、復元ツールを使ってみましょう。次に最初からやり直し、削除したあと、復元する前にsong.mp3を保存してみましょう。SSDでも試してみましょう。",
        }}
      >
        <DeleteRecover />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Emptying the trash does not destroy a file on an HDD. To make the bytes unreadable, a program has to
                write over every block the file used.
              </>
            }
            ja={
              <>
                ごみ箱を空にしても、HDDからファイルの中身は消えません。バイトを読めなくするには、ファイルが使っていたすべてのブロックを、プログラムで上書きする必要があります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Files in pieces" ja="ばらばらになるファイル" />
      </h2>
      <p>
        <T
          en={
            <>
              The file system picks free blocks each time a file grows. When two files grow at the same time, their
              blocks alternate along the drive. Each file ends up in many separate pieces, and each piece is a run of
              blocks called an <strong>extent</strong>. This is <strong>fragmentation</strong>. The lesson "The heap" in Inside
              RAM used the same word for free memory split into holes too small to use. Here, one file is split into
              pieces.
            </>
          }
          ja={
            <>
              ファイルシステムは、ファイルが大きくなるたびに空きブロックを選びます。2つのファイルが同時に大きくなると、2つのファイルのブロックがドライブの上で交互に並びます。どちらのファイルも、いくつものかけらに分かれます。1つ1つのかけらはつながったブロックの並びで、
              <strong>エクステント</strong>といいます。ファイルがばらばらになることを<strong>断片化</strong>といいます。「RAMのしくみ」の「ヒープ」のレッスンでは、空いたメモリが使えない小さな穴に分かれることを断片化とよびました。ここでは、1つのファイルがかけらに分かれます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              For an HDD, every gap between pieces means a seek and a wait for the platter, as in the lesson "Spin and
              seek." An SSD looks up each block in its mapping table, so scattered pieces cost it almost nothing. File
              systems such as ext4 reserve free blocks after a growing file, but files still fragment over time.
              Fragmentation is worst on a nearly full drive.
            </>
          }
          ja={
            <>
              HDDでは、かけらとかけらの間のすき間ごとに、シークとプラッタの回転待ちが起こります。「回転とシーク」のレッスンで見たとおりです。SSDはブロックごとに対応表を調べるので、かけらが散らばっていてもほとんど遅くなりません。ext4などのファイルシステムは、大きくなるファイルのうしろに空きブロックをとっておきますが、それでも使っているうちにファイルは断片化します。断片化は、ドライブがいっぱいに近いほどひどくなります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Two downloads at once", ja: "2つのダウンロードを同時に" }}
        hint={{
          en: "Download a few times, then read video.mp4 and count the head's jumps. Defragment and read it again.",
          ja: "何回かダウンロードしてから、video.mp4を読んで、ヘッドのジャンプを数えましょう。デフラグしてから、もう一度読んでみましょう。",
        }}
      >
        <Fragments />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Defragmenting copies each file's pieces into one run of blocks. The Windows Optimize Drives tool does
                this for HDDs. For SSDs it usually sends TRIM instead. An SSD reads scattered pieces almost as fast as
                one run of blocks, so moving them would only wear out the flash.
              </>
            }
            ja={
              <>
                デフラグは、ファイルのかけらをつながったブロックの並びにコピーし直す作業です。Windowsの「ドライブの最適化」は、HDDにはデフラグを行います。SSDには、ふつう代わりにTRIMを送ります。SSDは、散らばったかけらも、つながったブロックの並びとほとんど同じ速さで読めます。そのため、データを動かしてもフラッシュがすり減るだけです。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
