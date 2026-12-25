import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { PageGrid } from "./pages/PageGrid";
import { SizeLadder } from "./pages/SizeLadder";
import { TimingBars } from "./pages/TimingBars";
import "./Pages.css";

export default function PagesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Only an erase turns a flash cell from 0 back to 1. A chip never erases one cell by itself. The bits are
              grouped into <strong>pages</strong>, and pages into <strong>erase blocks</strong>, or blocks for short.
              These are not the 4 KB pages of virtual memory or the heap blocks from <code>malloc</code> in Inside
              RAM. This lesson shows why an SSD writes an edited file to a new page instead of changing the old one.
            </>
          }
          ja={
            <>
              フラッシュのセルを0から1にもどす方法は消去だけです。そしてチップは、セルを1つだけ消去することはありません。ビットは
              <strong>ページ</strong>にまとめられ、ページはさらに<strong>消去ブロック</strong>
              （略してブロック）にまとめられています。これは、「RAMのしくみ」で出てきた仮想メモリの4 KBのページや、
              <code>malloc</code>
              で確保するヒープのブロックとは別のものです。このレッスンでは、ファイルを書き換えたとき、SSDが古いページを変えずに新しいページに書く理由を見ます。
            </>
          }
          fr={
            <>
              Seul un effacement fait repasser une cellule flash de 0 à 1. Une puce n’efface jamais une cellule isolément. Les
              bits sont regroupés en <strong>pages</strong>, et les pages en <strong>blocs d’effacement</strong>, ou blocs tout
              court. Ce ne sont ni les pages de 4 KB de la mémoire virtuelle ni les blocs du tas alloués par <code>malloc</code>{" "}
              dans le cours « Au cœur de la RAM ». Cette leçon montre pourquoi un SSD écrit un fichier modifié dans une nouvelle
              page au lieu de changer l’ancienne.
            </>
          }
        />
      </p>

      <h2>
        <T en="Write in pages, erase in blocks" ja="ページ単位で書き、ブロック単位で消す" fr="Écrire par pages, effacer par blocs" />
      </h2>
      <p>
        <T
          en={
            <>
              The chip reads and writes one whole page at a time. In current chips a page holds 16 KB of data. A page
              can be written only when it is <strong>free</strong>, which means erased. Erasing works only on a whole
              block of hundreds or thousands of pages. Inside a block, pages are written in order, starting from page
              0.
            </>
          }
          ja={
            <>
              チップは、1ページを丸ごと一度に読み書きします。いまのチップでは、1ページに 16 KB
              のデータが入ります。ページに書き込めるのは、そのページが<strong>空き</strong>
              、つまり消去ずみのときだけです。そして消去は、数百から数千のページが集まったブロック全体に対してしか行えません。ブロックの中のページは、ページ0から番号の順に書いていきます。
            </>
          }
          fr={
            <>
              La puce lit et écrit une page entière à la fois. Dans les puces actuelles, une page contient 16 KB de données. Une
              page ne peut être écrite que si elle est <strong>libre</strong>, c’est-à-dire effacée. L’effacement ne porte que sur
              un bloc entier de centaines ou de milliers de pages. Dans un bloc, les pages sont écrites dans l’ordre, à partir de
              la page 0.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              So what happens when you change a file? The page already holds data, so it would have to be erased first,
              and erasing it would also erase every other page in its block. Instead,
              the SSD writes the new version into the next free page and marks the old page <strong>invalid</strong>.
              The page with the current data is <strong>valid</strong>. The old bytes stay on the chip until the whole
              block is erased.
            </>
          }
          ja={
            <>
              では、ファイルを変更するとどうなるのでしょう。そのページにはもうデータが入っているので、書き直すにはまず消去が必要です。でも消去すると、同じブロックのほかのページもすべて消えてしまいます。そこでSSDは、新しい内容を次の空きページに書き、古いページを
              <strong>無効</strong>にします。いまのデータが入っているページは<strong>有効</strong>
              です。古いバイトは、ブロック全体が消去されるまでチップに残ります。
            </>
          }
          fr={
            <>
              Que se passe-t-il alors quand vous modifiez un fichier ? La page contient déjà des données, il faudrait donc
              d’abord l’effacer, et l’effacer effacerait aussi toutes les autres pages de son bloc. À la place, le SSD écrit la
              nouvelle version dans la page libre suivante et marque l’ancienne page comme <strong>invalide</strong>. La page qui
              contient les données actuelles est <strong>valide</strong>. Les anciens octets restent sur la puce jusqu’à
              l’effacement du bloc entier.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One block of flash pages", ja: "フラッシュのページが並ぶ1つのブロック", fr: "Un bloc de pages flash" }}
        hint={{
          en: "Press Write new data a few times, then click a valid page to edit it. Keep editing until the block is full, then erase it.",
          ja: "「新しいデータを書く」を何回か押してから、有効なページをクリックして書き換えてみましょう。ブロックがいっぱいになるまで書き換えたら、消去してみましょう。",
          fr: "Appuyez plusieurs fois sur Écrire de nouvelles données, puis cliquez sur une page valide pour la modifier. Continuez jusqu’à ce que le bloc soit plein, puis effacez-le.",
        }}
      >
        <PageGrid />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of a notebook written in pen, where the only eraser is to tear out a whole chapter. To fix a line,
                you cross it out and write the new version on the next blank line. When the chapter is full of
                crossed-out lines, you copy the good ones somewhere else and tear the chapter out.
              </>
            }
            ja={
              <>
                ペンで書くノートを思い浮かべてください。消しゴムはなく、消すには章を丸ごと破りとるしかありません。1行を直したいときは、その行に線を引いて消し、次の空いている行に直した内容を書きます。章が消した行だらけになったら、残したい行を別の場所に写してから、その章を破りとります。
              </>
            }
            fr={
              <>
                Imaginez un cahier écrit au stylo, où la seule gomme consiste à arracher un chapitre entier. Pour corriger une
                ligne, vous la barrez et vous écrivez la nouvelle version sur la ligne vierge suivante. Quand le chapitre est plein
                de lignes barrées, vous recopiez les bonnes ailleurs et vous arrachez le chapitre.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="How big is an erase block?" ja="消去ブロックはどれくらい大きいのか" fr="Quelle est la taille d’un bloc d’effacement ?" />
      </h2>
      <p>
        <T
          en={
            <>
              A flash chip is built in steps. Each step is many copies of the step before it. Here are the steps in one
              real chip, Micron's B17A, a 512 Gbit TLC die. In a TLC chip, the cells on one word line hold 3 pages,
              because each cell holds 3 bits. A word line is the wire that links the control gates of one row of cells,
              much like the word line in the lesson "One bit, one capacitor" in Inside RAM.
            </>
          }
          ja={
            <>
              フラッシュのチップは、前の段階のものをたくさん集めて次の段階を作る、という形でできています。本物のチップの例として、Micronが作る、512 GbitのTLCのダイ「B17A」の各段階を見てみましょう。TLCのチップでは、1本のワード線に並ぶセルが3ページぶんを持ちます。セル1つが3ビットを持つからです。ワード線は、1列に並んだセルの制御ゲートをつなぐ配線です。「RAMのしくみ」の「1ビットに1つのコンデンサ」のレッスンに出てきたワード線と、よく似た役目です。
            </>
          }
          fr={
            <>
              Une puce flash est construite par étapes. Chaque étape regroupe de nombreuses copies de l’étape précédente. Voici
              les étapes d’une vraie puce, la B17A de Micron, une puce TLC de 512 Gbit. Dans une puce TLC, les cellules d’une même
              ligne de mot contiennent 3 pages, car chaque cellule contient 3 bits. Une ligne de mot est le fil qui relie les
              grilles de commande d’une rangée de cellules, un peu comme la ligne de mot de la leçon « Un bit, un condensateur »
              du cours « Au cœur de la RAM ».
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "From one cell to one package", ja: "1つのセルから1つのパッケージまで", fr: "D’une cellule à un boîtier" }}
        hint={{
          en: "Zoom out one step at a time. Notice how much bigger a block is than a page. The sizes count in 1024s: 16 KB here is 16 × 1024 bytes, 1 MiB is 1024² bytes and 1 GiB is 1024³ bytes. The 3D drawing is a schematic and not to scale. A real chip has far more cells, layers, and blocks.",
          ja: "1段階ずつズームアウトしてみましょう。ブロックがページよりどれだけ大きいかに注目しましょう。大きさは1024倍ごとに単位が上がります。ここでの16 KBは16×1024バイト、1 MiBは1024²バイト、1 GiBは1024³バイトです。3Dの図は模式図で、実際の縮尺ではありません。本物のチップには、もっとずっと多くのセル・層・ブロックがあります。",
          fr: "Dézoomez une étape à la fois. Remarquez combien un bloc est plus grand qu’une page. Les tailles comptent par 1024 : ici, 16 KB valent 16 × 1024 octets, 1 MiB vaut 1024² octets et 1 GiB vaut 1024³ octets. Le dessin 3D est un schéma, pas à l’échelle. Une vraie puce a bien plus de cellules, de couches et de blocs.",
        }}
      >
        <SizeLadder />
      </Stage>
      <RealPhotos ids={["ssd-board-packages"]} />

      <h2>
        <T en="Erasing is slow" ja="消去には時間がかかる" fr="L’effacement est lent" />
      </h2>
      <p>
        <T
          en={
            <>
              The three operations take different amounts of time. A read only senses whether current flows.
              Programming sends short pulses of high voltage and checks the cell after each one, until the cell reaches
              its level. That takes about 8 to 18 times as long as a read. An erase works on a whole block and takes about
              60 times as long as a read.
            </>
          }
          ja={
            <>
              3つの操作は、かかる時間がちがいます。読み出しは、電流が流れるかどうかを調べるだけです。書き込みは、高い電圧を短いパルスでくり返しかけ、そのたびにセルが目標のレベルに届いたかを確かめます。そのため、読み出しの約8〜18倍かかります。消去はブロック全体に対して行うので、読み出しの約60倍かかります。
            </>
          }
          fr={
            <>
              Les trois opérations ne prennent pas le même temps. Une lecture détecte seulement si le courant passe. La
              programmation envoie de courtes impulsions de haute tension et vérifie la cellule après chacune, jusqu’à ce que la
              cellule atteigne son niveau. Cela prend environ 8 à 18 fois plus de temps qu’une lecture. Un effacement porte sur un
              bloc entier et prend environ 60 fois plus de temps qu’une lecture.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The numbers below come from <em>Operating Systems: Three Easy Pieces</em>, a free textbook. Newer 3D chips
              are in the same range. A 2021 study by Park and others at the ASPLOS conference gives about 90 <Term def={GLOSSARY.microsecond}>µs</Term> per read, 700 µs per
              program, and 5 ms per erase for the 48-layer TLC chips it tested.
            </>
          }
          ja={
            <>
              下の数字は、無料の教科書『Operating Systems: Three Easy Pieces』にのっているものです。新しい3Dのチップも、同じくらいの範囲に入ります。2021年に学会ASPLOSで発表されたParkらの研究では、48層のTLCのチップで、読み出しが約
              90 <Term def={GLOSSARY.microsecond}>µs</Term>、書き込みが約 700 µs、消去が約 5 ms でした。
            </>
          }
          fr={
            <>
              Les chiffres ci-dessous viennent de <em>Operating Systems: Three Easy Pieces</em>, un manuel gratuit. Les puces 3D
              plus récentes sont du même ordre. Une étude de 2021 de Park et ses collègues, présentée à la conférence ASPLOS,
              donne environ 90 <Term def={GLOSSARY.microsecond}>µs</Term> par lecture, 700 µs par programmation et 5 ms par
              effacement pour les puces TLC à 48 couches qu’elle a testées.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Read, program, and erase, drawn to scale", ja: "読み出し・書き込み・消去の時間を同じ目盛りで", fr: "Lecture, programmation et effacement, à l’échelle" }}
        hint={{
          en: "Start all three at once and watch which one finishes last. Then switch between SLC, MLC, and TLC.",
          ja: "3つを同時に始めて、どれが最後に終わるかを見てみましょう。それから、SLC・MLC・TLCを切りかえてみましょう。",
          fr: "Lancez les trois en même temps et regardez laquelle finit en dernier. Alternez ensuite entre SLC, MLC et TLC.",
        }}
      >
        <TimingBars />
      </Stage>
    </MotionConfig>
  );
}
