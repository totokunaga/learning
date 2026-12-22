import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { T } from "../i18n";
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
              A drive only knows numbered blocks. You think in files with names. The <strong>file system</strong>{" "}
              connects the two. It keeps records of which blocks belong to which file, and it stores those records in
              blocks on the same drive.
            </>
          }
          ja={
            <>
              ドライブが知っているのは、番号のついたブロックだけです。人は名前のついたファイルで考えます。その2つをつなぐのが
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
              A simple file system in the style of Unix keeps three kinds of records, called <strong>metadata</strong>.
              The <strong>free-space bitmap</strong> has one bit per block, 1 for used and 0 for free. An{" "}
              <strong>inode</strong> describes one file and lists its blocks in order. A <strong>directory</strong> maps
              each name to an inode number. The name is not in the inode. It lives only in the directory.
            </>
          }
          ja={
            <>
              Unix風のかんたんなファイルシステムは、<strong>メタデータ</strong>
              とよばれる3種類の記録を持っています。<strong>空き領域ビットマップ</strong>
              は、ブロック1つにつき1ビットで、1なら使用中、0なら空きです。<strong>inode</strong>
              は1つのファイルについての記録で、そのファイルのブロックを順番に並べた一覧を持っています。
              <strong>ディレクトリ</strong>
              は、名前とinodeの番号の対応表です。名前はinodeの中にはなく、ディレクトリにだけあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A careful file system writes the data first and the records that point to it last. If the power fails
              halfway, it may leave a block marked used that no file owns, but never a name that points at garbage.
              Real file systems such as ext4 and NTFS use 4096-byte blocks by default.
            </>
          }
          ja={
            <>
              注意深いファイルシステムは、先にデータを書き、そのデータを指す記録をあとから書きます。途中で電源が切れても、だれのものでもない使用中のブロックが残るだけで、でたらめな場所を指す名前は残りません。ext4やNTFSのような本物のファイルシステムは、ふつう4096バイトのブロックを使います。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Saving a file, write by write", ja: "ファイルの保存を、書き込み1回ずつ見る" }}
        hint={{
          en: "Save a file and watch the four steps light up in order. Each flash is one write to the disk.",
          ja: "ファイルを保存して、4つの手順が順番に光るのを見てみましょう。光るたびに、ディスクへの書き込みが1回起きています。",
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
              Deleting a file only changes the records. The name leaves the directory, the inode is freed, and the
              bitmap marks the blocks free. The bytes stay on the disk until a new file needs those blocks. Recovery
              tools such as PhotoRec scan every block for the start of known file types and rebuild what they find.
            </>
          }
          ja={
            <>
              ファイルを削除しても、変わるのは記録だけです。名前がディレクトリから消え、inodeが空きになり、ビットマップでブロックが空きになります。バイトは、新しいファイルがそのブロックを使うまでディスクに残ります。PhotoRecのような復元ツールは、すべてのブロックを調べて、よく知られたファイルの種類の始まりを探し、見つけたものを組み立て直します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              SSDs add one step. With the <strong>TRIM</strong> command, the operating system tells the SSD which blocks
              no longer hold anything useful. Windows sends TRIM when you delete a file, and Ubuntu and many other Linux
              systems send it in a batch once a week. Many SSDs then read those blocks back as zeros, and garbage
              collection soon erases the old pages, so recovery tools often find nothing.
            </>
          }
          ja={
            <>
              SSDでは、もう1つ手順が増えます。OSは<strong>TRIM</strong>
              コマンドで、どのブロックにもう用がないかをSSDに伝えます。Windowsはファイルを削除したときにTRIMを送り、UbuntuなどのLinuxの多くは週に1回まとめて送ります。そのあと多くのSSDは、そのブロックを読むとゼロを返すようになり、ガベージコレクションがまもなく古いページを消去します。そのため、復元ツールは何も見つけられないことがよくあります。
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
                ごみ箱を空にしても、HDDの上のファイルはこわれません。バイトを読めなくするには、ファイルが使っていたすべてのブロックを、プログラムで上書きする必要があります。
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
              The file system picks free blocks for each new piece of a file. When two files grow at the same time,
              their pieces take turns along the disk, and each file ends up in many separate runs of blocks, called{" "}
              <strong>extents</strong>. This is <strong>fragmentation</strong>.
            </>
          }
          ja={
            <>
              ファイルシステムは、ファイルの新しいかけらごとに空きブロックを選びます。2つのファイルが同時に大きくなると、かけらがディスクの上で交互に並び、どちらのファイルもいくつもの別々のブロックの並びに分かれます。この1つ1つの並びを
              <strong>エクステント</strong>といい、ファイルがばらばらになることを<strong>断片化</strong>といいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              For an HDD, every gap between pieces means a seek and a wait for the platter, as in the lesson on spin and
              seek. An SSD looks up each block in its mapping table, so scattered pieces cost it almost nothing. File
              systems such as ext4 try to leave room after a growing file, but files still fragment over time, worst on
              a nearly full drive.
            </>
          }
          ja={
            <>
              HDDでは、かけらとかけらの間のすき間ごとに、シークとプラッタの回転待ちが起こります。「回転とシーク」のレッスンで見たとおりです。SSDはブロックごとに対応表を調べるので、かけらが散らばっていてもほとんど遅くなりません。ext4などのファイルシステムは、大きくなるファイルのうしろに場所を空けておこうとしますが、それでも使っているうちにファイルは断片化します。ドライブがいっぱいに近いほど、ひどくなります。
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
                this for HDDs. For SSDs it usually sends TRIM instead, because moving data around would wear the flash
                and gain almost nothing.
              </>
            }
            ja={
              <>
                デフラグは、ファイルのかけらをつながったブロックの並びにコピーし直す作業です。Windowsの「ドライブの最適化」は、HDDにはデフラグを行います。SSDには、ふつう代わりにTRIMを送ります。データを動かしてもほとんど速くならず、フラッシュがすり減るだけだからです。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
