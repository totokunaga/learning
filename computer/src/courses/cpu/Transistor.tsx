import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { CrossSection } from "./transistor/CrossSection";
import { Abstraction } from "./transistor/Abstraction";
import { GateDriver } from "./transistor/GateDriver";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import "./Transistor.css";

export default function TransistorLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A transistor is a switch with no moving parts. Instead of a finger pushing a lever, a small voltage turns
              it on or off. A laptop CPU holds tens of billions of these switches wired together, and the busiest ones
              flip billions of times every second. The rest of this course is about that wiring.
            </>
          }
          ja={
            <>
              トランジスタは、動く部品のないスイッチです。指でレバーを押す代わりに、小さな電圧でONとOFFを切り替えます。ノートパソコンのCPUは、このスイッチを数百億個もつなぎ合わせたものです。そのうちいちばん忙しいスイッチは、1秒間に何十億回も切り替わります。このコースの残りはすべて、そのつなぎ方の話です。
            </>
          }
          fr={
            <>
              Un transistor est un interrupteur sans pièce mobile. Pas de doigt qui pousse un levier : c’est
              une petite tension qui l’allume ou l’éteint. Le processeur d’un ordinateur portable contient des
              dizaines de milliards de ces interrupteurs reliés entre eux, et les plus actifs basculent des
              milliards de fois par seconde. Le reste de ce cours parle de ces connexions.
            </>
          }
        />
      </p>

      <h2>
        <T en="Inside a transistor" ja="トランジスタの中身" fr="Dans un transistor" />
      </h2>
      <p>
        <T
          en={
            <>
              The kind used in CPUs is called a MOSFET, short for metal-oxide-semiconductor{" "}
              <Term def={GLOSSARY.fieldEffect}>field-effect</Term> transistor. The first three words name its layers
              from top to bottom. Here are its parts:
            </>
          }
          ja={
            <>
              CPUで使われているのは、MOSFETという種類です。MOSは金属（Metal）・酸化膜（Oxide）・半導体（Semiconductor）の頭文字で、上から下へ順に層の名前を並べたものです。FETは<Term def={GLOSSARY.fieldEffect}>電界効果</Term>トランジスタ（Field-Effect
              Transistor）の略です。部品は次のとおりです。
            </>
          }
          fr={
            <>
              Le type utilisé dans les processeurs s’appelle un MOSFET, de
              l’anglais <em>metal-oxide-semiconductor <Term def={GLOSSARY.fieldEffect}>field-effect</Term> transistor</em>,
              transistor à effet de champ métal-oxyde-semi-conducteur. Les trois premiers mots nomment ses
              couches, de haut en bas. Voici ses parties :
            </>
          }
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>Source and drain.</strong> Two islands of n-type silicon, packed with free electrons. Electrons
                enter at the source and leave at the drain.
              </>
            }
            ja={
              <>
                <strong>ソースとドレイン。</strong>
                n型シリコンでできた2つの島で、自由電子がたくさんあります。電子はソースから入り、ドレインから出ていきます。
              </>
            }
            fr={
              <>
                <strong>Source et drain.</strong> Deux îlots de silicium de type n, remplis d’électrons
                libres. Les électrons entrent par la source et sortent par le drain.
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Substrate.</strong> The p-type silicon base the transistor is built on. It has holes but almost
                no free electrons, so it blocks the path between the islands.
              </>
            }
            ja={
              <>
                <strong>シリコン基板。</strong>
                トランジスタを作る土台となるp型シリコンです。正孔はありますが自由電子はほとんどないので、2つの島の間の道をふさいでいます。
              </>
            }
            fr={
              <>
                <strong>Substrat.</strong> La base en silicium de type p sur laquelle le transistor est
                construit. Elle a des trous mais presque pas d’électrons libres : elle bloque donc le passage
                entre les îlots.
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Gate.</strong> A conductor on top, wired to a control voltage. That voltage turns the
                transistor on or off.
              </>
            }
            ja={
              <>
                <strong>ゲート。</strong>
                いちばん上にある導体で、制御用の電圧につながっています。この電圧で、トランジスタをONにしたりOFFにしたりします。
              </>
            }
            fr={
              <>
                <strong>Grille.</strong> Un conducteur posé au-dessus, relié à une tension de commande. Cette
                tension allume ou éteint le transistor.
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Oxide.</strong> A layer of glass-like insulator, only a few atoms thick, that keeps the gate
                from touching the silicon.
              </>
            }
            ja={
              <>
                <strong>酸化膜。</strong>
                原子数個分の厚さしかない、ガラスのような絶縁体の層です。ゲートがシリコンに触れないようにしています。
              </>
            }
            fr={
              <>
                <strong>Oxyde.</strong> Une couche d’isolant semblable au verre, épaisse de quelques atomes
                seulement, qui empêche la grille de toucher le silicium.
              </>
            }
          />
        </li>
      </ul>
      <p>
        <T
          en={
            <>
              Put a positive voltage on the gate and it pulls electrons toward it. They can't cross the oxide, so they
              pile up in a thin layer just underneath. That layer is the <strong>channel</strong>, a path of electrons
              that connects the source to the drain. The channel forms only once the gate passes a minimum voltage,
              called the <strong>threshold voltage</strong>. Take the voltage away and the channel disappears.
            </>
          }
          ja={
            <>
              ゲートにプラスの電圧をかけると、電子がゲートのほうへ引き寄せられます。電子は酸化膜を通り抜けられないので、そのすぐ下に薄い層になってたまります。この層が
              <strong>チャネル</strong>
              で、ソースとドレインをつなぐ電子の通り道です。チャネルができるのは、ゲートの電圧が
              <strong>しきい値電圧</strong>
              という最低限の値を超えたときだけです。電圧をなくすと、チャネルは消えます。
            </>
          }
          fr={
            <>
              Appliquez une tension positive sur la grille : elle attire les électrons. Ils ne peuvent pas
              traverser l’oxyde, alors ils s’accumulent en une fine couche juste en dessous. Cette couche est
              le <strong>canal</strong>, un chemin d’électrons qui relie la source au drain. Le canal ne se
              forme qu’une fois que la grille dépasse une tension minimale, appelée <strong>tension de
              seuil</strong>. Retirez la tension, et le canal disparaît.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              This transistor's channel is made of electrons, which carry a negative charge, so this kind is called an{" "}
              <strong>nMOS</strong> transistor, with n for negative. Its mirror image is the <strong>pMOS</strong>{" "}
              transistor. A pMOS swaps the two kinds of silicon. Its source and drain are p-type islands in n-type
              silicon, and its channel is made of holes. It also switches the opposite way. A pMOS turns on when its
              gate is at 0 volts and turns off at the chip's supply voltage, about 1 volt. Lesson 4 shows why a chip needs both.
            </>
          }
          ja={
            <>
              このトランジスタのチャネルは、マイナスの電荷をもつ電子でできています。そのため、この種類を
              <strong>nMOS</strong>
              トランジスタと呼びます。nはnegative（マイナス）のnです。これと性質が逆のトランジスタが
              <strong>pMOS</strong>
              です。pMOSでは2種類のシリコンが入れかわっています。ソースとドレインはn型シリコンの中にあるp型の島で、チャネルは正孔でできています。スイッチの入り方も逆です。pMOSはゲートが0ボルトのときにONになり、チップの電源電圧（約1ボルト）のときにOFFになります。チップに両方が必要なわけは、レッスン4で見ていきます。
            </>
          }
          fr={
            <>
              Le canal de ce transistor est fait d’électrons, qui portent une charge négative. Ce type
              s’appelle donc un transistor <strong>nMOS</strong>, n pour négatif. Son image inversée est le
              transistor <strong>pMOS</strong>. Un pMOS échange les deux sortes de silicium. Sa source et son
              drain sont des îlots de type p dans du silicium de type n, et son canal est fait de trous. Il
              bascule aussi dans l’autre sens. Un pMOS s’allume quand sa grille est à 0 volt et s’éteint à la
              tension d’alimentation de la puce, environ 1 volt. La leçon 4 montre pourquoi une puce a besoin
              des deux.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A MOSFET, sliced open", ja: "MOSFETを切って中を見る", fr: "Un MOSFET vu en coupe" }}
        hint={{
          en: "Drag the gate voltage slider slowly to the right and watch the electrons gather. Notice that the bulb lights only once the voltage passes the threshold voltage, 0.35 V here. Or press the button, or tap the gate, to flip the switch. Drag the model to turn it.",
          ja: "ゲート電圧のスライダーをゆっくり右へ動かして、電子が集まるようすを見ましょう。電圧がしきい値電圧（ここでは0.35 V）を超えたときにだけ電球が光ることに注目しましょう。ボタンを押すか、ゲートをタップして、スイッチを切り替えることもできます。モデルをドラッグすると、向きを変えられます。",
          fr: "Faites glisser lentement le curseur de tension de grille vers la droite et regardez les électrons se rassembler. L’ampoule ne s’allume qu’une fois la tension de seuil dépassée, ici 0,35 V. Vous pouvez aussi appuyer sur le bouton, ou toucher la grille, pour basculer l’interrupteur. Faites glisser le modèle pour le tourner.",
        }}
      >
        <CrossSection />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of a faucet. The gate is the handle, the electrons are the water, the source is the pipe from the
                water main, and the drain is the spout. A small turn of the handle controls a big flow. In a CPU, the
                handle is almost always turned all the way on or all the way off.
              </>
            }
            ja={
              <>
                水道の蛇口を思い浮かべてください。ゲートはハンドル、電子は水、ソースは水道管、ドレインは水の出口です。ハンドルを少し回すだけで、大きな水の流れを操れます。CPUの中では、ハンドルはほぼいつも全開か全閉のどちらかです。
              </>
            }
            fr={
              <>
                Pensez à un robinet. La grille est la poignée, les électrons sont l’eau, la source est le
                tuyau qui vient du réseau d’eau, et le drain est le bec. Un petit geste sur la poignée
                commande un grand débit. Dans un processeur, la poignée est presque toujours ouverte à fond ou
                fermée à fond.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["first-transistor", "discrete-transistors", "transistor-die"]} />

      <h2>
        <T en="How the gate gets its voltage" ja="ゲートに電圧が届くしくみ" fr="Comment la grille reçoit sa tension" />
      </h2>
      <p>
        <T
          en={
            <>
              The gate has to conduct electricity. For decades it was made of polysilicon, silicon doped so heavily
              that it conducts almost like a metal. In 2007 Intel switched to a real metal gate,
              and other fast chips followed. A tiny tungsten plug joins the top of the gate to copper wires that run in layers above the
              transistors.
            </>
          }
          ja={
            <>
              ゲートは電気を通さなければなりません。何十年もの間、ゲートはポリシリコンでできていました。大量にドーピングして、金属に近いほど電気を通すようにしたシリコンです。2007年にIntelが本物の金属のゲートに切り替え、ほかの速いチップもあとに続きました。ゲートの上には小さなタングステンの柱があり、トランジスタの上に何層にも重なった銅の配線とつながっています。
            </>
          }
          fr={
            <>
              La grille doit conduire l’électricité. Pendant des décennies, elle était en polysilicium, un
              silicium si fortement dopé qu’il conduit presque comme un métal. En 2007, Intel est passé à une
              vraie grille en métal, et d’autres puces rapides ont suivi. Un minuscule plot de tungstène relie
              le haut de la grille aux fils de cuivre, disposés en couches au-dessus des transistors.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Follow that wire and it ends at other transistors. They connect it either to the chip's power line, at about
              1 volt, or to ground, the chip's 0-volt line. The power line itself never switches. It holds 1 volt the whole time the
              chip is on, and only the connection changes. Those other transistors are controlled by their own gates,
              which are wired to still more transistors. That is how one transistor controls the next. Lesson 4 shows the
              pair of transistors that picks the line.
            </>
          }
          ja={
            <>
              その配線をたどると、ほかのトランジスタに行き着きます。それらのトランジスタが、この配線をチップの電源線（約1ボルト）か、グラウンド（チップの0ボルトの線）のどちらかにつなぎます。電源線そのものが切り替わることはありません。チップが動いている間ずっと1ボルトのままで、変わるのはつなぎ先だけです。それらのトランジスタも自分のゲートで操られていて、そのゲートはさらに別のトランジスタにつながっています。こうして、あるトランジスタが次のトランジスタを操ります。どちらの線につなぐかを選ぶトランジスタの組は、レッスン4で紹介します。
            </>
          }
          fr={
            <>
              Suivez ce fil : il aboutit à d’autres transistors. Ceux-ci le relient soit à la ligne
              d’alimentation de la puce, à environ 1 volt, soit à la masse, la ligne à 0 volt de la puce. La
              ligne d’alimentation elle-même ne bascule jamais. Elle reste à 1 volt tant que la puce est
              allumée : seule la connexion change. Ces autres transistors sont commandés par leurs propres
              grilles, reliées à encore d’autres transistors. C’est ainsi qu’un transistor commande le
              suivant. La leçon 4 montre la paire de transistors qui choisit la ligne.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The oxide stops current from passing through the gate into the silicon. The gate and the silicon under it
              act as a <strong>capacitor</strong>, two conductors with an insulator between them. Connect the wire to the
              power line and electrons flow off the gate, leaving it positively charged, until it reaches 1 volt. Then the current stops, and the gate
              stays charged. Connect the wire to ground and electrons flow back until the gate is at 0 volts. The gate
              needs a short burst of current each time it flips and almost none while it holds still.
            </>
          }
          ja={
            <>
              酸化膜があるので、電流はゲートを通り抜けてシリコンへ流れることはできません。ゲートとその下のシリコンは、2つの導体の間に絶縁体をはさんだ
              <strong>コンデンサ</strong>
              として働きます。配線を電源線につなぐと、電子がゲートから流れ出て、ゲートはプラスに帯電します。ゲートが1ボルトになると電流は止まり、ゲートは充電されたままになります。配線をグラウンドにつなぐと、ゲートが0ボルトになるまで電子が戻ってきます。ゲートが電流を使うのは切り替わる瞬間だけで、じっとしている間はほとんど使いません。
            </>
          }
          fr={
            <>
              L’oxyde empêche le courant de passer de la grille au silicium. La grille et le silicium en
              dessous forment un <strong>condensateur</strong> : deux conducteurs séparés par un isolant.
              Reliez le fil à la ligne d’alimentation : des électrons quittent la grille, qui se charge
              positivement jusqu’à atteindre 1 volt. Le courant s’arrête alors, et la grille reste chargée.
              Reliez le fil à la masse : les électrons reviennent jusqu’à ce que la grille soit à 0 volt. La
              grille a besoin d’une courte poussée de courant à chaque bascule, et presque d’aucun courant
              quand elle reste stable.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Charging and draining the gate", ja: "ゲートの充電と放電", fr: "Charger et décharger la grille" }}
        hint={{
          en: "Press the button to connect the wire to the power line or to ground, and watch when current flows. This demo is slowed down billions of times, and it is not to scale. Drag the model to turn it.",
          ja: "ボタンを押して配線を電源線かグラウンドにつなぎ、電流がいつ流れるかを見てみましょう。この図は、実際より何十億倍もゆっくり動いていて、大きさの比率も実際とは違います。モデルをドラッグすると、向きを変えられます。",
          fr: "Appuyez sur le bouton pour relier le fil à la ligne d’alimentation ou à la masse, et regardez quand le courant circule. Cette démo est ralentie des milliards de fois, et elle n’est pas à l’échelle. Faites glisser le modèle pour le tourner.",
        }}
      >
        <GateDriver />
      </Stage>

      <h2>
        <T en="From picture to switch" ja="絵からスイッチへ" fr="De l’image à l’interrupteur" />
      </h2>
      <p>
        <T
          en={
            <>
              Engineers don't draw atoms every time. They draw a symbol instead. Once they know how the transistor
              behaves, they treat it as a plain switch that the gate opens and closes. Each view below hides more
              detail, but the behavior stays the same. Engineers write 1 for a gate voltage near the power line's voltage and 0
              for one near 0 volts, and the next lesson explains why. On the nMOS below, a 1 on the gate lets current
              through, and a 0 blocks it.
            </>
          }
          ja={
            <>
              エンジニアは毎回原子を描いたりはしません。代わりに記号を描きます。そしてトランジスタのふるまいがわかったら、トランジスタを「ゲートで開け閉めするただのスイッチ」として扱います。下の図は進むごとに細かい部分を隠していきますが、動きは変わりません。ゲートの電圧が電源線に近いことを1、0ボルトに近いことを0と書きます。そう書く理由は、次のレッスンで見ます。下のnMOSでは、ゲートが1なら電流が通り、0なら止まります。
            </>
          }
          fr={
            <>
              Les ingénieurs ne dessinent pas les atomes à chaque fois. Ils dessinent plutôt un symbole. Une
              fois qu’ils savent comment le transistor se comporte, ils le traitent comme un simple
              interrupteur que la grille ouvre et ferme. Chaque vue ci-dessous cache plus de détails, mais le
              comportement reste le même. Les ingénieurs écrivent 1 pour une tension de grille proche de celle
              de la ligne d’alimentation, et 0 pour une tension proche de 0 volt. La leçon suivante explique
              pourquoi. Sur le nMOS ci-dessous, un 1 sur la grille laisse passer le courant, et un 0 le
              bloque.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Three ways to see one transistor", ja: "1つのトランジスタの3つの見方", fr: "Trois façons de voir un transistor" }}
        hint={{
          en: "Flip the gate between 0 and 1, then press Simplify. The behavior never changes.",
          ja: "ゲートを0と1で切り替えてから、「もっと簡単に」を押してみましょう。動きはまったく変わりません。",
          fr: "Basculez la grille entre 0 et 1, puis appuyez sur Simplifier. Le comportement ne change jamais.",
        }}
      >
        <Abstraction />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                This is <strong>abstraction</strong>, one of the most useful ideas in computer science. Once you know
                what something does, you can stop thinking about how it works inside. From the next lesson on, a
                transistor is just a switch.
              </>
            }
            ja={
              <>
                これが<strong>抽象化</strong>
                です。コンピュータサイエンスでいちばん役に立つ考え方の一つです。あるものが何をするかがわかれば、中でどう動いているかは考えなくてよくなります。次のレッスンからは、トランジスタをただのスイッチとして扱います。
              </>
            }
            fr={
              <>
                C’est l’<strong>abstraction</strong>, l’une des idées les plus utiles de l’informatique. Une
                fois que vous savez ce que fait une chose, vous pouvez cesser de penser à son fonctionnement
                interne. À partir de la leçon suivante, un transistor n’est plus qu’un interrupteur.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
