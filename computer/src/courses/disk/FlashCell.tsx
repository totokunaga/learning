import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { CellSection } from "./flash-cell/CellSection";
import { LevelWindow } from "./flash-cell/LevelWindow";
import { Layers } from "./flash-cell/Layers";
import "./FlashCell.css";

export default function FlashCellLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              An SSD has no platters and no heads. It stores each bit in a cell on a <strong>NAND flash</strong> chip
              by trapping electrons in the cell or by leaving it empty. The name comes from how the cells are wired.
              Many cells sit in a chain, like the transistors wired in series inside a NAND gate. Flash is not built
              from logic gates. This lesson opens one cell and shows how
              electrons get in, how they get out, and how the chip reads them.
            </>
          }
          ja={
            <>
              SSDには、プラッタもヘッドもありません。ビットは、<strong>NANDフラッシュ</strong>
              というチップのセルに記録されます。セルの中に電子を閉じこめるか、空のままにしておくかで、ビットを表します。この名前は、セルのつなぎ方から来ています。たくさんのセルが1列につながっていて、NANDゲートの中で直列に並ぶトランジスタに似ているからです。フラッシュが論理ゲートでできているわけではありません。このレッスンでは、セルを1つ開いて、電子がどう入り、どう出ていき、チップがそれをどう読むのかを見ていきます。
            </>
          }
          fr={
            <>
              Un SSD n’a ni plateaux ni têtes. Il stocke chaque bit dans une cellule d’une puce de <strong>flash NAND</strong>, en
              piégeant des électrons dans la cellule ou en la laissant vide. Le nom vient de la façon dont les cellules sont
              câblées. De nombreuses cellules forment une chaîne, comme les transistors montés en série dans une porte NAND. La
              flash n’est pas faite de portes logiques. Cette leçon ouvre une cellule et montre comment les électrons y entrent,
              comment ils en sortent et comment la puce les lit.
            </>
          }
        />
      </p>

      <h2>
        <T en="Inside a flash cell" ja="フラッシュのセルの中身" fr="À l’intérieur d’une cellule flash" />
      </h2>
      <p>
        <T
          en={<>A flash cell is a transistor with one extra layer. From top to bottom, it has these parts:</>}
          ja={<>フラッシュのセルは、層が1つ多いトランジスタです。上から順に、次の部分でできています。</>}
          fr={<>Une cellule flash est un transistor doté d’une couche en plus. De haut en bas, elle comprend ces parties :</>}
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>Control gate.</strong> The wire the chip puts voltages on.
              </>
            }
            ja={
              <>
                <strong>制御ゲート。</strong>チップが電圧をかける配線です。
              </>
            }
            fr={
              <>
                <strong>Grille de commande.</strong> Le fil sur lequel la puce applique des tensions.
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Floating gate or charge trap.</strong> The layer that holds electrons. Insulator surrounds it on
                every side, so an electron that gets in has no wire to leave by. Older cells use a floating gate, a piece
                of silicon that conducts. Most chips made today use a charge trap, an insulating layer where electrons
                get stuck in place. In this lesson, both hold electrons the same way. (Another insulator separates it from the control gate.)
              </>
            }
            ja={
              <>
                <strong>浮遊ゲートまたは電荷トラップ。</strong>
                電子をためておく層です。まわりをすべて絶縁体に囲まれているので、中に入った電子には出ていくための配線がありません。古いセルは、電気を通すシリコンでできた浮遊ゲートを使います。いまのチップの多くは、電荷トラップを使います。電荷トラップは絶縁体の層で、入った電子はその場にとらえられます。このレッスンでは、どちらも同じように電子をためるものと考えてかまいません。（制御ゲートとの間も、別の絶縁体でへだてられています。）
              </>
            }
            fr={
              <>
                <strong>Grille flottante ou piège à charges.</strong> La couche qui retient les électrons. Un isolant l’entoure de
                tous côtés, donc un électron qui y entre n’a aucun fil par où repartir. Les cellules anciennes utilisent une grille
                flottante, un morceau de silicium conducteur. La plupart des puces fabriquées aujourd’hui utilisent un piège à
                charges, une couche isolante où les électrons restent bloqués sur place. Dans cette leçon, les deux retiennent les
                électrons de la même façon. (Un autre isolant la sépare de la grille de commande.)
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Tunnel oxide.</strong> A thin insulator, about 10 nanometers thick in a floating gate cell.
                Electrons cross it only when a high voltage pushes them.
              </>
            }
            ja={
              <>
                <strong>トンネル酸化膜。</strong>
                薄い絶縁体で、浮遊ゲートのセルでは厚さが約10ナノメートルです。電子は、高い電圧で押されたときだけここを通りぬけます。
              </>
            }
            fr={
              <>
                <strong>Oxyde tunnel.</strong> Un isolant mince, d’environ 10 nanomètres d’épaisseur dans une cellule à grille
                flottante. Les électrons ne le traversent que poussés par une forte tension.
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Source, drain, and channel.</strong> As in any transistor, current flows between the source and
                the drain when the gate opens a channel.
              </>
            }
            ja={
              <>
                <strong>ソース、ドレイン、チャネル。</strong>
                ふつうのトランジスタと同じで、ゲートがソースとドレインの間にチャネルを作ると、電流が流れます。
              </>
            }
            fr={
              <>
                <strong>Source, drain et canal.</strong> Comme dans tout transistor, le courant circule entre la source et le drain
                quand la grille ouvre un canal.
              </>
            }
          />
        </li>
      </ul>
      <p>
        <T
          en={
            <>
              To <strong>program</strong> a cell means to write to it, not to run a program. To program the cell, the
              chip puts 15 to 20 volts on the control gate. That pulls on the electrons in the channel so hard that some{" "}
              <Term def={GLOSSARY.tunnel}>tunnel</Term> through the oxide. To <strong>erase</strong> it, the chip puts about 20 volts on the silicon
              underneath instead, and the electrons tunnel back out.
            </>
          }
          ja={
            <>
              セルに書き込むことを<strong>プログラムする</strong>
              ともいいます。プログラムを動かすという意味ではありません。セルに書き込むときは、制御ゲートに 15〜20 V
              をかけます。チャネルの電子が強く引っぱられ、その一部が酸化膜を<Term def={GLOSSARY.tunnel}>通りぬけます</Term>。<strong>消去</strong>
              するときは、代わりに下のシリコンに約 20 V をかけます。すると電子は、通りぬけて外へもどっていきます。
            </>
          }
          fr={
            <>
              <strong>Programmer</strong> une cellule veut dire y écrire, pas exécuter un programme. Pour programmer la cellule,
              la puce applique 15 à 20 volts sur la grille de commande. Cela attire si fort les électrons du canal que certains{" "}
              <Term def={GLOSSARY.tunnel}>passent par effet tunnel</Term> à travers l’oxyde. Pour l’<strong>effacer</strong>, la
              puce applique plutôt environ 20 volts sur le silicium en dessous, et les électrons ressortent par effet tunnel.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The lesson "The transistor, a tiny switch" in Inside the CPU showed that a transistor turns on once its gate voltage passes the
              threshold voltage. The negative charge of the trapped electrons cancels part of the gate voltage, so they
              raise the cell's threshold voltage. To read the cell, the chip puts a read voltage on the gate and checks
              whether current flows. The read voltage is between the threshold voltage of an erased cell and that of a
              programmed cell. If current flows, the cell is erased and reads 1. If not, it holds electrons and reads 0.
            </>
          }
          ja={
            <>
              「CPUのしくみ」の「トランジスタという小さなスイッチ」のレッスンで見たように、トランジスタはゲートの電圧がしきい値電圧を超えるとONになります。閉じこめた電子のマイナスの電荷は、ゲートの電圧の一部を打ち消します。そのため、書き込んだセルのしきい値電圧は高くなります。読み出すときは、ゲートに読み出し電圧をかけ、電流が流れるかどうかを調べます。読み出し電圧は、消去したセルと書き込んだセルの、2つのしきい値電圧の間にあります。電流が流れれば消去したセルで1、流れなければ電子が入っているセルで0です。
            </>
          }
          fr={
            <>
              La leçon « Le transistor, un minuscule interrupteur » du cours « Au cœur du processeur » a montré qu’un transistor
              passe sur ON dès que sa tension de grille dépasse la tension de seuil. La charge négative des électrons piégés annule
              une partie de la tension de grille, donc ils relèvent la tension de seuil de la cellule. Pour lire la cellule, la
              puce applique une tension de lecture sur la grille et regarde si le courant passe. Cette tension de lecture se situe
              entre la tension de seuil d’une cellule effacée et celle d’une cellule programmée. Si le courant passe, la cellule
              est effacée et se lit comme un 1. Sinon, elle contient des électrons et se lit comme un 0.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One flash cell, sliced open", ja: "フラッシュのセルを1つ切って中を見る", fr: "Une cellule flash en coupe" }}
        hint={{
          en: "Program the cell, unplug it, then read it. Then erase it and read again. Drag the model to turn it. It is not to scale.",
          ja: "セルに書き込み、電源を切ってから、読み出してみましょう。次に消去して、もう一度読み出してみましょう。モデルをドラッグすると、向きを変えられます。大きさの比率は実際とちがいます。",
          fr: "Programmez la cellule, débranchez-la, puis lisez-la. Ensuite, effacez-la et lisez-la de nouveau. Faites glisser le modèle pour le tourner. Il n’est pas à l’échelle.",
        }}
      >
        <CellSection />
      </Stage>
      <p>
        <T
          en={
            <>
              How long do the electrons stay? In the lesson "Leaks and refresh" in Inside RAM, a DRAM cell leaked its charge so fast
              that every row needed a refresh at least every 64 ms. A flash cell keeps its electrons for a year or more
              with no power and no refresh. The <Term def={GLOSSARY.jedec}>JEDEC</Term> standard for SSDs asks a <Term def={GLOSSARY.clientSsd}>client SSD</Term> that has used up its rated
              writes to keep its data for 1 year with the power off at 30 °C. A fresh Micron chip that stores one bit per
              cell (SLC, as the next section explains) is rated for 10 years.
            </>
          }
          ja={
            <>
              電子はどれくらいの間とどまるのでしょう。「RAMのしくみ」の「漏れとリフレッシュ」のレッスンでは、DRAMのセルの電荷がすぐに漏れるので、すべての行を少なくとも64
              msに1回リフレッシュしていました。フラッシュのセルは、電源もリフレッシュもなしで、1年以上電子を保ちます。SSDの規格を決めている<Term def={GLOSSARY.jedec}>JEDEC</Term>は、<Term def={GLOSSARY.clientSsd}>パソコン用のSSD</Term>に対して、メーカーが保証する書き込み量を使い切ったあとでも、電源を切った状態で
              30 °C のとき1年間データを保つことを求めています。1つのセルに1ビットだけを記録する、新品のMicronのチップ（SLC。次の節で説明します）は、10年もつとされています。
            </>
          }
          fr={
            <>
              Combien de temps les électrons restent-ils ? Dans la leçon « Fuites et rafraîchissement » du cours « Au cœur de la
              RAM », une cellule de DRAM perdait sa charge si vite que chaque rangée devait être rafraîchie au moins toutes les 64 ms. Une cellule flash garde ses électrons un an ou plus, sans courant et sans rafraîchissement. La norme{" "}
              <Term def={GLOSSARY.jedec}>JEDEC</Term> pour les SSD demande qu’un{" "}
              <Term def={GLOSSARY.clientSsd}>SSD de classe client</Term> ayant épuisé ses écritures garanties conserve ses données
              pendant 1 an hors tension à 30 °C. Une puce Micron neuve qui stocke un bit par cellule (SLC, comme l’explique la
              section suivante) est garantie 10 ans.
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                An erased cell reads as 1, so a freshly erased <Term def={GLOSSARY.flashPage}>page</Term> reads as all 1s, the byte <code>0xFF</code> over and
                over. Programming can only turn 1s into 0s. The only way to turn a 0 back into a 1 is an erase.
              </>
            }
            ja={
              <>
                消去したセルは1と読まれるので、消去したばかりの<Term def={GLOSSARY.flashPage}>ページ</Term>は全部が1、つまりバイト <code>0xFF</code>
                のくり返しになります。書き込みでできるのは、1を0にすることだけです。0を1にもどすには、消去するしかありません。
              </>
            }
            fr={
              <>
                Une cellule effacée se lit comme un 1, donc une <Term def={GLOSSARY.flashPage}>page</Term> tout juste effacée se lit
                comme une suite de 1, l’octet <code>0xFF</code> encore et encore. Programmer ne peut changer que des 1 en 0. Le seul
                moyen de remettre un 0 à 1 est un effacement.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["ssd-board-nand"]} />

      <h2>
        <T en="More than one bit per cell" ja="1つのセルに2ビット以上" fr="Plus d’un bit par cellule" />
      </h2>
      <p>
        <T
          en={
            <>
              The charge doesn't have to be all or nothing. If the chip programs a cell in short pulses and checks the
              cell after each one, it can stop at one of several levels. Four levels store 2 bits, 8 levels store 3
              bits, and 16 levels store 4 bits. A cell with one bit is SLC, for single-level cell. Cells with 2, 3, and
              4 bits are MLC, TLC, and QLC, for multi-, triple-, and quad-level cell. MLC got its general name before
              TLC existed, so it now means 2 bits. To read a cell with more levels, the chip tries more read voltages.
            </>
          }
          ja={
            <>
              電荷は「全部か、ゼロか」でなくてもかまいません。チップが短いパルスで少しずつ書き込み、1回ごとにセルを確かめれば、いくつかあるレベルのどれかで止めることができます。レベルが4個なら2ビット、8個なら3ビット、16個なら4ビットを記録できます。1ビットのセルをSLC（シングルレベルセル）とよびます。2、3、4ビットのセルは、MLC、TLC、QLC（マルチ、トリプル、クアッドレベルセル）です。MLCは、TLCが生まれる前につけられた名前なので、いまでは2ビットのセルを指します。レベルが多いセルを読むとき、チップはより多くの読み出し電圧を試します。
            </>
          }
          fr={
            <>
              La charge n’a pas à être tout ou rien. Si la puce programme une cellule par courtes impulsions et la vérifie après
              chacune, elle peut s’arrêter à l’un de plusieurs niveaux. Quatre niveaux stockent 2 bits, 8 niveaux en stockent 3, et
              16 niveaux en stockent 4. Une cellule qui stocke un bit est dite SLC, pour single-level cell. Les cellules à 2, 3 et
              4 bits sont dites MLC, TLC et QLC, pour multi-, triple- et quad-level cell. Le nom générique MLC est apparu avant la
              TLC, et il désigne aujourd’hui 2 bits. Pour lire une cellule à plus de niveaux, la puce essaie davantage de tensions
              de lecture.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Cells programmed to the same level don't land on exactly the same voltage, so each level is a small range.
              The chip can use only a fixed range of threshold voltages, set by its design and called the window. Every level has to fit in
              this window, so as the levels multiply, the gaps between them shrink. A cell that loses a few electrons can drift into a
              neighboring level and read wrong. To hit such narrow levels, the chip uses
              smaller pulses and more of them, so programming is slower. The cells also wear out after fewer program and
              erase cycles, because a little damage to the oxide is enough to blur such narrow levels.
            </>
          }
          ja={
            <>
              同じレベルに書き込んだセルでも、しきい値電圧はぴったり同じにはならず、少し幅をもって散らばります。チップが使えるしきい値電圧の範囲はチップの設計で決まっていて、この範囲をウィンドウとよびます。どのレベルもこのウィンドウの中に入れなければならないので、レベルが増えるほど、レベルどうしのすきまはせまくなります。電子が少しぬけただけで、セルがとなりのレベルにずれて、読み間違いが起きることがあります。せまいレベルに合わせるために、チップはより小さなパルスをより多くかけるので、書き込みに時間がかかります。また、酸化膜が少し傷むだけでせまいレベルの区別がつかなくなるので、書き込みと消去を少ない回数くり返しただけで使えなくなります。
            </>
          }
          fr={
            <>
              Des cellules programmées au même niveau n’arrivent pas exactement à la même tension, donc chaque niveau est une
              petite plage. La puce ne peut utiliser qu’une plage limitée de tensions de seuil, déterminée par sa conception, qu’on
              appelle la fenêtre. Chaque niveau doit tenir dans cette fenêtre, donc plus les niveaux se multiplient, plus les
              écarts entre eux se réduisent. Une cellule qui perd quelques électrons peut glisser vers un niveau voisin et être
              mal lue. Pour atteindre des niveaux aussi étroits, la puce utilise des impulsions plus petites et plus nombreuses,
              donc la programmation est plus lente. Les cellules s’usent aussi après moins de cycles d’écriture-effacement, car
              une petite dégradation de l’oxyde suffit à brouiller des niveaux aussi étroits.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Squeezing more levels into one cell", ja: "1つのセルに、もっと多くのレベルをつめこむ", fr: "Plus de niveaux dans une seule cellule" }}
        hint={{
          en: "Go from SLC to QLC. Each hump shows where the threshold voltages of many cells at one level fall. The box is the window. It stays the same width while the levels multiply.",
          ja: "SLCからQLCまで切りかえてみましょう。山の1つ1つは、同じレベルにある多くのセルのしきい値電圧が、どのあたりに集まるかを表します。枠がウィンドウです。幅は同じままで、レベルの数だけが増えていきます。",
          fr: "Passez de la SLC à la QLC. Chaque bosse montre où tombent les tensions de seuil de nombreuses cellules d’un même niveau. Le cadre représente la fenêtre. Sa largeur ne change pas pendant que les niveaux se multiplient.",
        }}
      >
        <LevelWindow />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Neighboring levels differ in only one bit. This order of labels is called a <strong>Gray code</strong>.
                If a cell drifts into a neighboring level, only one bit comes out wrong. Each page also stores
                error-correcting codes, which can fix a few wrong bits.
              </>
            }
            ja={
              <>
                となり合うレベルは、1ビットしかちがいません。このようなラベルの並べ方を<strong>グレイコード</strong>
                といいます。セルがとなりのレベルにずれても、まちがうのは1ビットだけです。そして、ページごとに記録してある誤り訂正符号で、少しのまちがいなら直せます。
              </>
            }
            fr={
              <>
                Deux niveaux voisins ne diffèrent que d’un bit. Cet ordre d’étiquettes s’appelle un <strong>code de Gray</strong>.
                Si une cellule glisse vers un niveau voisin, un seul bit est faux. Chaque page stocke aussi des codes correcteurs
                d’erreurs, qui peuvent corriger quelques bits faux.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Stacking cells in 3D" ja="セルを3Dに積み重ねる" fr="Empiler les cellules en 3D" />
      </h2>
      <p>
        <T
          en={
            <>
              For years, flash chips held more by making cells smaller. But a smaller cell holds fewer electrons, so
              losing a few of them can change its level. Makers started stacking cells instead. In <strong>3D NAND</strong>, layers of cells sit on top of each
              other. A hole etched down through every layer forms a column of cells that share one channel.
            </>
          }
          ja={
            <>
              何年もの間、フラッシュのチップはセルを小さくすることで容量を増やしてきました。けれども、小さなセルには電子が少ししか入らないので、数個ぬけただけでレベルが変わってしまうことがあります。そこでメーカーは、セルを積み重ねるようになりました。
              <strong>3D NAND</strong>
              では、セルの層が上に上にと重なっています。すべての層をつらぬいて下まであけた穴が、1本のチャネルを共有するセルの列になります。
            </>
          }
          fr={
            <>
              Pendant des années, les puces flash ont gagné en capacité en rapetissant les cellules. Mais une cellule plus petite
              contient moins d’électrons, donc en perdre quelques-uns peut changer son niveau. Les fabricants se sont alors mis à
              empiler les cellules. Dans la <strong>NAND 3D</strong>, des couches de cellules sont posées les unes sur les autres.
              Un trou gravé à travers toutes les couches forme une colonne de cellules qui partagent un même canal.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Layers of cells on one chip", ja: "1つのチップに重なるセルの層", fr: "Des couches de cellules sur une seule puce" }}
        hint={{
          en: "Step through the layer counts. Each layer adds one cell to every column. Drag the stack to turn it. It is drawn the same height for every count, so it is not to scale.",
          ja: "層の数を順に切りかえてみましょう。1層増えるごとに、どの列にもセルが1つ増えます。積み重ねをドラッグすると、向きを変えられます。どの層の数でも同じ高さで描いているので、実際の縮尺ではありません。",
          fr: "Parcourez les nombres de couches. Chaque couche ajoute une cellule à chaque colonne. Faites glisser la pile pour la tourner. Elle est dessinée à la même hauteur quel que soit le nombre de couches, donc elle n’est pas à l’échelle.",
        }}
      >
        <Layers />
      </Stage>
    </MotionConfig>
  );
}
