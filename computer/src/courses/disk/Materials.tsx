import { lazy, Suspense, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { Compare } from "./materials/Compare";
import "./Materials.css";

const HddView = lazy(() => import("./materials/HddView").then((m) => ({ default: m.HddView })));
const SsdView = lazy(() => import("./materials/SsdView").then((m) => ({ default: m.SsdView })));

function Loading3D({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p className="m3d-loading">
          <T en="Loading the 3D model…" ja="3Dモデルを読みこんでいます…" fr="Chargement du modèle 3D…" />
        </p>
      }
    >
      {children}
    </Suspense>
  );
}

export default function MaterialsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A disk drive keeps your files while the computer is off. Most computers today use one of two kinds. A{" "}
              <strong>hard disk drive</strong> (HDD) stores bits as tiny magnets on spinning disks. A{" "}
              <strong>solid-state drive</strong> (SSD) stores them as electrons trapped in silicon chips. In this lesson
              you open both and see what each part is made of.
            </>
          }
          ja={
            <>
              ディスクドライブは、コンピュータの電源が切れている間もファイルを持ち続けます。いまのコンピュータの多くは、次の2種類のどちらかを使っています。
              <strong>ハードディスクドライブ</strong>
              （HDD）は、回る円盤の上の小さな磁石としてビットを記録します。
              <strong>SSD（ソリッドステートドライブ）</strong>
              は、シリコンのチップに閉じこめた電子として記録します。このレッスンでは両方を開けて、それぞれの部品が何でできているかを見ていきます。
            </>
          }
          fr={
            <>
              Un disque garde vos fichiers quand l’ordinateur est éteint. La plupart des ordinateurs actuels utilisent l’un de deux
              types. Un <strong>disque dur</strong> (HDD) stocke les bits sous forme de minuscules aimants sur des disques en
              rotation. Un <strong>SSD</strong> (disque à semi-conducteurs) les stocke sous forme d’électrons piégés dans des
              puces de silicium. Dans cette leçon, vous ouvrez les deux et vous voyez de quoi chaque pièce est faite.
            </>
          }
        />
      </p>

      <h2>
        <T en="Inside a hard disk drive" ja="ハードディスクドライブの中" fr="Au cœur d’un disque dur" />
      </h2>
      <p>
        <T
          en={
            <>
              Take the lid off an HDD and the first thing you see is the <strong>platter</strong>, a disk polished like a
              mirror. Many drives stack several platters on one <Term def={GLOSSARY.spindle}>spindle</Term>. An arm reaches over the platter, and at its tip a
              slider about 1 mm long carries the <strong>heads</strong> that write and read the bits. A metal case keeps
              out dust, and a circuit board is screwed to the bottom.
            </>
          }
          ja={
            <>
              HDDのふたを外すと、まず目に入るのが<strong>プラッタ</strong>
              です。鏡のようにみがかれた円盤で、1本の<Term def={GLOSSARY.spindle}>スピンドル</Term>に何枚も重ねたドライブも多くあります。プラッタの上にはアームがのびていて、その先にある長さ1
              mmほどのスライダが、ビットを書き込んだり読み出したりする<strong>ヘッド</strong>
              を運んでいます。金属のケースがほこりを防ぎ、底には基板がねじで留めてあります。
            </>
          }
          fr={
            <>
              Retirez le couvercle d’un HDD : la première chose que vous voyez est le <strong>plateau</strong>, un disque poli
              comme un miroir. Beaucoup de disques empilent plusieurs plateaux sur un même{" "}
              <Term def={GLOSSARY.spindle}>axe</Term>. Un bras s’étend au-dessus du plateau, et à son extrémité, un patin d’environ
              1 mm de long porte les <strong>têtes</strong> qui écrivent et lisent les bits. Un boîtier en métal empêche la
              poussière d’entrer, et un circuit imprimé est vissé en dessous.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The aluminum or glass of the platter only gives it a flat, stiff base. The bits are in a cobalt alloy film
              10 to 20 nm thick on each side, under a carbon layer that protects it. A sheet of paper is about 0.1 mm
              thick, which is 5,000 to 10,000 times as thick as the film.
            </>
          }
          ja={
            <>
              プラッタのアルミニウムやガラスは、平らで曲がらない土台になるだけです。ビットがあるのは、両面にある厚さ10〜20
              nmのコバルト合金の膜の中で、その上を炭素の保護膜がおおっています。紙1枚の厚さは約 0.1 mm で、この膜の5,000〜10,000倍です。
            </>
          }
          fr={
            <>
              L’aluminium ou le verre du plateau ne lui donne qu’une base plate et rigide. Les bits sont dans un film d’alliage de
              cobalt de 10 à 20 nm d’épaisseur sur chaque face, sous une couche de carbone qui le protège. Une feuille de papier
              fait environ 0,1 mm d’épaisseur, soit 5 000 à 10 000 fois l’épaisseur du film.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "An HDD with its lid off", ja: "ふたを外したHDD", fr: "Un HDD sans son couvercle" }}
        hint={{
          en: "Drag to turn the drive and pinch to zoom. Point at a part, or pick it from the buttons above the model, to see what it is made of and what it does. Click it to fade the other parts, and click it again to bring them back. The slider is drawn larger than life so you can point at it.",
          ja: "ドラッグで回し、ピンチで拡大できます。部品にポインタを重ねるか、モデルの上のボタンで選ぶと、何でできていて何をするのかが出ます。クリックするとほかの部品がうすくなり、もう一度クリックすると元にもどります。スライダは指しやすいように実物より大きくかいています。",
          fr: "Faites glisser pour tourner le disque et pincez pour zoomer. Pointez une pièce, ou choisissez-la avec les boutons au-dessus du modèle, pour voir de quoi elle est faite et à quoi elle sert. Cliquez dessus pour estomper les autres pièces, et cliquez de nouveau pour les faire revenir. Le patin est dessiné plus grand que nature pour que vous puissiez le pointer.",
        }}
      >
        <Loading3D>
          <HddView />
        </Loading3D>
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The head does not touch the platter while the drive runs. The spinning platter drags a
                thin layer of air along with it, and the slider rides on that air. The lesson "Spin and seek" shows how thin
                the gap is.
              </>
            }
            ja={
              <>
                ドライブが動いている間、ヘッドはプラッタにふれません。回るプラッタは表面の空気を引きずって動かし、スライダはその空気の上に乗っているのです。そのすき間がどれほどせまいかは、「回転とシーク」のレッスンで見ます。
              </>
            }
            fr={
              <>
                La tête ne touche pas le plateau pendant que le disque tourne. Le plateau en rotation entraîne avec lui une fine
                couche d’air, et le patin glisse sur cet air. La leçon « Rotation et recherche » montre à quel point cet espace est
                mince.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["hdd-opened"]} />

      <h2>
        <T en="Inside a solid-state drive" ja="SSDの中" fr="Au cœur d’un SSD" />
      </h2>
      <p>
        <T
          en={
            <>
              Open an SSD and you find no moving parts, only a circuit board covered in chips. A common shape today is{" "}
              <strong>M.2</strong>, a bare board 22 mm wide that plugs straight into the motherboard. Most of the board
              is <strong>NAND flash</strong> packages, the chips that hold the bits. The lesson "Trapping electrons" opens one. A <strong>controller</strong> chip runs the
              whole drive. It is the drive's own processor, not the memory controller from Inside RAM. Many SSDs also
              have a DRAM chip that holds a mapping table of where each piece of data is.
            </>
          }
          ja={
            <>
              SSDを開けても、動く部品はひとつもありません。あるのは、チップがのった基板だけです。いまよく使われる形が
              <strong>M.2</strong>
              で、幅22 mmのむき出しの基板を、マザーボードに直接差しこみます。基板の大部分をしめるのが、ビットを持つ
              <strong>NANDフラッシュ</strong>のパッケージです。その中は「電子を閉じこめる」のレッスンで見ます。<strong>コントローラ</strong>
              のチップがドライブ全体を動かします。これはドライブ専用のプロセッサで、「RAMのしくみ」で出てきたメモリコントローラとは別のものです。多くのSSDには、どのデータがどこにあるかをまとめた対応表を置く、DRAMのチップもついています。
            </>
          }
          fr={
            <>
              Ouvrez un SSD : vous n’y trouvez aucune pièce mobile, seulement un circuit imprimé couvert de puces. Une forme
              courante aujourd’hui est le <strong>M.2</strong>, une carte nue de 22 mm de large qui s’enfiche directement dans la
              carte mère. L’essentiel de la carte est occupé par des boîtiers de <strong>flash NAND</strong>, les puces qui
              contiennent les bits. La leçon « Piéger des électrons » en ouvre une. Une puce de <strong>contrôleur</strong> fait
              fonctionner tout le disque. C’est le processeur propre au disque, et non le contrôleur mémoire du cours « Au cœur de
              la RAM ». Beaucoup de SSD ont aussi une puce de DRAM qui contient une table de correspondance indiquant où se trouve
              chaque donnée.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "An M.2 SSD board", ja: "M.2 SSDの基板", fr: "Une carte SSD M.2" }}
        hint={{
          en: "Turn the board over to see the contacts on both faces. Point at a chip, the board, or the gold contacts to see what each is made of and what it does. Click one to fade the rest.",
          ja: "基板を裏返すと、両面の端子が見えます。チップや基板、金色の端子にポインタを重ねて、何でできていて何をするのかを見てみましょう。クリックすると、ほかの部品がうすくなります。",
          fr: "Retournez la carte pour voir les contacts sur ses deux faces. Pointez une puce, la carte ou les contacts dorés pour voir de quoi chacun est fait et à quoi il sert. Cliquez sur l’un d’eux pour estomper le reste.",
        }}
      >
        <Loading3D>
          <SsdView />
        </Loading3D>
      </Stage>
      <RealPhotos ids={["ssd-m2-bare", "ssd-mx500-revisions"]} />

      <h2>
        <T en="Two ways to keep a bit" ja="ビットを持つ2つの方法" fr="Deux façons de garder un bit" />
      </h2>
      <p>
        <T
          en={
            <>
              Both drives keep data with the power off, but for different physical reasons. An HDD stores bits as
              magnetism in the film on its platters. Its head can sense only the bits right under it, so the drive
              needs moving parts to bring the head to the right spot. An SSD stores bits as electric charge in cells.
              It reaches every cell through wires, without moving anything. The moving parts make an HDD
              slower than an SSD and easier to damage with a bump.
            </>
          }
          ja={
            <>
              どちらのドライブも電源なしでデータを持ち続けますが、その物理的なしくみはちがいます。HDDは、プラッタの膜の磁気としてビットを記録します。ヘッドが感じとれるのは、真下にあるビットだけです。そのため、目的の場所までヘッドを運ぶ、動く部品が必要です。SSDは、セルの中の電荷としてビットを記録します。どのセルにも配線を通じて届くので、何も動かす必要がありません。動く部品があるので、HDDはSSDより遅く、衝撃でこわれやすいのです。
            </>
          }
          fr={
            <>
              Les deux disques gardent les données sans courant, mais pour des raisons physiques différentes. Un HDD stocke les
              bits sous forme d’aimantation dans le film de ses plateaux. Sa tête ne peut détecter que les bits juste en dessous
              d’elle : le disque a donc besoin de pièces mobiles pour amener la tête au bon endroit. Un SSD stocke les bits sous
              forme de charge électrique dans des cellules. Il atteint chaque cellule par des fils, sans rien déplacer. Les pièces
              mobiles rendent un HDD plus lent qu’un SSD, et plus fragile face aux chocs.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "HDD and SSD side by side", ja: "HDDとSSDをくらべる", fr: "HDD et SSD côte à côte" }}
        hint={{ en: "Pick a property to see how the two drives differ.", ja: "性質を選んで、2つのドライブのちがいを見てみましょう。", fr: "Choisissez une propriété pour voir en quoi les deux disques diffèrent." }}
      >
        <Compare />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                SSDs are replacing HDDs wherever speed, toughness, and low power matter more than price. Where the price
                per terabyte matters most, such as storing huge amounts of backups, HDDs are still in use.
              </>
            }
            ja={
              <>
                速さや丈夫さ、消費電力の少なさが値段より大事な場面では、SSDがHDDに取って代わりつつあります。大量のバックアップを保存するときのように、1
                TBあたりの値段がいちばん大事な場面では、いまもHDDが使われています。
              </>
            }
            fr={
              <>
                Les SSD remplacent les HDD partout où la vitesse, la solidité et la faible consommation comptent plus que le prix.
                Là où le prix par téraoctet compte le plus, par exemple pour stocker d’énormes quantités de sauvegardes, on utilise
                encore des HDD.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
