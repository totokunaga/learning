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
          fr={
            <>
              Les leçons précédentes disaient que les SSD sont plus rapides. Celle-ci mesure de combien, et montre quand l’écart
              est énorme et quand il est faible. Tout dépend des blocs que vous voulez lire : sont-ils côte à côte, ou dispersés
              sur le disque ?
            </>
          }
        />
      </p>

      <h2>
        <T en="A race" ja="レース" fr="Une course" />
      </h2>
      <p>
        <T
          en={
            <>
              An HDD spends its time on three things. A <strong>seek</strong> moves the head to the right track,
              about 9 ms on average for a desktop drive. Then the head waits for the sector to come around, 4.2 ms on
              average at 7200 RPM. Then it reads, at about 200 MB/s. When the HDD reads blocks in order, it seeks and
              waits for the platter once. When it reads scattered blocks, it seeks and waits for every block. Reading blocks in order is a{" "}
              <strong>sequential read</strong>, and reading scattered blocks is a <strong>random read</strong>.
            </>
          }
          ja={
            <>
              HDDが時間を使うのは3つのことです。まず<strong>シーク</strong>
              でヘッドを目的のトラックへ動かします。デスクトップ用のドライブなら平均で約9 msです。次に、セクタが回ってくるのを待ちます。7200 RPMなら平均4.2 msです。最後に、約200 MB/sの速さで読みます。順番に読めば、シークと回転待ちは1回ですみます。ばらばらのブロックを読むと、ブロックごとに毎回かかります。順番に読むことを<strong>シーケンシャル読み出し</strong>、ばらばらに読むことを<strong>ランダム読み出し</strong>といいます。
            </>
          }
          fr={
            <>
              Un disque dur passe son temps à trois choses. Une <strong>recherche</strong> (seek) amène la tête sur la bonne
              piste, en environ 9 ms en moyenne pour un disque de bureau. Ensuite, la tête attend que le secteur arrive, 4,2 ms en
              moyenne à 7200 RPM. Enfin, elle lit, à environ 200 MB/s. Quand le disque dur lit des blocs dans l’ordre, il ne
              cherche et n’attend le plateau qu’une fois. Quand il lit des blocs dispersés, il cherche et attend pour chaque bloc.
              Lire des blocs dans l’ordre est une <strong>lecture séquentielle</strong>, et lire des blocs dispersés est une{" "}
              <strong>lecture aléatoire</strong>.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An SSD has no moving parts. In this race, each of its 16 flash chips reads a 16 KB page in 45 µs. In the
              scattered race, the program asks for one block, waits for it, then asks for the next. So only one chip is
              busy at a time, and this fast NVMe SSD reads about 22,000 scattered blocks per second. In order, the program
              can ask for a long run of blocks in one request, so the drive spreads it over all 16 chips at once. When a program queues many scattered
              reads, as NVMe allows on a large scale, the SSD can keep many chips busy too.
            </>
          }
          ja={
            <>
              SSDには動く部品がありません。このレースのSSDでは、16枚のフラッシュチップがそれぞれ16 KBのページを45 µsで読みます。ばらばらのレースでは、プログラムがブロックを1つ頼み、届くのを待ってから次を頼みます。そのため、働くチップは一度に1枚だけで、この速いNVMe SSDでも、ばらばらのブロックを1秒に約22,000個しか読めません。順番に読むときは、プログラムがつながったブロックをまとめて1回で頼めるので、ドライブは16枚すべてを同時に働かせられます。NVMeでは、大量の読み出しをまとめて頼めます。プログラムがそうすれば、ばらばらの読み出しでも多くのチップを同時に働かせられます。
            </>
          }
          fr={
            <>
              Un SSD n’a aucune pièce mobile. Dans cette course, chacune de ses 16 puces flash lit une page de 16 KB en 45 µs.
              Dans la course aux blocs dispersés, le programme demande un bloc, l’attend, puis demande le suivant. Une seule puce
              travaille donc à la fois, et ce SSD NVMe rapide lit environ 22 000 blocs dispersés par seconde. Dans l’ordre, le
              programme peut demander une longue suite de blocs en une seule requête, et le disque la répartit alors sur les 16
              puces à la fois. Quand un programme met en file d’attente de nombreuses lectures dispersées, comme le NVMe le
              permet à grande échelle, le SSD peut lui aussi occuper de nombreuses puces.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "HDD against SSD", ja: "HDD対SSD", fr: "Disque dur contre SSD" }}
        hint={{
          en: "Race with scattered blocks, then with blocks in order. Play it at the SSD's speed to watch the SSD's chips work.",
          ja: "ばらばらのブロックと、順番に並んだブロックで、それぞれレースしてみましょう。SSDに合わせた速さで再生すると、SSDのチップが働くようすが見えます。",
          fr: "Faites la course avec des blocs dispersés, puis avec des blocs dans l’ordre. Calez l’animation sur le SSD pour voir travailler ses puces.",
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
            fr={
              <>
                Démarrer un ordinateur ou une application, c’est lire des milliers de petits fichiers dispersés sur le disque.
                C’est le pire cas pour un disque dur, donc remplacer un disque dur par un SSD réduit surtout le temps de démarrage.
                Copier une seule grosse vidéo y gagne beaucoup moins.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="The latency ladder" ja="レイテンシのはしご" fr="L’échelle des latences" />
      </h2>
      <p>
        <T
          en={
            <>
              Latency is the time one read takes, from the request to the data. This ladder starts at RAM,
              about 100 ns per read, and goes down to the HDD. SSDs answer in tens of microseconds, hundreds of times
              slower than RAM. An HDD needs about 13 ms per scattered read, hundreds of times slower again. The numbers
              are so far apart that a single bar cannot show them all. The lesson "Pipelining" in Inside the CPU
              used latency for the time one job takes. The lesson "How memory remembers bits" in Inside the CPU lined up these same
              levels, from registers down to the SSD.
            </>
          }
          ja={
            <>
              レイテンシとは、1回の読み出しを頼んでから、データが届くまでの時間です。このはしごは、約100 nsのRAMから始まり、HDDまで下りていきます。SSDは数十マイクロ秒で、RAMの数百倍の時間がかかります。HDDは、ばらばらの読み出し1回に約13 msかかり、そこからさらに数百倍です。数字がかけはなれているので、1本のバーではすべてを表せません。「CPUのしくみ」の「パイプライン」のレッスンでは、1つの仕事にかかる時間をレイテンシとよびました。「CPUのしくみ」の「メモリがビットを覚えるしくみ」のレッスンでは、同じ階層をレジスタからSSDまで並べました。
            </>
          }
          fr={
            <>
              La latence est le temps que prend une lecture, de la demande jusqu’aux données. Cette échelle part de la RAM,
              environ 100 ns par lecture, et descend jusqu’au disque dur. Les SSD répondent en quelques dizaines de
              microsecondes, des centaines de fois plus lentement que la RAM. Un disque dur a besoin d’environ 13 ms par lecture
              dispersée, encore des centaines de fois plus. Les nombres sont si éloignés qu’une seule barre ne peut pas tous les
              montrer. La leçon « Le pipeline » du cours « Au cœur du processeur » appelait latence le temps que prend une tâche.
              La leçon « Comment la mémoire retient les bits » du même cours alignait ces mêmes niveaux, des registres jusqu’au
              SSD.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Zooming through the ladder", ja: "はしごを拡大していく", fr: "Zoomer le long de l’échelle" }}
        hint={{
          en: "Start at the HDD's scale, then zoom in to the SSDs and then to RAM. Watch the slower bars run past the edge.",
          ja: "HDDの目盛りから始めて、SSD、RAMへと拡大してみましょう。遅いバーは端からはみ出していきます。",
          fr: "Partez de l’échelle du disque dur, puis zoomez sur les SSD, puis sur la RAM. Regardez les barres plus lentes dépasser du cadre.",
        }}
      >
        <Ladder />
      </Stage>

      <h2>
        <T en="Throughput and IOPS" ja="スループットとIOPS" fr="Débit et IOPS" />
      </h2>
      <p>
        <T
          en={
            <>
              Drive makers print two kinds of speed. One is throughput: how many bytes per second the drive moves
              when it reads one big file in order. The lesson "Pipelining" in Inside the CPU used the same word for jobs finished per
              unit of time. The other is <strong>IOPS</strong>, input/output operations per second. It is how many
              separate small reads or writes the drive finishes each second. For an SSD, throughput depends on the link
              and the number of chips. IOPS depends on how long each read waits and how many reads the drive can work on at once.
            </>
          }
          ja={
            <>
              ドライブのメーカーは、2種類の速さを書いています。1つはスループットで、大きなファイル1つを順番に読むとき、1秒に何バイト運べるかです。「CPUのしくみ」の「パイプライン」のレッスンでも、一定の時間あたりに仕上がる仕事の数をこの言葉でよびました。もう1つは
              <strong>IOPS</strong>
              （1秒あたりの入出力の回数）で、小さな読み書きを1秒に何回終えられるかです。SSDのスループットは接続とチップの数で決まり、IOPSは、読み出し1回ごとの待ち時間と、一度にいくつの読み出しを進められるかで決まります。
            </>
          }
          fr={
            <>
              Les fabricants de disques affichent deux sortes de vitesse. La première est le débit : combien d’octets par seconde
              le disque transfère quand il lit un gros fichier dans l’ordre. La leçon « Le pipeline » du cours « Au cœur du
              processeur » employait le même mot pour le nombre de tâches terminées par unité de temps. La seconde est le nombre
              d’<strong>IOPS</strong>, les opérations d’entrée-sortie par seconde. C’est le nombre de petites lectures ou
              écritures séparées que le disque termine chaque seconde. Pour un SSD, le débit dépend de la liaison et du nombre de
              puces. Les IOPS dépendent du temps d’attente de chaque lecture et du nombre de lectures que le disque peut traiter à
              la fois.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Two kinds of fast", ja: "2種類の「速い」", fr: "Deux façons d’être rapide" }}
        hint={{
          en: "Switch between one big file and scattered blocks. The ranking stays the same. Compare how many times faster each SSD is than the HDD.",
          ja: "大きなファイル1つと、ばらばらのブロックを切りかえてみましょう。順位は変わりません。それぞれのSSDがHDDの何倍速いかを比べてみましょう。",
          fr: "Passez d’un gros fichier à des blocs dispersés. Le classement ne change pas. Comparez combien de fois chaque SSD est plus rapide que le disque dur.",
        }}
      >
        <Throughput />
      </Stage>
      <RealPhotos ids={["storage-racks"]} />
    </MotionConfig>
  );
}
