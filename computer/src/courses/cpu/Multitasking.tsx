import { lazy, Suspense, useMemo, useState, type ReactNode } from "react";
import { LayoutGroup, motion, MotionConfig } from "motion/react";
import { Callout, Stage, Steady, Term, useTicker } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T, useT, type Bi, type Lang } from "../../i18n";
import "./Multitasking.css";
import { APPS, withGameThreads, type App } from "./multitasking/apps";
import {
  simulate,
  snapshot,
  summarize,
  type CoreNow,
  type IoWait,
  type ProcNow,
  type TimelineEvent,
} from "./multitasking/scheduler";

const ChipModelStage = lazy(() => import("./multitasking/ChipModel"));

const SWITCH_COST = 1;
/** The register tag and both slots it moves between share this height, so moving it never resizes a box. */
const REG_TAG_HEIGHT = 28;
const MULTI_SLICE = 3;
const TICK_MS = 50;
const UNITS_PER_TICK = 0.125;
const SWITCH_SLOWDOWN = 0.5;

const DEVICE: Record<IoWait["on"], Required<Bi>> = {
  disk: { en: "disk", ja: "ディスク", fr: "disque" },
  network: { en: "network", ja: "ネットワーク", fr: "réseau" },
};
/** Fits the 100px label column of the timeline. */
const DEVICE_SHORT: Record<IoWait["on"], Bi> = { ...DEVICE, network: { en: "network", ja: "ネット", fr: "réseau" } };

const coresLabel = (c: number): Bi => ({ en: `${c} core${c > 1 ? "s" : ""}`, ja: `${c}コア`, fr: `${c} cœur${c > 1 ? "s" : ""}` });

export default function MultitaskingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="Right now your computer is running hundreds of programs: music, a browser, chat, background updates. But a simple CPU core, like our toy CPU, can only follow one stream of instructions at a time. So how does everything seem to run at once?"
          ja="いまこの瞬間も、あなたのコンピュータでは何百ものプログラムが動いています。音楽、ブラウザ、チャット、裏で動くアップデートなどです。でも、おもちゃのCPUのような単純なコアが一度にたどれる命令の流れは、1本だけです。では、どうしてすべてが同時に動いているように見えるのでしょう？"
          fr="En ce moment, votre ordinateur fait tourner des centaines de programmes : musique, navigateur, messagerie, mises à jour en arrière-plan. Pourtant, un cœur de processeur simple, comme notre processeur jouet, ne peut suivre qu’un seul flux d’instructions à la fois. Alors comment tout peut-il sembler tourner en même temps ?"
        />
      </p>
      <p>
        <T
          en={
            <>
              The <b>operating system</b> (OS) is the program in charge of the computer. One of its jobs is to share the
              CPU between programs. Its <b>scheduler</b> gives each program a short turn, called a <b>time slice</b>,
              then moves on to the next one in line. The turns are so short that all the programs seem to run at once.
              Taking turns in a circle like this is called <b>round-robin</b> scheduling.
            </>
          }
          ja={
            <>
              <b>オペレーティングシステム</b>（OS）は、コンピュータ全体を管理するプログラムです。その仕事の1つが、CPUを複数のプログラムで分け合うことです。OSの中の<b>スケジューラ</b>は、各プログラムに<b>タイムスライス</b>と呼ばれる短い持ち時間を与え、それが終わると列の次のプログラムに移ります。持ち時間が短いので、すべてのプログラムが同時に動いているように見えます。このように輪になって順番に回すやり方を、<b>ラウンドロビン</b>方式のスケジューリングと呼びます。
            </>
          }
          fr={
            <>
              Le <b>système d’exploitation</b> (OS) est le programme qui dirige l’ordinateur. L’une de ses tâches est de partager
              le processeur entre les programmes. Son <b>ordonnanceur</b> donne à chaque programme un tour très court, appelé{" "}
              <b>quantum de temps</b>, puis passe au suivant dans la file. Les tours sont si courts que tous les programmes
              semblent tourner en même temps. Ce partage où chacun passe à son tour, en cercle, s’appelle l’ordonnancement{" "}
              <b>round-robin</b> (ou « tourniquet »).
            </>
          }
        />
      </p>

      <SingleCoreStage />

      <h2>
        <T en="The context switch" ja="コンテキストスイッチ" fr="Le changement de contexte" />
      </h2>
      <p>
        <T
          en={
            <>
              Every program has its own register values: its own PC, its own A and B. To pause a program, the OS{" "}
              <b>saves</b> those registers to a spot in memory set aside for that program. To resume another program,
              it <b>loads</b> that program's saved registers back into the core. The program continues from exactly
              where it stopped, and it cannot tell that it was paused. That swap is a <b>context switch</b>. Watch the
              little register tag move between the core and the cards above. No program does any work while the tag
              moves. Those moments are the grey striped blocks on the timeline.
            </>
          }
          ja={
            <>
              どのプログラムも、自分専用のレジスタの値を持っています。自分のPC、自分のA、自分のBです。プログラムを一時停止するとき、OSはそのレジスタの値を、メモリの中の、そのプログラム専用の場所に<b>保存</b>します。別のプログラムを再開するときは、そのプログラムの保存しておいたレジスタの値を、コアに<b>読み込み</b>ます。プログラムは止まったところからそのまま続きを始めます。プログラムから見ると、一時停止の前と後で何も変わりません。この入れ替えが<b>コンテキストスイッチ</b>です。上のカードとコアの間を、小さなレジスタの札が行き来するのを見てみましょう。札が動いている間は、どのプログラムも仕事をしていません。タイムラインの灰色のしま模様のブロックが、その時間です。
            </>
          }
          fr={
            <>
              Chaque programme a ses propres valeurs de registres : son propre PC, ses propres A et B. Pour mettre un programme en
              pause, l’OS <b>sauvegarde</b> ces registres dans un emplacement de la mémoire réservé à ce programme. Pour reprendre
              un autre programme, il <b>recharge</b> dans le cœur les registres sauvegardés de ce programme. Le programme repart
              exactement là où il s’était arrêté, et il ne peut pas savoir qu’il a été mis en pause. Cet échange s’appelle un{" "}
              <b>changement de contexte</b>. Regardez la petite étiquette de registres se déplacer entre le cœur et les cartes
              ci-dessus. Aucun programme ne travaille pendant qu’elle se déplace. Ces moments correspondent aux blocs gris rayés
              de la chronologie.
            </>
          }
        />
      </p>
      <p>
        <T
          en="The time slice slider controls a trade-off. Tiny slices mean lots of switches, so a big share of the core's time goes to switching. Huge slices mean few switches. But while 🎮 Game has the core for a long turn, 🎵 Music and 💬 Chat have to wait, and the computer feels laggy. Real systems pick slices of a few to a few tens of milliseconds."
          ja="タイムスライスのスライダーで調整するのは、トレードオフ（一方をよくすると、もう一方が悪くなる関係）です。スライスが極端に短いと切り替えが増え、コアの時間の多くが切り替えに使われます。スライスが極端に長いと、切り替えは減ります。でも🎮 ゲームが長い持ち時間でコアを使っている間、🎵 音楽と💬 チャットは待たされるので、コンピュータの動きがもたついて感じられます。実際のシステムは、数ミリ秒から数十ミリ秒のスライスを選んでいます。"
          fr="Le curseur du quantum de temps règle un compromis. De tout petits quanta entraînent beaucoup de changements, si bien qu’une grande part du temps du cœur part dans ces changements. De très grands quanta entraînent peu de changements. Mais tant que 🎮 Jeu garde le cœur pour un long tour, 🎵 Musique et 💬 Messagerie doivent attendre, et l’ordinateur semble ramer. Les vrais systèmes choisissent des quanta de quelques millisecondes à quelques dizaines de millisecondes."
        />
      </p>

      <h2>
        <T en="Who decides when to switch? Interrupts" ja="いつ切り替えるかを決めるもの：割り込み" fr="Qui décide quand changer ? Les interruptions" />
      </h2>
      <p>
        <T
          en={
            <>
              The OS doesn't wait for a program to hand the CPU back. A small <b>timer</b> circuit sends the core an{" "}
              <b>interrupt</b> when the time slice is up. An interrupt is a signal that makes the CPU stop the current
              program and jump into the OS. The OS then picks which program runs next. The core shows ⏰ when this
              happens. Devices send interrupts too. When the disk or the network delivers data, it sends an interrupt,
              and the waiting program goes back in line. Its card shows 📨.
            </>
          }
          ja={
            <>
              OSは、プログラムが自分からCPUを返すのを待ちません。タイムスライスが終わると、小さな<b>タイマー</b>回路がコアに<b>割り込み</b>を送ります。割り込みとは、CPUにいまのプログラムを止めさせ、OSへジャンプさせる信号です。そのあとOSが、次にどのプログラムを動かすかを選びます。このとき、コアには⏰が表示されます。割り込みを送るのは、タイマーだけではありません。ディスクやネットワークも、データを届けると割り込みを送ります。すると、待っていたプログラムが順番待ちの列に戻ります。そのカードには📨が表示されます。
            </>
          }
          fr={
            <>
              L’OS n’attend pas qu’un programme lui rende le processeur. Un petit circuit, le <b>minuteur</b> (timer), envoie au
              cœur une <b>interruption</b> quand le quantum de temps est écoulé. Une interruption est un signal qui force le
              processeur à arrêter le programme en cours et à sauter dans l’OS. L’OS choisit alors quel programme tourne ensuite.
              Le cœur affiche ⏰ quand cela se produit. Les périphériques envoient aussi des interruptions. Quand le disque ou le
              réseau livre des données, il envoie une interruption, et le programme qui attendait retourne dans la file. Sa carte
              affiche 📨.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Disks and networks are thousands to millions of times slower than the CPU. A program that's waiting for
              them is <b>blocked</b>. It is waiting for <b>I/O</b>, short for input and output. The scheduler skips
              it and gives the core to a program that is ready to run. In the timeline, look at the 💤 rows for 🎵 Music
              and 🌐 Browser.
            </>
          }
          ja={
            <>
              ディスクやネットワークは、CPUより数千倍から数百万倍も遅いです。それらを待っているプログラムは、<b>ブロック</b>（待ち）状態になります。<b>I/O</b>（入出力）を待っているので、I/O待ちともいいます。スケジューラはそのプログラムを飛ばして、すぐに動けるプログラムにコアを渡します。タイムラインで、🎵 音楽と🌐 ブラウザの💤の行を見てみましょう。
            </>
          }
          fr={
            <>
              Les disques et les réseaux sont des milliers à des millions de fois plus lents que le processeur. Un programme qui
              les attend est <b>bloqué</b>. Il est en attente d’<b>E/S</b>, c’est-à-dire d’entrées-sorties. L’ordonnanceur le
              saute et donne le cœur à un programme prêt à tourner. Dans la chronologie, regardez les lignes 💤 de 🎵 Musique et
              de 🌐 Navigateur.
            </>
          }
        />
      </p>

      <h2>
        <T en="More cores: real parallelism" ja="コアを増やす：本当の並列処理" fr="Plus de cœurs : un vrai parallélisme" />
      </h2>
      <p>
        <T
          en={
            <>
              A <b>multi-core</b> chip has several complete cores. Each has its own registers, ALU and
              pipeline from the last lesson, so different programs can run at the same instant. The scheduler now hands out
              turns on every core.
            </>
          }
          ja={
            <>
              <b>マルチコア</b>のチップには、完全なコアがいくつも入っています。コアごとに自分のレジスタ、ALU、そして前のレッスンで見たパイプラインを持っているので、別々のプログラムが同じ瞬間に動けます。スケジューラは、それぞれのコアで、プログラムに順番を割り当てます。
            </>
          }
          fr={
            <>
              Une puce <b>multicœur</b> contient plusieurs cœurs complets. Chacun a ses propres registres, sa propre UAL et son
              propre pipeline, comme dans la leçon précédente : des programmes différents peuvent donc tourner au même instant.
              L’ordonnanceur distribue maintenant des tours sur chaque cœur.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              One program can also split its work into <b>threads</b>. A thread is a separate stream of instructions
              that shares the program's memory with the other threads. With spare cores, a two-thread game can run on
              two cores at once.
            </>
          }
          ja={
            <>
              1つのプログラムが、自分の仕事を<b>スレッド</b>に分けることもできます。スレッドとは、同じプログラムのメモリを共有する、別々の命令の流れです。空いているコアがあれば、2つのスレッドを持つゲームは、2つのコアで同時に動けます。
            </>
          }
          fr={
            <>
              Un programme peut aussi découper son travail en <b>threads</b>. Un thread est un flux d’instructions séparé, qui
              partage la mémoire du programme avec les autres threads. S’il reste des cœurs libres, un jeu à deux threads peut
              tourner sur deux cœurs à la fois.
            </>
          }
        />
      </p>

      <MultiCoreStage />
      <RealPhotos ids={["amd-phenom-x4-die", "core-i9-13900k-die-labeled", "frontier-supercomputer"]} />

      <Callout kind="idea">
        <p>
          <T
            en="More cores only help when there is enough work to share. Give 4 cores to a single one-thread program and three of them sit idle. That's why programs that need speed, like games, video editors, and browsers, are written to use many threads."
            ja="コアを増やして速くなるのは、分け合えるだけの仕事があるときだけです。スレッドが1つしかないプログラムに4つのコアを与えても、3つは何もせずに待つだけです。だから、ゲームや動画編集ソフト、ブラウザのように速さが必要なプログラムは、たくさんのスレッドを使うように作られています。"
            fr="Ajouter des cœurs n’aide que s’il y a assez de travail à partager. Donnez 4 cœurs à un seul programme à un thread, et trois d’entre eux restent inactifs. C’est pourquoi les programmes qui ont besoin de vitesse, comme les jeux, les logiciels de montage vidéo et les navigateurs, sont écrits pour utiliser de nombreux threads."
          />
        </p>
      </Callout>
      <p>
        <T
          en={
            <>
              Where do those cores live? In a 16-core desktop CPU like AMD's Ryzen 9 7950X, from 2022, they sit on two
              small silicon <b>dies</b>, 8 cores on each. A third die handles memory and the connections to the rest of
              the computer. All three are sealed inside a single <b>package</b> about 40 mm square. The package is the
              part you hold when you install a CPU.
            </>
          }
          ja={
            <>
              そのコアはどこにあるのでしょう？ 2022年に出たAMD Ryzen 9 7950Xのような16コアのデスクトップ用CPUでは、コアは8個ずつ、2枚の小さなシリコンの<b>ダイ</b>にのっています。3枚目のダイは、メモリや、コンピュータのほかの部分とのつながりを受け持ちます。3枚のダイは、40mm四方ほどの1つの<b>パッケージ</b>に封じこめられています。CPUを取りつけるときに手で持つのが、このパッケージです。
            </>
          }
          fr={
            <>
              Où se trouvent ces cœurs ? Dans un processeur de bureau à 16 cœurs comme le Ryzen 9 7950X d’AMD, sorti en 2022,
              ils sont répartis sur deux petites <b>puces</b> de silicium (dies), 8 cœurs sur chacune. Une troisième puce gère la
              mémoire et les connexions avec le reste de l’ordinateur. Les trois sont scellées dans un même <b>boîtier</b>{" "}
              d’environ 40 mm de côté. Le boîtier est la pièce que vous tenez en main quand vous installez un processeur.
            </>
          }
        />
      </p>

      <Suspense fallback={<div className="cm-scene" />}>
        <ChipModelStage />
      </Suspense>

      <p>
        <T
          en={
            <>
              Each core has its own pipeline, but a real core does more than the 4-stage pipeline in the last lesson.
              Most cores in today's phones and laptops are <b>superscalar</b>. They fetch and decode several
              instructions per cycle and have several ALUs, so one core works a bit like a few pipelines side by side.
              Many cores can also run two threads at once, which bends the one-stream rule from the start of the lesson. This is called <b>simultaneous multithreading</b>, and Intel
              calls it Hyper-Threading. The core keeps a second PC and a second set of registers, and it fills the
              empty slots in its pipeline with instructions from the second thread. That's why the Ryzen 9 7950X above
              has 16 cores but runs 32 threads at once. So counting cores does not tell you how many pipelines or
              threads a chip has.
            </>
          }
          ja={
            <>
              コアはそれぞれ自分のパイプラインを持っていますが、本物のコアは前のレッスンの4段のパイプラインよりも多くのことをします。いまのスマートフォンやノートパソコンのコアの多くは<b>スーパースカラ</b>です。1サイクルに複数の命令をフェッチ・デコードでき、ALUもいくつも持っているので、1つのコアが、いくつかのパイプラインを並べたように働きます。さらに、1つのコアで2つのスレッドを同時に動かせるコアも多くあります。レッスンの最初に見た「命令の流れは1本だけ」という決まりの例外です。これを<b>同時マルチスレッディング</b>といい、Intelはハイパースレッディングと呼んでいます。コアは2つめのPCとレジスタの組を持ち、パイプラインの空いたところを2つめのスレッドの命令でうめます。上のRyzen 9 7950Xが、コアは16個なのに32個のスレッドを同時に動かせるのはこのためです。つまり、コアの数を数えても、パイプラインやスレッドの数はわかりません。
            </>
          }
          fr={
            <>
              Chaque cœur a son propre pipeline, mais un vrai cœur fait plus que le pipeline à 4 étages de la leçon précédente.
              La plupart des cœurs des téléphones et des ordinateurs portables actuels sont <b>superscalaires</b>. Ils chargent et
              décodent plusieurs instructions par cycle et possèdent plusieurs UAL : un cœur fonctionne donc un peu comme
              quelques pipelines côte à côte. Beaucoup de cœurs peuvent aussi faire tourner deux threads à la fois, ce qui
              contourne la règle du flux unique énoncée au début de la leçon. C’est le <b>multithreading simultané</b>, qu’Intel
              appelle Hyper-Threading. Le cœur garde un second PC et un second jeu de registres, et il remplit les cases vides de
              son pipeline avec des instructions du second thread. C’est pourquoi le Ryzen 9 7950X ci-dessus a 16 cœurs mais
              fait tourner 32 threads à la fois. Compter les cœurs ne vous dit donc pas combien de pipelines ou de threads possède
              une puce.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              How can you tell when your own CPU has more work than it can handle? Open Task Manager on Windows
              (Ctrl+Shift+Esc) or Activity Monitor on a Mac and look at <b>CPU usage</b>. It is the share of time the
              cores spend running programs instead of sitting idle. High usage alone is fine. It only means the cores
              are kept busy. The CPU is <b>overloaded</b> when more threads are ready to run than there are cores, so
              some of them wait in line, like the ⏳ cards in the demos above. Your apps then feel slow, even though no
              program is broken.
            </>
          }
          ja={
            <>
              自分のCPUが、こなしきれないほどの仕事をかかえているかどうかは、どうすればわかるのでしょう？
              Windowsならタスクマネージャー（Ctrl+Shift+Escで開きます）、Macならアクティビティモニタを開いて、<b>CPU使用率</b>を見てみましょう。CPU使用率は、コアがプログラムを実行していた時間の割合です。残りは、何もせずに待っていた時間です。使用率が高いだけなら問題ありません。コアがむだなく働いているというだけです。CPUが<b>過負荷</b>なのは、すぐに動けるスレッドがコアの数より多く、いくつかが列に並んで待っているときです。上のデモの⏳のカードがそうです。このとき、どのプログラムも壊れていないのに、アプリの動きが遅く感じられます。
            </>
          }
          fr={
            <>
              Comment savoir si votre propre processeur a plus de travail qu’il ne peut en traiter ? Ouvrez le Gestionnaire des
              tâches sous Windows (Ctrl+Maj+Échap) ou le Moniteur d’activité sur Mac, et regardez l’
              <b>utilisation du processeur</b>. C’est la part du temps que les cœurs passent à exécuter des programmes plutôt qu’à
              rester inactifs. Une utilisation élevée n’est pas un problème en soi : elle veut seulement dire que les cœurs sont
              occupés. Le processeur est <b>surchargé</b> quand il y a plus de threads prêts à tourner que de cœurs, si bien que
              certains attendent leur tour, comme les cartes ⏳ des démos ci-dessus. Vos applications semblent alors lentes, même
              si aucun programme n’est défaillant.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              On a Mac or <Term def={GLOSSARY.linux}>Linux</Term>, the <code>uptime</code> command prints the <b>load average</b>. It is the average
              number of threads that were running or waiting for a core over the last 1, 5, and 15 minutes. Compare it
              with the number of cores the OS reports. A load below that number means
              threads rarely wait. A load well above it means the CPU is overloaded. (On Linux, a high load can also come
              from threads waiting for the disk.)
            </>
          }
          ja={
            <>
              Macや<Term def={GLOSSARY.linux}>Linux</Term>では、<code>uptime</code>コマンドで<b>ロードアベレージ</b>を表示できます。これは、直前の1分、5分、15分の間に、実行中だったスレッドと、コアを待っていたスレッドの数の平均です。この値を、OSが表示するコアの数と比べます。コアの数より小さければ、スレッドはほとんど待っていません。コアの数を大きく超えていれば、CPUは過負荷です。（Linuxでは、ディスクを待っているスレッドのせいでロードアベレージが高くなることもあります。）
            </>
          }
          fr={
            <>
              Sur Mac ou sous <Term def={GLOSSARY.linux}>Linux</Term>, la commande <code>uptime</code> affiche la{" "}
              <b>charge moyenne</b> (load average). C’est le nombre moyen de threads qui tournaient ou attendaient un cœur au
              cours des 1, 5 et 15 dernières minutes. Comparez-la au nombre de cœurs indiqué par l’OS. Une charge inférieure à ce
              nombre signifie que les threads attendent rarement. Une charge nettement supérieure signifie que le processeur est
              surchargé. (Sous Linux, une charge élevée peut aussi venir de threads qui attendent le disque.)
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Watch for one more trap. In Activity Monitor and in <Term def={GLOSSARY.top}><code>top</code></Term>, 100%
              for one program means one whole core, counted the way the OS counts cores. Say the OS counts 8 cores, one
              program sits at 100%, and total usage is about 12%. The CPU isn't overloaded. That program is using one
              core's worth of time, likely one busy thread, out of 8.
            </>
          }
          ja={
            <>
              もう1つ、まちがえやすい点があります。アクティビティモニタや<Term def={GLOSSARY.top}><code>top</code></Term>では、1つのプログラムの100%は、コア1つぶんをまるごと使っているという意味です。ここでのコアの数は、OSが表示する数です。たとえば、OSが数えるコアが8個で、1つのプログラムが100%、全体の使用率が12%ほどだとします。このとき、CPUは過負荷ではありません。そのプログラムは、8個のうちコア1個ぶんの時間を使っているだけです。忙しいスレッドが1つだけなのでしょう。
            </>
          }
          fr={
            <>
              Attention à un dernier piège. Dans le Moniteur d’activité et dans <Term def={GLOSSARY.top}><code>top</code></Term>,
              100 % pour un programme veut dire un cœur entier, compté comme l’OS compte les cœurs. Supposons que l’OS compte 8
              cœurs, qu’un programme soit à 100 % et que l’utilisation totale soit d’environ 12 %. Le processeur n’est pas
              surchargé. Ce programme utilise l’équivalent du temps d’un cœur, sans doute un seul thread très occupé, sur 8.
            </>
          }
        />
      </p>

      <Callout kind="fact">
        <p>
          <T
            en="A phone today has around 6 to 8 cores, and a laptop often has 8 to 16 or more. Your OS manages thousands of threads and switches each core hundreds or thousands of times every second. The demos here run much slower so you can watch, and they make each switch far more costly than a real one, which takes only a few microseconds."
            ja="いまのスマートフォンにはおよそ6〜8個のコアがあり、ノートパソコンでは8〜16個以上あることもよくあります。OSは何千ものスレッドを管理し、各コアを1秒間に何百回から何千回も切り替えています。ここのデモは、目で追えるようにずっとゆっくり動かしています。切り替えにかかる時間も、実際の数マイクロ秒よりずっと長くしています。"
            fr="Un téléphone actuel a environ 6 à 8 cœurs, et un ordinateur portable en a souvent 8 à 16, voire plus. Votre OS gère des milliers de threads et fait changer chaque cœur de programme des centaines ou des milliers de fois par seconde. Les démos de cette page tournent beaucoup plus lentement pour que vous puissiez suivre, et chaque changement y coûte bien plus cher qu’un vrai, qui ne prend que quelques microsecondes."
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}

type Verdict = { icon: string; text: Bi; color: string };

const VERDICT: Record<"thrash" | "laggy" | "good", Verdict> = {
  thrash: {
    icon: "😵",
    text: {
      en: "Too much switching! A big share of the core's time goes to saving and loading registers.",
      ja: "切り替えが多すぎます！ コアの時間の多くが、レジスタの保存と読み込みに使われています。",
      fr: "Trop de changements ! Une grande part du temps du cœur part dans la sauvegarde et le rechargement des registres.",
    },
    color: "var(--bad)",
  },
  laggy: {
    icon: "🐌",
    text: {
      en: "Laggy! Long turns make other programs freeze while they wait.",
      ja: "もたついています！ 1回の順番が長いので、待っているほかのプログラムが固まってしまいます。",
      fr: "Ça rame ! Les longs tours figent les autres programmes pendant qu’ils attendent.",
    },
    color: "var(--warn)",
  },
  good: {
    icon: "👍",
    text: {
      en: `A good balance for this demo. Switching costs some time, but no program waits too long. Real switches are far cheaper than the ${SWITCH_COST} ms here.`,
      ja: `このデモでは、ちょうどよいバランスです。切り替えに少し時間を取られますが、待たされすぎるプログラムはありません。本物の切り替えは、ここでの${SWITCH_COST} msよりずっと短い時間ですみます。`,
      fr: `Un bon équilibre pour cette démo. Les changements coûtent un peu de temps, mais aucun programme n’attend trop longtemps. Les vrais changements coûtent bien moins que les ${SWITCH_COST} ms d’ici.`,
    },
    color: "var(--good)",
  },
};

function SingleCoreStage() {
  const t = useT();
  const [slice, setSlice] = useState(3);
  const events = useMemo(() => simulate(APPS, { slice, switchCost: SWITCH_COST, cores: 1 }), [slice]);
  const stats = useMemo(() => summarize(events, APPS), [events]);
  const axisEnd = useMemo(
    () =>
      Math.max(
        ...[1, 12].map((s) => summarize(simulate(APPS, { slice: s, switchCost: SWITCH_COST, cores: 1 }), APPS).end),
      ),
    [],
  );
  const verdict =
    VERDICT[stats.switchShare > 0.35 ? "thrash" : stats.longestWait > 15 ? "laggy" : "good"];

  return (
    <Stage
      title={{ en: "One core, four programs", ja: "1つのコアに4つのプログラム", fr: "Un cœur, quatre programmes" }}
      hint={{
        en: "Press Play, then drag the time slice slider. Make slices tiny and watch the time lost to switching rise. Make them huge and watch the longest wait grow. The sections below explain the register tags, the striped blocks, and the ⏰ 📨 💤 icons, so come back to this demo as you read.",
        ja: "「再生」を押してから、タイムスライスのスライダーを動かしましょう。スライスをとても短くすると切り替えに使われた時間が増え、とても長くすると最長の待ち時間が増えるようすを見てみましょう。レジスタの札、しま模様のブロック、⏰📨💤の意味は、このあとの節で説明します。読みながらこのデモに戻ってきましょう。",
        fr: "Appuyez sur « Lecture », puis faites glisser le curseur du quantum de temps. Rendez les quanta minuscules et regardez grimper le temps perdu en changements. Rendez-les énormes et regardez s’allonger la plus longue attente. Les sections ci-dessous expliquent les étiquettes de registres, les blocs rayés et les icônes ⏰ 📨 💤 : revenez à cette démo au fil de votre lecture.",
      }}
    >
      <SchedulerView group="one" processes={APPS} events={events} cores={1} axisEnd={axisEnd} />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", marginTop: 16 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700 }}>
          <span style={{ wordBreak: "keep-all", overflowWrap: "anywhere" }}>
            <T en="Time slice" ja={<>タイム<wbr />スライス</>} fr="Quantum de temps" />
          </span>
          <input
            type="range"
            min={1}
            max={12}
            value={slice}
            onChange={(e) => setSlice(Number(e.target.value))}
            style={{ accentColor: "var(--accent)", width: 200 }}
          />
          <span className="mono" style={{ minWidth: 52 }}>
            {slice} ms
          </span>
        </label>
        <span style={{ color: "var(--muted)", fontSize: ".85rem" }}>
          {t({
            en: `Each context switch costs ${SWITCH_COST} ms.`,
            ja: `コンテキストスイッチ1回に${SWITCH_COST} msかかります。`,
            fr: `Chaque changement de contexte coûte ${SWITCH_COST} ms.`,
          })}
        </span>
      </div>
      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginTop: 12 }}
      >
        <Stat label={t({ en: "everything finished at", ja: "すべて終わった時刻", fr: "tout était terminé à" })} value={`${stats.end} ms`} />
        <Stat
          label={t({ en: "time lost to switching", ja: "切り替えに使われた時間の割合", fr: "temps perdu en changements" })}
          value={`${Math.round(stats.switchShare * 100)}%`}
          meter={stats.switchShare / 0.5}
          bad={stats.switchShare > 0.35}
        />
        <Stat
          label={t({ en: "longest a program waited for a turn", ja: "1つのプログラムが順番を待った最長の時間", fr: "plus longue attente d’un programme avant son tour" })}
          value={`${stats.longestWait} ms`}
          meter={stats.longestWait / 22}
          bad={stats.longestWait > 15}
        />
      </div>
      <motion.p
        key={verdict.icon}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ margin: "12px 0 0", color: verdict.color, fontWeight: 600 }}
      >
        <Steady all={Object.values(VERDICT).map((v) => `${v.icon} ${t(v.text)}`)}>
          {verdict.icon} {t(verdict.text)}
        </Steady>
      </motion.p>
    </Stage>
  );
}

function MultiCoreStage() {
  const t = useT();
  const [cores, setCores] = useState(1);
  const [threads, setThreads] = useState(false);
  const processes = useMemo(() => (threads ? withGameThreads(APPS) : [...APPS]), [threads]);
  const ends = useMemo(
    () =>
      [1, 2, 4].map((c) => ({
        cores: c,
        end: summarize(simulate(processes, { slice: MULTI_SLICE, switchCost: SWITCH_COST, cores: c }), processes).end,
      })),
    [processes],
  );
  const events = useMemo(
    () => simulate(processes, { slice: MULTI_SLICE, switchCost: SWITCH_COST, cores }),
    [processes, cores],
  );
  const axisEnd = useMemo(
    () =>
      Math.max(
        ...[APPS, withGameThreads(APPS)].map(
          (ps) => summarize(simulate(ps, { slice: MULTI_SLICE, switchCost: SWITCH_COST, cores: 1 }), ps).end,
        ),
      ),
    [],
  );
  const slowest = Math.max(...ends.map((e) => e.end));

  return (
    <Stage
      title={{ en: "Add more cores", ja: "コアを増やそう", fr: "Ajouter des cœurs" }}
      hint={{
        en: "Switch between 1, 2 and 4 cores. Then split the game into 2 threads and try 4 cores again.",
        ja: "1、2、4コアを切り替えてみましょう。次にゲームを2つのスレッドに分けて、もう一度4コアで試してみましょう。",
        fr: "Passez de 1 à 2 puis à 4 cœurs. Découpez ensuite le jeu en 2 threads et réessayez avec 4 cœurs.",
      }}
    >
      <div className="controls" style={{ marginTop: 0, marginBottom: 12 }}>
        {[1, 2, 4].map((c) => (
          <button
            key={c}
            type="button"
            className={c === cores ? "btn primary" : "btn"}
            aria-pressed={c === cores}
            onClick={() => setCores(c)}
          >
            {t(coresLabel(c))}
          </button>
        ))}
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, marginLeft: 12, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={threads}
            onChange={(e) => setThreads(e.target.checked)}
            style={{ accentColor: "var(--accent)", width: 18, height: 18 }}
          />
          <T en="Split 🎮 Game into 2 threads" ja="🎮 ゲームを2つのスレッドに分ける" fr="Découper 🎮 Jeu en 2 threads" />
        </label>
      </div>

      <SchedulerView group="multi" processes={processes} events={events} cores={cores} axisEnd={axisEnd} />

      <div style={{ display: "grid", gap: 6, marginTop: 16 }}>
        {ends.map((e) => {
          const on = e.cores === cores;
          return (
            <div
              key={e.cores}
              style={{
                display: "grid",
                gridTemplateColumns: "120px 1fr",
                gap: 10,
                alignItems: "center",
                opacity: on ? 1 : 0.55,
              }}
            >
              <span style={{ fontWeight: on ? 700 : 400, fontSize: ".9rem" }}>
                {t(coresLabel(e.cores))}
              </span>
              <div style={{ height: 22, background: "var(--panel-2)", borderRadius: 6, overflow: "hidden" }}>
                <motion.div
                  initial={false}
                  animate={{ width: `${(e.end / slowest) * 100}%` }}
                  style={{
                    height: "100%",
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingRight: 8,
                    fontSize: ".8rem",
                    fontWeight: 700,
                    color: "var(--bg)",
                    whiteSpace: "nowrap",
                    background: on ? "var(--accent)" : "var(--muted)",
                  }}
                >
                  {t({ en: `all done at ${e.end} ms`, ja: `${e.end} msで完了`, fr: `tout fini à ${e.end} ms` })}
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
}

function Stat({ label, value, meter, bad }: { label: string; value: string; meter?: number; bad?: boolean }) {
  return (
    <div
      style={{
        padding: "10px 12px",
        borderRadius: 12,
        background: "var(--panel-2)",
        border: `1px solid ${bad ? "var(--bad)" : "var(--line)"}`,
      }}
    >
      <motion.div
        key={value}
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        className="mono"
        style={{
          fontSize: "1.3rem",
          fontWeight: 800,
          color: bad ? "var(--bad)" : "var(--text)",
          transformOrigin: "left",
        }}
      >
        {value}
      </motion.div>
      <div style={{ color: "var(--muted)", fontSize: ".8rem" }}>{label}</div>
      {meter !== undefined && (
        <div style={{ height: 6, borderRadius: 99, background: "var(--line)", marginTop: 6, overflow: "hidden" }}>
          <motion.div
            initial={false}
            animate={{ width: `${Math.min(1, meter) * 100}%` }}
            style={{ height: "100%", borderRadius: 99, background: bad ? "var(--bad)" : "var(--accent)" }}
          />
        </div>
      )}
    </div>
  );
}

function loading(c: Extract<CoreNow, { kind: "switch" }>): boolean {
  return c.from === null || c.progress >= 0.5;
}

function registers(processes: readonly App[], pid: string, work: number): { pc: number; a: number } {
  const i = processes.findIndex((p) => p.id === pid);
  const done = Math.floor(work);
  return { pc: 100 * (i + 1) + done * 4, a: (37 * (i + 3) * (done + 1)) % 256 };
}

const STARTING_UP: Bi = { en: "🚀 Starting up", ja: "🚀 起動中", fr: "🚀 Démarrage" };

function reasonText(until: "slice" | "io" | "done", p: App): Bi {
  const who = (lang: Lang) => `${p.icon} ${p.name[lang]}`;
  if (until === "slice") {
    return { en: `⏰ Timer interrupt! Time's up for ${who("en")}`, ja: `⏰ タイマー割り込み！ ${who("ja")}の持ち時間が終わりました`, fr: `⏰ Interruption du minuteur ! Le temps de ${who("fr")} est écoulé` };
  }
  if (until === "io") {
    const device = p.io ? DEVICE[p.io.on] : { en: "device", ja: "装置", fr: "périphérique" };
    return { en: `💤 ${who("en")} must wait for the ${device.en}`, ja: `💤 ${who("ja")}は${device.ja}を待ちます`, fr: `💤 ${who("fr")} doit attendre le ${device.fr}` };
  }
  return { en: `✓ ${who("en")} finished`, ja: `✓ ${who("ja")}が終わりました`, fr: `✓ ${who("fr")} a terminé` };
}

function switchReason(events: readonly TimelineEvent[], core: number, at: number, byId: Map<string, App>): Bi {
  const before = events.find((e) => e.kind === "run" && e.core === core && e.end === at);
  const p = before?.kind === "run" ? byId.get(before.pid) : undefined;
  return before?.kind === "run" && p ? reasonText(before.until, p) : STARTING_UP;
}

const RUNNING: Bi = { en: "fetch → decode → execute…", ja: "フェッチ → デコード → 実行…", fr: "chargement → décodage → exécution…" };
const IDLE: Bi = { en: "nothing to do", ja: "やることなし", fr: "rien à faire" };
const loadingText = (p: App): Bi => ({ en: `loading ${p.icon}'s registers…`, ja: `${p.icon}のレジスタを読み込み中…`, fr: `rechargement des registres de ${p.icon}…` });
const savingText = (p: App): Bi => ({ en: `saving ${p.icon}'s registers…`, ja: `${p.icon}のレジスタを保存中…`, fr: `sauvegarde des registres de ${p.icon}…` });

/** Every message a core box can show, so its text slots can reserve room for the longest one. */
function coreTexts(processes: readonly App[]) {
  return {
    label: [
      ...processes.map((p): Bi => ({ en: `${p.icon} ${p.name.en}`, ja: `${p.icon} ${p.name.ja}`, fr: `${p.icon} ${p.name.fr}` })),
      { en: "context switch", ja: "切り替え中", fr: "changement de contexte" },
      { en: "idle", ja: "空き", fr: "inactif" },
    ],
    reason: [
      STARTING_UP,
      RUNNING,
      IDLE,
      ...processes.flatMap((p) => (["slice", "done", ...(p.io ? ["io" as const] : [])] as const).map((u) => reasonText(u, p))),
    ],
    action: processes.flatMap((p) => [loadingText(p), savingText(p)]),
  };
}

function SchedulerView({
  group,
  processes,
  events,
  cores,
  axisEnd,
}: {
  group: string;
  processes: readonly App[];
  events: readonly TimelineEvent[];
  cores: number;
  axisEnd: number;
}) {
  const tr = useT();
  const end = useMemo(() => summarize(events, processes).end, [events, processes]);
  const [rawT, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const t = Math.min(rawT, end);
  const finished = t >= end;
  const now = snapshot(events, processes, cores, t);
  const switching = now.cores.some((c) => c.kind === "switch");
  useTicker(playing && !finished, TICK_MS, () =>
    setT((x) => Math.min(x + UNITS_PER_TICK * (switching ? SWITCH_SLOWDOWN : 1), end)),
  );
  const byId = new Map(processes.map((p) => [p.id, p]));
  const texts = useMemo(() => coreTexts(processes), [processes]);

  const regsOnCore = (pid: string): number | null => {
    const proc = now.procs[pid]!;
    if (proc.status === "running") return proc.core;
    if (proc.status === "switching" && proc.core !== null) {
      const c = now.cores[proc.core];
      return c?.kind === "switch" && loading(c) ? proc.core : null;
    }
    return null;
  };
  const regTag = (pid: string) => {
    const r = registers(processes, pid, now.procs[pid]!.work);
    const p = byId.get(pid)!;
    return (
      <motion.div
        key={pid}
        layoutId={`${group}-regs-${pid}`}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="mono"
        style={{
          display: "inline-flex",
          alignItems: "center",
          boxSizing: "border-box",
          height: REG_TAG_HEIGHT,
          gap: 8,
          padding: "0 8px",
          borderRadius: 8,
          fontSize: ".78rem",
          background: "var(--bg)",
          border: `2px solid ${p.color}`,
          whiteSpace: "nowrap",
        }}
      >
        <span aria-hidden>{p.icon}</span>
        <span>PC {r.pc}</span>
        <span>A {r.a}</span>
      </motion.div>
    );
  };

  return (
    <LayoutGroup id={group}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
        {processes.map((p) => (
          <ProcessCard
            key={p.id}
            process={p}
            now={now.procs[p.id]!}
            t={t}
            events={events}
            cores={cores}
            regs={regsOnCore(p.id) === null ? regTag(p.id) : null}
          />
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 8,
          marginTop: 12,
        }}
      >
        {now.cores.map((c, k) => (
          <CoreBox
            key={k}
            index={k}
            core={c}
            byId={byId}
            texts={texts}
            reason={c.kind === "switch" ? switchReason(events, k, c.event.start, byId) : null}
          >
            {processes.filter((p) => regsOnCore(p.id) === k).map((p) => regTag(p.id))}
          </CoreBox>
        ))}
      </div>

      <Gantt processes={processes} events={events} cores={cores} axisEnd={axisEnd} t={t} />

      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (finished) setT(0);
            setPlaying((p) => (finished ? true : !p));
          }}
        >
          {tr(
            playing && !finished
              ? { en: "❚❚ Pause", ja: "❚❚ 一時停止", fr: "❚❚ Pause" }
              : finished
                ? { en: "↺ Replay", ja: "↺ もう一度", fr: "↺ Rejouer" }
                : { en: "▶ Play", ja: "▶ 再生", fr: "▶ Lecture" },
          )}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setT(0);
            setPlaying(false);
          }}
        >
          <T en="↺ Reset" ja="↺ リセット" fr="↺ Réinitialiser" />
        </button>
        <input
          type="range"
          aria-label={tr({ en: "Scrub through time", ja: "時間を前後に動かす", fr: "Parcourir le temps" })}
          min={0}
          max={end}
          step={0.25}
          value={t}
          onChange={(e) => {
            setPlaying(false);
            setT(Number(e.target.value));
          }}
          style={{ flex: "1 1 160px", accentColor: "var(--accent-2)" }}
        />
        <span className="mono" style={{ color: "var(--muted)", minWidth: 110, textAlign: "right" }}>
          t = {t.toFixed(1)} ms
        </span>
      </div>
    </LayoutGroup>
  );
}

const woke = (p: App): Bi =>
  p.io
    ? { en: `📨 ${DEVICE[p.io.on].en} data arrived! Back in line`, ja: `📨 ${DEVICE[p.io.on].ja}からデータが届きました！ 列に戻ります`, fr: `📨 Données du ${DEVICE[p.io.on].fr} arrivées ! Retour dans la file` }
    : { en: "📨 data arrived! Back in line", ja: "📨 データが届きました！ 列に戻ります", fr: "📨 Données arrivées ! Retour dans la file" };

/** Every status line a process card can show while `cores` cores run. */
function statusTexts(p: App, cores: number): Bi[] {
  const at = (status: ProcNow["status"], core: number | null = null): ProcNow => ({ status, work: 0, core, on: p.io?.on });
  return [
    ...Array.from({ length: cores }, (_, k) => STATUS.running.text(at("running", k))),
    ...(["switching", "ready", "blocked", "done"] as const).map((s) => STATUS[s].text(at(s))),
    woke(p),
  ];
}

const STATUS: Record<ProcNow["status"], { text: (now: ProcNow) => Bi; color: string }> = {
  running: {
    text: (now) => ({ en: `▶ running on core ${(now.core ?? 0) + 1}`, ja: `▶ コア${(now.core ?? 0) + 1}で実行中`, fr: `▶ s’exécute sur le cœur ${(now.core ?? 0) + 1}` }),
    color: "var(--accent)",
  },
  switching: { text: () => ({ en: "⇄ loading registers…", ja: "⇄ レジスタを読み込み中…", fr: "⇄ rechargement des registres…" }), color: "var(--accent-2)" },
  ready: { text: () => ({ en: "⏳ waiting for a turn", ja: "⏳ 順番待ち", fr: "⏳ attend son tour" }), color: "var(--muted)" },
  blocked: {
    text: (now) =>
      now.on
        ? { en: `💤 waiting for the ${DEVICE[now.on].en}`, ja: `💤 ${DEVICE[now.on].ja}待ち`, fr: `💤 attend le ${DEVICE[now.on].fr}` }
        : { en: "💤 waiting for I/O", ja: "💤 I/O待ち", fr: "💤 attend une E/S" },
    color: "var(--warn)",
  },
  done: { text: () => ({ en: "✓ done", ja: "✓ 完了", fr: "✓ terminé" }), color: "var(--good)" },
};

function ProcessCard({
  process: p,
  now,
  t,
  events,
  cores,
  regs,
}: {
  process: App;
  now: ProcNow;
  t: number;
  events: readonly TimelineEvent[];
  cores: number;
  regs: ReactNode;
}) {
  const tr = useT();
  const status = STATUS[now.status];
  const justWoke =
    now.status !== "blocked" &&
    events.some((e) => e.kind === "blocked" && e.pid === p.id && t >= e.end && t < e.end + 1.5);
  const active = now.status === "running";
  return (
    <motion.div
      animate={{ borderColor: active ? p.color : "var(--line)", opacity: now.status === "done" ? 0.6 : 1 }}
      style={{
        padding: 10,
        borderRadius: 12,
        background: "var(--panel-2)",
        border: "2px solid var(--line)",
        minHeight: 118,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700 }}>
        <span aria-hidden style={{ fontSize: "1.2rem" }}>
          {p.icon}
        </span>
        <span style={{ fontSize: ".92rem", wordBreak: "keep-all" }}>{tr(p.name)}</span>
      </div>
      <div style={{ fontSize: ".78rem", color: justWoke ? "var(--electron)" : status.color, fontWeight: 600 }}>
        <Steady all={statusTexts(p, cores).map(tr)}>{tr(justWoke ? woke(p) : status.text(now))}</Steady>
      </div>
      <div
        style={{ height: 6, borderRadius: 99, background: "var(--line)", overflow: "hidden" }}
        aria-label={tr({
          en: `${Math.floor(now.work)} of ${p.work} done`,
          ja: `${p.work}のうち${Math.floor(now.work)}完了`,
          fr: `${Math.floor(now.work)} sur ${p.work} faits`,
        })}
      >
        <div style={{ height: "100%", width: `${(now.work / p.work) * 100}%`, background: p.color }} />
      </div>
      <div
        style={{
          boxSizing: "border-box",
          height: REG_TAG_HEIGHT + 6,
          padding: 2,
          borderRadius: 8,
          border: "1px dashed var(--line)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {regs ?? (
          <span style={{ fontSize: ".7rem", color: "var(--muted)" }}>
            <T en="registers on the core" ja="レジスタはコアの中" fr="registres dans le cœur" />
          </span>
        )}
      </div>
    </motion.div>
  );
}

function CoreBox({
  index,
  core,
  byId,
  texts,
  reason,
  children,
}: {
  index: number;
  core: CoreNow;
  byId: Map<string, App>;
  texts: ReturnType<typeof coreTexts>;
  reason: Bi | null;
  children: ReactNode;
}) {
  const t = useT();
  const p = core.kind === "run" ? byId.get(core.pid) : core.kind === "switch" ? byId.get(core.to) : undefined;
  const from = core.kind === "switch" && core.from ? byId.get(core.from) : undefined;
  const color = core.kind === "run" && p ? p.color : core.kind === "switch" ? "var(--muted)" : "var(--line)";
  return (
    <motion.div
      animate={{ borderColor: color }}
      style={{
        padding: 10,
        borderRadius: 14,
        border: "3px solid var(--line)",
        background: "var(--panel-2)",
        minHeight: 112,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
        <b style={{ fontSize: ".8rem", letterSpacing: ".08em", color: "var(--muted)", whiteSpace: "nowrap" }}>{t({ en: `CORE ${index + 1}`, ja: `コア ${index + 1}`, fr: `CŒUR ${index + 1}` })}</b>
        <span style={{ minWidth: 0, fontSize: ".8rem", fontWeight: 700, textAlign: "right", color: core.kind === "run" ? p?.color : "var(--muted)" }}>
          <Steady all={texts.label.map(t)}>
            {core.kind === "run" && p
              ? `${p.icon} ${t(p.name)}`
              : t(core.kind === "switch" ? { en: "context switch", ja: "切り替え中", fr: "changement de contexte" } : { en: "idle", ja: "空き", fr: "inactif" })}
          </Steady>
        </span>
      </div>
      <div
        style={{
          boxSizing: "border-box",
          height: REG_TAG_HEIGHT + 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          margin: "8px 0 4px",
          borderRadius: 10,
          background: "var(--bg)",
          padding: 4,
        }}
      >
        {children}
      </div>
      <div style={{ fontSize: ".75rem", color: core.kind === "switch" ? "var(--warn)" : "var(--muted)" }}>
        <Steady all={texts.reason.map(t)}>
          {t(core.kind === "switch" ? (reason ?? STARTING_UP) : core.kind === "run" ? RUNNING : IDLE)}
        </Steady>
        <Steady all={texts.action.map(t)}>
          {core.kind === "switch" && p ? t(loading(core) || !from ? loadingText(p) : savingText(from)) : null}
        </Steady>
      </div>
    </motion.div>
  );
}

function Gantt({
  processes,
  events,
  cores,
  axisEnd,
  t,
}: {
  processes: readonly App[];
  events: readonly TimelineEvent[];
  cores: number;
  axisEnd: number;
  t: number;
}) {
  const tr = useT();
  const ioProcs = processes.filter((p) => p.io);
  const labelW = 100;
  const width = 820;
  const laneH = 28;
  const gap = 6;
  const top = 8;
  const lanes = cores + ioProcs.length;
  const ioTop = top + cores * (laneH + gap) + 10;
  const height = ioTop + ioProcs.length * (laneH + gap) + 22;
  const x = (u: number) => labelW + (u / axisEnd) * (width - labelW - 8);
  const byId = new Map(processes.map((p) => [p.id, p]));
  const laneY = (e: TimelineEvent) =>
    e.kind === "blocked"
      ? ioTop + ioProcs.findIndex((p) => p.id === e.pid) * (laneH + gap)
      : top + e.core * (laneH + gap);
  const ticks = Array.from({ length: Math.floor(axisEnd / 5) + 1 }, (_, i) => i * 5);

  return (
    <div style={{ overflowX: "auto", contain: "inline-size", marginTop: 14 }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={tr({
          en: `Timeline of ${lanes} lanes: which program ran on each core, and which programs waited for I/O`,
          ja: `${lanes}本のレーンのタイムライン。各コアでどのプログラムが動いたか、どのプログラムがI/O待ちだったかを示します`,
          fr: `Chronologie de ${lanes} lignes : quel programme a tourné sur chaque cœur, et quels programmes ont attendu une E/S`,
        })}
        style={{ minWidth: 560 }}
      >
        <defs>
          <pattern id="mt-switch" width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={6} height={6} fill="var(--off)" />
            <line x1={0} y1={0} x2={0} y2={6} stroke="var(--muted)" strokeWidth={2.5} />
          </pattern>
        </defs>
        {Array.from({ length: cores }, (_, k) => (
          <g key={k}>
            <text x={4} y={top + k * (laneH + gap) + laneH / 2 + 4} fontSize={12} fontWeight={700} fill="var(--muted)">
              {tr({ en: `Core ${k + 1}`, ja: `コア ${k + 1}`, fr: `Cœur ${k + 1}` })}
            </text>
            <rect
              x={labelW}
              y={top + k * (laneH + gap)}
              width={width - labelW - 8}
              height={laneH}
              rx={6}
              fill="var(--panel-2)"
            />
          </g>
        ))}
        {ioProcs.map((p, i) => (
          <g key={p.id}>
            <text x={4} y={ioTop + i * (laneH + gap) + laneH / 2 + 4} fontSize={11} fill="var(--muted)">
              💤 {p.icon} {tr(DEVICE_SHORT[p.io!.on])}
            </text>
            <rect
              x={labelW}
              y={ioTop + i * (laneH + gap)}
              width={width - labelW - 8}
              height={laneH}
              rx={6}
              fill="var(--panel-2)"
              opacity={0.5}
            />
          </g>
        ))}

        {events.map((e, i) => {
          const y = laneY(e);
          const w = Math.max(1, x(e.end) - x(e.start));
          if (e.kind === "switch") {
            return <rect key={i} x={x(e.start)} y={y + 3} width={w} height={laneH - 6} rx={3} fill="url(#mt-switch)" />;
          }
          const p = byId.get(e.pid);
          const color = p?.color ?? "var(--muted)";
          return (
            <g key={i}>
              <rect
                x={x(e.start)}
                y={y + 2}
                width={w}
                height={laneH - 4}
                rx={4}
                fill={e.kind === "run" ? color : "transparent"}
                stroke={e.kind === "blocked" ? color : "none"}
                strokeDasharray={e.kind === "blocked" ? "4 3" : undefined}
                strokeWidth={2}
              />
              {w >= 18 && (
                <text x={x(e.start) + w / 2} y={y + laneH / 2 + 5} textAnchor="middle" fontSize={13}>
                  {p?.icon}
                </text>
              )}
            </g>
          );
        })}

        <rect
          x={x(t)}
          y={0}
          width={Math.max(0, x(axisEnd) - x(t))}
          height={height - 18}
          fill="var(--panel)"
          opacity={0.6}
        />
        <line x1={x(t)} x2={x(t)} y1={0} y2={height - 18} stroke="var(--accent)" strokeWidth={2} />
        {ticks.map((u) => (
          <text key={u} x={x(u)} y={height - 4} fontSize={10} textAnchor="middle" fill="var(--muted)" className="mono">
            {u}
          </text>
        ))}
        <text x={4} y={height - 4} fontSize={10} fill="var(--muted)">
          {tr({ en: "time (ms)", ja: "時間（ms）", fr: "temps (ms)" })}
        </text>
      </svg>
    </div>
  );
}
