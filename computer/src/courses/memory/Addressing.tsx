import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { BusBurst } from "./addressing/BusBurst";
import { FindCell } from "./addressing/FindCell";
import { RowHits } from "./addressing/RowHits";
import "./Addressing.css";

export default function AddressingLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A DRAM cell, one transistor and one capacitor, sits where a word line crosses a bit line, and the cells are
              laid out in a grid. A 16 GB stick holds about 137 billion of them. As in the CPU part's "Fetch, decode,
              execute" lesson, the CPU asks for data by its address. How does the chip use one number to find one cell among billions?
            </>
          }
          ja={
            <>
              DRAMのセル（トランジスタ1個とコンデンサ1個）は、ワード線とビット線が交わるところにあり、格子の形に並んでいるのでしたね。16 GBのスティックには、セルが約1370億個あります。「CPUのしくみ」の「フェッチ、デコード、実行」のレッスンで見たように、CPUはアドレスでデータを要求します。チップは、たった1つの番号で、何十億ものセルから1つをどうやって見つけるのでしょう？
            </>
          }
          fr={
            <>
              Une cellule DRAM, faite d’un transistor et d’un condensateur, se trouve au croisement d’une ligne de mot et d’une
              ligne de bit, et les cellules sont disposées en grille. Une barrette de 16 GB en contient environ 137 milliards.
              Comme dans la leçon « Charger, décoder, exécuter » de la partie « Au cœur du processeur », le processeur demande une
              donnée par son adresse. Comment la puce se sert-elle d’un seul nombre pour trouver une cellule parmi des milliards ?
            </>
          }
        />
      </p>

      <h2>
        <T en="Splitting the address" ja="アドレスを分ける" fr="Découper l’adresse" />
      </h2>
      <p>
        <T
          en={
            <>
              Nobody searches. The address bits are split into groups, and each group picks one part of the chip. In our
              toy chip, the first bit picks a <strong>bank</strong>, which is one grid of cells that works on its own.
              The next 3 bits pick a <strong>row</strong> in that bank, and the last 3 bits pick a{" "}
              <strong>column</strong> in that row. Real chips are bigger. This lesson uses numbers for DDR4, which is
              simpler than the DDR5 stick in the first lesson. A common DDR4 chip has 16 banks, each bank has 65,536
              rows, and each row holds 8,192 bits. That makes 8 Gbit, or 1 GB, per chip.
            </>
          }
          ja={
            <>
              セルを1つずつ探すことはありません。アドレスのビットをいくつかのグループに分け、グループごとにチップの一部分を1つ選びます。このおもちゃのチップでは、最初の1ビットが
              <strong>バンク</strong>
              を選びます。バンクとは、それだけで独立して動くセルの格子のことです。次の3ビットがそのバンクの中の
              <strong>行</strong>を、最後の3ビットがその行の中の<strong>列</strong>
              を選びます。本物のチップはもっと大きいです。このレッスンでは、最初のレッスンのDDR5よりしくみが単純な、DDR4の数字を使います。よくあるDDR4のチップには16個のバンクがあります。1つのバンクには65,536行があり、1行には8,192ビットが入っています。チップ1個で8ギガビット、つまり1 GBです。
            </>
          }
          fr={
            <>
              Personne ne cherche. Les bits de l’adresse sont répartis en groupes, et chaque groupe choisit une partie de la puce.
              Dans notre puce jouet, le premier bit choisit un <strong>banc</strong>, c’est-à-dire une grille de cellules qui
              fonctionne de façon indépendante. Les 3 bits suivants choisissent une <strong>rangée</strong> dans ce banc, et les 3
              derniers une <strong>colonne</strong> dans cette rangée. Les vraies puces sont plus grandes. Cette leçon prend les
              chiffres de la DDR4, plus simple que la barrette DDR5 de la première leçon. Une puce DDR4 courante a 16 bancs, chaque
              banc a 65 536 rangées, et chaque rangée contient 8 192 bits. Cela fait 8 Gbit, soit 1 GB, par puce.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A read takes two steps. First the <strong>row decoder</strong> uses the row bits to pick one word line, and
              every cell in that row connects to its bit line at the same time. The sense amplifiers read all of those
              bits and hold them. This line of sense amplifiers is called the <strong>row buffer</strong>. Then the
              column bits pick bits out of the row buffer.
            </>
          }
          ja={
            <>
              読み出しは2段階です。まず<strong>行デコーダ</strong>
              が行のビットを使って1本のワード線を選び、その行のセルが全部いっせいにビット線につながります。センスアンプがそのビットをすべて読み取り、保持します。このセンスアンプの並びを
              <strong>行バッファ</strong>と呼びます。次に、列のビットが行バッファの中から目的のビットを選び出します。
            </>
          }
          fr={
            <>
              Une lecture se fait en deux temps. D’abord, le <strong>décodeur de rangée</strong> utilise les bits de rangée pour
              choisir une ligne de mot, et toutes les cellules de cette rangée se connectent à leur ligne de bit en même temps. Les
              amplificateurs de lecture lisent tous ces bits et les gardent. Cet alignement d’amplificateurs de lecture s’appelle le{" "}
              <strong>tampon de rangée</strong>. Ensuite, les bits de colonne choisissent des bits dans le tampon de rangée.
            </>
          }
        />
      </p>
      <FindCell />
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Picture a library. This time the library is one DRAM chip. The bank is a room, the row is a shelf, and the column is one book on the shelf. The
                library has a rule. You must carry the whole shelf to your desk before you can take a book. Once the shelf
                is on your desk, grabbing another book from it is quick. A book from a different shelf means carrying
                this shelf back and fetching the other one.
              </>
            }
            ja={
              <>
                図書館を思い浮かべてください。今度は、図書館がDRAMチップ1個です。バンクは部屋、行は本棚の1段、列はその段にある1冊の本です。この図書館には、本を1冊取るには、まずその段をまるごと机まで運ばなければならない、というきまりがあります。段がいったん机の上にあれば、そこから別の本を取るのはすぐです。でも別の段の本がほしいときは、いまの段を棚に戻してから、別の段を運んでこなければなりません。
              </>
            }
            fr={
              <>
                Imaginez une bibliothèque. Cette fois, la bibliothèque est une puce DRAM. Le banc est une salle, la rangée est une
                étagère, et la colonne est un livre sur l’étagère. La bibliothèque a une règle : il faut porter toute l’étagère jusqu’à
                votre bureau avant de pouvoir prendre un livre. Une fois l’étagère sur votre bureau, y prendre un autre livre est
                rapide. Pour un livre d’une autre étagère, il faut rapporter celle-ci, puis aller chercher l’autre.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Row hits and row misses" ja="行ヒットと行ミス" fr="Succès et défauts de rangée" />
      </h2>
      <p>
        <T
          en={
            <>
              A read is quick when its row is already open. While a row stays in the row buffer, the bank can read any column of it
              without opening the row again. The memory controller controls a bank with three commands. <strong>Precharge</strong> closes the
              open row and sets the bit lines back to half voltage, ready for the next row. The row's bits were already
              written back while it was open. <strong>Activate</strong> opens a
              row and copies it into the row buffer. <strong>Read</strong> picks a column out of the row buffer.
            </>
          }
          ja={
            <>
              行がもう開いていれば、読み出しはすぐ終わります。行が行バッファに入っている間は、バンクはその行のどの列でも、行を開き直さずに読めます。メモリコントローラは、3つのコマンドでバンクを制御します。
              <strong>プリチャージ</strong>
              は、開いている行を閉じ、ビット線を半分の電圧に戻して次の行に備えます。行のビットは、開いている間にもう書き戻されています。
              <strong>アクティベート</strong>は行を開き、行バッファに写します。<strong>リード</strong>
              は行バッファから列を選び出します。
            </>
          }
          fr={
            <>
              Une lecture est rapide quand sa rangée est déjà ouverte. Tant qu’une rangée reste dans le tampon de rangée, le banc
              peut en lire n’importe quelle colonne sans rouvrir la rangée. Le contrôleur mémoire pilote un banc avec trois
              commandes. <strong>Précharge</strong> (precharge) ferme la rangée ouverte et remet les lignes de bit à mi-tension,
              prêtes pour la rangée suivante. Les bits de la rangée ont déjà été réécrits pendant qu’elle était ouverte.{" "}
              <strong>Activation</strong> (activate) ouvre une rangée et la copie dans le tampon de rangée.{" "}
              <strong>Lecture</strong> (read) choisit une colonne dans le tampon de rangée.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              If the row you want is already open, that is a <strong>row hit</strong>, and the bank needs only Read. If every
              row is closed, the row buffer is empty, so the bank needs Activate and then Read. If a different row is open, that is a{" "}
              <strong>row miss</strong>, and the bank needs all three.
            </>
          }
          ja={
            <>
              ほしい行がもう開いていれば<strong>行ヒット</strong>
              で、リードだけで済みます。どの行も閉じていれば行バッファは空なので、アクティベートしてからリードします。別の行が開いていれば
              <strong>行ミス</strong>
              で、3つのコマンドが全部必要です。
            </>
          }
          fr={
            <>
              Si la rangée voulue est déjà ouverte, c’est un <strong>succès de rangée</strong> (row hit), et le banc n’a besoin que
              d’une Lecture. Si toutes les rangées sont fermées, le tampon de rangée est vide : le banc a besoin d’une Activation,
              puis d’une Lecture. Si une autre rangée est ouverte, c’est un <strong>défaut de rangée</strong> (row miss), et le banc
              a besoin des trois commandes.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              On a common DDR4 stick, each command takes about 14 nanoseconds, written 14 ns. So no single command is the
              slow one. A miss is slow because it needs two extra commands, Precharge and Activate, before the Read. It
              takes about three times as long as a hit. A row hit is not the cache hit from the CPU part. It happens
              inside the DRAM chip, after the CPU's caches have already missed.
            </>
          }
          ja={
            <>
              よくあるDDR4のスティックでは、コマンド1つに約14ナノ秒（14 ns）かかります。どれか1つのコマンドだけが遅いわけではありません。ミスが遅いのは、リードの前にプリチャージとアクティベートの2つのコマンドがよけいに要るからです。ミスには、ヒットのおよそ3倍の時間がかかります。なお、行ヒットは、「CPUのしくみ」で見たキャッシュヒットとは別のものです。CPUのキャッシュがミスしたあとで、DRAMのチップの中で起きます。
            </>
          }
          fr={
            <>
              Sur une barrette DDR4 courante, chaque commande prend environ 14 nanosecondes, ce qu’on écrit 14 ns. Aucune commande
              n’est donc lente en soi. Un défaut est lent parce qu’il demande deux commandes de plus, Précharge et Activation, avant
              la Lecture. Il prend environ trois fois plus de temps qu’un succès. Un succès de rangée n’est pas le succès de cache de
              la partie « Au cœur du processeur ». Il se produit dans la puce DRAM, quand les caches du processeur ont déjà subi un
              défaut.
            </>
          }
        />
      </p>
      <RowHits />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Memory controllers leave rows open on purpose. They also reorder waiting requests so that reads to the
                same row go one after another. A program that reads an <Term def={GLOSSARY.array}>array</Term> in order gets mostly row hits. A program that
                reads addresses scattered across RAM gets many misses and runs slower.
              </>
            }
            ja={
              <>
                メモリコントローラは、わざと行を開いたままにしておきます。さらに、待っている要求の順番を並べかえて、同じ行への読み出しが続けて来るようにします。<Term def={GLOSSARY.array}>配列</Term>を先頭から順番に読むプログラムは、ほとんどが行ヒットになります。RAMのあちこちのアドレスを読むプログラムはミスが多くなり、遅くなります。
              </>
            }
            fr={
              <>
                Les contrôleurs mémoire laissent des rangées ouvertes exprès. Ils réordonnent aussi les requêtes en attente pour que
                les lectures d’une même rangée se suivent. Un programme qui lit un <Term def={GLOSSARY.array}>tableau</Term> dans
                l’ordre obtient surtout des succès de rangée. Un programme qui lit des adresses éparpillées dans la RAM subit beaucoup
                de défauts et tourne plus lentement.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Across the bus" ja="バスを渡る" fr="À travers le bus" />
      </h2>
      <p>
        <T
          en={
            <>
              The memory controller is inside the CPU chip. Copper traces in the motherboard connect it to the slots
              that hold the RAM sticks. These traces are the real version of the address bus and data bus of the CPU part's
              toy CPU. The real address bus carries commands as well as the address, and it sends the address as
              bank, row, and column numbers. So in a real system the memory controller does the split, and the chip gets the row with Activate and the column with Read. The data bus has 64 wires. On a DDR4 stick with 8 of these chips, 8 GB in all (not the 16 GB stick from the first lesson), each chip drives 8 of those 64 wires.
            </>
          }
          ja={
            <>
              メモリコントローラは、CPUのチップの中にあります。マザーボードの中の銅の配線パターンが、メモリコントローラと、RAMスティックをさすスロットをつないでいます。この配線が、「CPUのしくみ」に出てきたおもちゃのCPUのアドレスバスとデータバスの本物版です。本物のアドレスバスは、アドレスに加えてコマンドも運びます。アドレスは、バンク・行・列の番号に分けて送ります。つまり本物のコンピュータでは、この分割はメモリコントローラが行い、チップは行の番号をアクティベートで、列の番号をリードで受け取ります。データバスには64本の配線があります。このチップが8個のっている、全部で8 GBのDDR4のスティック（最初のレッスンの16 GBのスティックとは別のものです）では、チップ1個が64本のうち8本を受け持ちます。
            </>
          }
          fr={
            <>
              Le contrôleur mémoire se trouve dans la puce du processeur. Des pistes de cuivre, dans la carte mère, le relient aux
              emplacements qui accueillent les barrettes de RAM. Ces pistes sont la version réelle du bus d’adresses et du bus de
              données du processeur jouet de la partie « Au cœur du processeur ». Le vrai bus d’adresses transporte des commandes en
              plus de l’adresse, et il envoie l’adresse sous forme de numéros de banc, de rangée et de colonne. Dans un vrai
              système, c’est donc le contrôleur mémoire qui découpe l’adresse, et la puce reçoit la rangée avec Activation et la
              colonne avec Lecture. Le bus de données compte 64 fils. Sur une barrette DDR4 de 8 de ces puces, soit 8 GB en tout
              (et non la barrette de 16 GB de la première leçon), chaque puce pilote 8 de ces 64 fils.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              One Read returns a <strong>burst</strong> of 8 transfers. Each transfer moves 64 bits, which is 8
              bytes. That makes 64 bytes, the size of one <Term def={GLOSSARY.cacheLine}>cache line</Term>.
              DDR stands for double data rate. The bus sends data on both the rising and the falling edge of the clock.
              On a DDR4-3200 stick, the clock ticks 1,600 million times a second. With two transfers per tick, that makes
              3,200 million transfers per second. 3,200 million × 8 bytes is 25.6 GB, so the
              stick can deliver up to 25.6 GB every second.
            </>
          }
          ja={
            <>
              リード1回で、8回の転送がひと続きになった
              <strong>バースト</strong>
              が返ってきます。1回の転送で64ビット、つまり8バイトが動くので、合わせて64バイトです。これは<Term def={GLOSSARY.cacheLine}>キャッシュライン</Term>1本分の大きさです。DDRは「ダブルデータレート」の略です。バスは、クロックが上がるときと下がるときの両方でデータを送ります。DDR4-3200のスティックでは、クロックのティックは1秒に16億回です。1ティックごとに2回転送するので、1秒に32億回の転送になります。32億 × 8バイト = 25.6 GBなので、1秒あたり最大25.6 GBを届けられます。
            </>
          }
          fr={
            <>
              Une Lecture renvoie une <strong>rafale</strong> (burst) de 8 transferts. Chaque transfert déplace 64 bits, soit 8
              octets. Cela fait 64 octets, la taille d’une <Term def={GLOSSARY.cacheLine}>ligne de cache</Term>. DDR signifie
              double data rate, double débit de données : le bus envoie des données sur le front montant et sur le front descendant
              de l’horloge. Sur une barrette DDR4-3200, l’horloge fait 1 600 millions de tics par seconde. Avec deux transferts par
              tic, cela fait 3 200 millions de transferts par seconde. 3 200 millions × 8 octets font 25,6 GB, donc la barrette peut
              fournir jusqu’à 25,6 GB par seconde.
            </>
          }
        />
      </p>
      <BusBurst />
      <RealPhotos ids={["motherboard-cpu-and-dimm-slots", "dimm-modules-installed", "dimm-slots-empty"]} />
    </MotionConfig>
  );
}
