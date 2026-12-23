import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { Race } from "./speed/Race";
import { Ladder } from "./speed/Ladder";
import { Throughput } from "./speed/Throughput";
import "./Speed.css";

export default function SpeedLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Earlier lessons said that SSDs are faster. This one measures how much faster, and shows when the gap is
              huge and when it is small. The gap depends on whether the blocks you want sit together or are scattered
              across the drive.
            </>
          }
          ja={
            <>
              これまでのレッスンで、SSDのほうが速いという話が出てきました。このレッスンでは、どれくらい速いのかを測り、差がとても大きいときと小さいときを見ていきます。差の大きさを決めるのは、読みたいブロックがまとまっているか、ドライブのあちこちに散らばっているかです。
            </>
          }
        />
      </p>

      <h2>
        <T en="A race" ja="レース" />
      </h2>
      <p>
        <T
          en={
            <>
              An HDD spends its time on three things. A <strong>seek</strong> moves the head to the right track,
              about 9 ms on average for a desktop drive. Then the head waits for the sector to come around, 4.2 ms on
              average at 7200 RPM. Then it reads, at about 200 MB/s. When the HDD reads blocks in order, it seeks and
              waits for the platter once. When it reads scattered blocks, it seeks and waits for every block.
            </>
          }
          ja={
            <>
              HDDが時間を使うのは3つのことです。まず<strong>シーク</strong>
              でヘッドを目的のトラックへ動かします。デスクトップ用のドライブなら平均で約9 msです。次に、セクタが回ってくるのを待ちます。7200 RPMなら平均4.2 msです。最後に、約200 MB/sの速さで読みます。順番に読めば、シークと回転待ちは1回ですみます。ばらばらのブロックを読むと、ブロックごとに毎回かかります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An SSD has no moving parts. In this race, each of its 16 flash chips reads a 16 KiB page in 45 µs. All 16
              chips can work at once. At 45 µs per read, a fast NVMe SSD reads about 22,000 scattered blocks per second,
              one at a time.
            </>
          }
          ja={
            <>
              SSDには動く部品がありません。このレースのSSDでは、16枚のフラッシュチップがそれぞれ16 KiBのページを45 µsで読み、16枚すべてが同時に働けます。1回の読み出しが45 µsなので、速いNVMe SSDは、ばらばらのブロックを1個ずつ、1秒に約22,000個読みます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "HDD against SSD", ja: "HDD対SSD" }}
        hint={{
          en: "Race with scattered blocks, then with blocks in order. Play it at the SSD's speed to watch the SSD's chips work.",
          ja: "ばらばらのブロックと、順番に並んだブロックで、それぞれレースしてみましょう。SSDに合わせた速さで再生すると、SSDのチップが働くようすが見えます。",
        }}
      >
        <Race />
      </Stage>
      <RealPhotos ids={["hdd-and-ssds"]} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Starting a computer or an app means reading thousands of small files scattered across the drive. That
                is the HDD's worst case, so replacing an HDD with an SSD cuts start-up time the most. Copying one big
                video gains much less.
              </>
            }
            ja={
              <>
                コンピュータやアプリを起動するときは、ドライブのあちこちにある何千もの小さなファイルを読みます。これはHDDがいちばん苦手な読み方なので、HDDをSSDに取りかえると、起動にかかる時間がいちばん大きく縮みます。大きな動画を1つコピーするだけなら、差はずっと小さくなります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="The latency ladder" ja="レイテンシのはしご" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Latency</strong> is the time one read takes, from the request to the data. RAM answers in about
              100 ns. SSDs answer in tens of microseconds, hundreds of times slower than RAM. An HDD needs about 13 ms
              per scattered read, hundreds of times slower again. The numbers are so far apart that a single bar cannot
              show them all.
            </>
          }
          ja={
            <>
              <strong>レイテンシ</strong>
              とは、1回の読み出しで、頼んでからデータが届くまでの時間です。RAMは約100 nsで答えます。SSDは数十マイクロ秒で、RAMの数百倍の時間がかかります。HDDは、ばらばらの読み出し1回に約13 msかかり、そこからさらに数百倍です。数字がかけはなれているので、1本のバーではすべてを表せません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Zooming through the ladder", ja: "はしごを拡大していく" }}
        hint={{
          en: "Start at the HDD's scale, then zoom in to the SSDs and then to RAM. Watch the slower bars run past the edge.",
          ja: "HDDの目盛りから始めて、SSD、RAMへと拡大してみましょう。遅いバーは端からはみ出していきます。",
        }}
      >
        <Ladder />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                If a RAM read took one second, an NVMe read would take about 8 minutes, long enough to boil an egg. An
                HDD read would take about a day and a half.
              </>
            }
            ja={
              <>
                もしRAMの読み出しに1秒かかるとしたら、NVMeの読み出しには約8分かかります。卵をゆでられるくらいの時間です。HDDの読み出しなら、約1日半かかります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Throughput and IOPS" ja="スループットとIOPS" />
      </h2>
      <p>
        <T
          en={
            <>
              Drive makers print two kinds of speed. <strong>Throughput</strong> is how many bytes per second a drive
              moves when it reads one big file in order. <strong>IOPS</strong>, input/output operations per second, is
              how many separate small reads or writes it finishes each second. Throughput depends on the link and the
              number of chips. IOPS depends on how long each read waits.
            </>
          }
          ja={
            <>
              ドライブのメーカーは、2種類の速さを書いています。<strong>スループット</strong>
              は、大きなファイル1つを順番に読むときに、1秒に何バイト運べるかです。<strong>IOPS</strong>
              （1秒あたりの入出力の回数）は、小さな読み書きを1秒に何回終えられるかです。スループットは接続とチップの数で決まり、IOPSは読み出し1回ごとの待ち時間で決まります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Two kinds of fast", ja: "2種類の「速い」" }}
        hint={{
          en: "Switch between one big file and scattered blocks. The ranking stays the same. Compare how many times faster each SSD is than the HDD.",
          ja: "大きなファイル1つと、ばらばらのブロックを切りかえてみましょう。順位は変わりません。それぞれのSSDがHDDの何倍速いかを比べてみましょう。",
        }}
      >
        <Throughput />
      </Stage>
      <RealPhotos ids={["storage-racks"]} />
    </MotionConfig>
  );
}
