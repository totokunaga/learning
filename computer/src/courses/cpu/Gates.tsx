import { MotionConfig } from "motion/react";
import { Callout } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { CmosGates } from "./gates/CmosGates";
import { GatePlayground } from "./gates/GatePlayground";
import { SwitchCircuits } from "./gates/SwitchCircuits";

export default function GatesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              One transistor is a switch, and a switch on its own can't decide anything. Wire a few of them together,
              though, and they start answering little yes-or-no questions: <em>are both of these on?</em>{" "}
              <em>Is at least one on?</em> A circuit that answers one of these questions is called a{" "}
              <strong>logic gate</strong>.
            </>
          }
          ja={
            <>
              トランジスタ1個は、ただのスイッチです。スイッチ1つだけでは何も判断できません。でも何個かをつなぎ合わせると、答えが「はい」か「いいえ」になる小さな質問に答えられるようになります。たとえば
              <em>「両方ともONか？」</em>や<em>「少なくとも1つはONか？」</em>
              といった質問です。こうした質問の1つに答える回路を<strong>論理ゲート</strong>と呼びます。
            </>
          }
          fr={
            <>
              Un transistor est un interrupteur, et un interrupteur seul ne peut rien décider. Mais reliez-en
              quelques-uns, et ils se mettent à répondre à de petites questions par oui ou par non : <em>ces
              deux-là sont-ils allumés ?</em> <em>Au moins un est-il allumé ?</em> Un circuit qui répond à
              l’une de ces questions s’appelle une <strong>porte logique</strong>.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              We'll use the same rule as before: <strong>1</strong> means on and <strong>0</strong> means off. On means
              voltage is present. Each switch below stands for a transistor, and the letter next to it names the input
              that turns it on.
            </>
          }
          ja={
            <>
              ここでも前と同じ決まりを使います。<strong>1</strong>はON、<strong>0</strong>
              はOFFです。ONとは、電圧がかかっている状態のことです。下のスイッチは、どれもトランジスタを表しています。横の文字は、そのスイッチをONにする入力の名前です。
            </>
          }
          fr={
            <>
              Gardons la même règle qu’avant : <strong>1</strong> veut dire allumé et <strong>0</strong> veut
              dire éteint. Allumé signifie qu’une tension est présente. Chaque interrupteur ci-dessous
              représente un transistor, et la lettre à côté donne le nom de l’entrée qui l’allume.
            </>
          }
        />
      </p>

      <h2>
        <T en="Switches in a row, switches side by side" ja="直列のスイッチと並列のスイッチ" fr="Interrupteurs en série, interrupteurs en parallèle" />
      </h2>
      <SwitchCircuits />
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Series is like a hallway with two doors, one after the other. You get through only if <em>both</em> are
                open. Parallel is like two doors side by side. <em>Either</em> one will do.
              </>
            }
            ja={
              <>
                直列は、ドアが2枚続いている廊下のようなものです。<em>両方とも</em>
                開いていないと通り抜けられません。並列は、2枚のドアが横に並んでいるようなものです。<em>どちらか</em>
                1枚が開いていれば通れます。
              </>
            }
            fr={
              <>
                Un montage en série ressemble à un couloir avec deux portes, l’une après l’autre. Vous ne
                passez que si les <em>deux</em> sont ouvertes. Un montage en parallèle ressemble à deux portes
                côte à côte. L’<em>une ou l’autre</em> suffit.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["zuse-z3-relays"]} />

      <h2>
        <T en="Inside a real gate" ja="本物のゲートの中身" fr="Dans une vraie porte" />
      </h2>
      <p>
        <T
          en={
            <>
              The lamp circuits above are a model. Careful: the word gate now means two things. A logic gate is a whole
              circuit. A transistor's gate is the control part from Lesson 2. In a chip, a logic gate's output is a
              wire that leads to the transistor gates inside the next logic gate. That wire must connect to either the power line, at about 1 volt, or ground, at 0
              volts.
            </>
          }
          ja={
            <>
              上のランプの回路は、わかりやすくした模型です。ここで1つ注意があります。ここから先、「ゲート」という言葉は2つの意味で使います。論理ゲートは、回路全体のことです。トランジスタのゲートは、レッスン2で見た、トランジスタを操る部分のことです。チップの中では、論理ゲートの出力は1本の配線で、次の論理ゲートの中にあるトランジスタのゲートにつながっています。この配線は、電源線（約1ボルト）かグラウンド（0ボルト）のどちらかにつながっていなければなりません。
            </>
          }
          fr={
            <>
              Les circuits à lampe ci-dessus sont un modèle. Attention à deux mots voisins. Une porte logique
              est un circuit entier. La grille d’un transistor est sa partie de commande, vue dans la leçon 2.
              En anglais, les deux s’appellent « gate ». Dans une puce, la sortie d’une porte logique est un
              fil qui mène aux grilles des transistors de la porte logique suivante. Ce fil doit être relié
              soit à la ligne d’alimentation, à environ 1 volt, soit à la masse, à 0 volt.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Choosing between the two takes a second kind of transistor. Both kinds appeared in Lesson 2. An{" "}
              <strong>nMOS</strong> transistor turns on when its gate is 1. A <strong>pMOS</strong> transistor is its
              mirror image and turns on when its gate is 0. Suppose one transistor sits between the power line and the
              output, and another sits between the output and ground. If both were nMOS on the same input, they would
              turn on and off together. At 1, they would connect the power line straight to ground. At 0, the output
              would touch neither line. A wire that touches neither line has no set voltage, so the next gate could
              read it as 0 or 1.
              With one of each, every input turns on exactly one of the pair, so the output always connects to one
              line.
            </>
          }
          ja={
            <>
              どちらにつなぐかを選ぶには、もう1種類のトランジスタが必要です。2種類とも、レッスン2で登場しました。
              <strong>nMOS</strong>
              トランジスタは、ゲートが1のときにONになります。
              <strong>pMOS</strong>
              トランジスタはその逆で、ゲートが0のときにONになります。電源線と出力の間に1個、出力とグラウンドの間に1個、トランジスタを置くとします。2個ともnMOSで同じ入力につなぐと、2個は同時にONになり、同時にOFFになってしまいます。入力が1なら電源線とグラウンドが直接つながり、0なら出力がどちらの線にもつながりません。どちらにもつながっていない配線は電圧が決まらないので、次のゲートが0と読むか1と読むかわかりません。nMOSとpMOSを1個ずつ使えば、どんな入力でも、組のうちちょうど1個だけがONになります。だから出力は、いつもどちらか1本の線につながります。
            </>
          }
          fr={
            <>
              Pour choisir entre les deux, il faut un second type de transistor. Les deux types sont apparus
              dans la leçon 2. Un transistor <strong>nMOS</strong> s’allume quand sa grille est à 1. Un
              transistor <strong>pMOS</strong> est son image inversée : il s’allume quand sa grille est à 0.
              Imaginez un transistor entre la ligne d’alimentation et la sortie, et un autre entre la sortie
              et la masse. S’ils étaient tous les deux nMOS sur la même entrée, ils s’allumeraient et
              s’éteindraient ensemble. À 1, ils relieraient directement la ligne d’alimentation à la masse. À
              0, la sortie ne toucherait aucune des deux lignes. Un fil qui ne touche aucune ligne n’a pas de
              tension définie : la porte suivante pourrait le lire comme 0 ou comme 1. Avec un transistor de
              chaque type, chaque entrée allume exactement un des deux, et la sortie est toujours reliée à une
              ligne.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Put a pMOS between the power line and the output, put an nMOS between the output and ground, and wire both
              transistor gates to the same input. Input 1 turns on the nMOS, so the output connects to ground and reads 0. Input 0
              turns on the pMOS, so the output connects to the power line and reads 1. That pair is a NOT gate. This
              design is called <strong>CMOS</strong>, short for complementary MOS, and almost every digital chip made
              today uses it.
            </>
          }
          ja={
            <>
              電源線と出力の間にpMOSを、出力とグラウンドの間にnMOSを置き、2つのトランジスタのゲートを同じ入力につなぎます。入力が1ならnMOSがONになり、出力はグラウンドにつながって0になります。入力が0ならpMOSがONになり、出力は電源線につながって1になります。この組がNOTゲートです。このつくりを
              <strong>CMOS</strong>
              （complementary MOS、相補型MOSの略）と呼びます。今作られているデジタルチップのほとんどが、この方式を使っています。
            </>
          }
          fr={
            <>
              Placez un pMOS entre la ligne d’alimentation et la sortie, un nMOS entre la sortie et la masse,
              et reliez les deux grilles à la même entrée. L’entrée 1 allume le nMOS : la sortie est reliée à
              la masse et vaut 0. L’entrée 0 allume le pMOS : la sortie est reliée à la ligne d’alimentation
              et vaut 1. Cette paire forme une porte NOT. Ce montage s’appelle <strong>CMOS</strong>, pour
              « MOS complémentaire », et presque toutes les puces numériques fabriquées aujourd’hui
              l’utilisent.
            </>
          }
        />
      </p>
      <CmosGates />
      <p>
        <T
          en={
            <>
              Bigger gates follow the same plan. A NAND, short for NOT AND, outputs 0 only when both inputs are 1. In a NAND,
              the two nMOS transistors sit in a row, like the AND circuit above, so the output reaches ground only when A and B are both 1. The two pMOS transistors sit side by
              side, so if either input is 0, the output connects to the power line. Once the inputs settle, there is no path
              from the power line straight to ground, so a gate that holds still uses almost no current.
            </>
          }
          ja={
            <>
              もっと大きなゲートも、同じ考え方でできています。NAND（NOT ANDの略）は、両方の入力が1のときだけ0を出すゲートです。NANDでは、2つのnMOSが上のANDの回路と同じように直列に並んでいるので、出力がグラウンドにつながるのはAとBが両方1のときだけです。2つのpMOSは並列に並んでいるので、どちらかの入力が0なら出力は電源線につながります。入力が落ち着くと、電源線からグラウンドへまっすぐ通じる道はなくなります。そのため、じっとしているゲートは電流をほとんど使いません。
            </>
          }
          fr={
            <>
              Les portes plus grandes suivent le même plan. Une porte NAND, pour NOT AND, donne 0 seulement
              quand les deux entrées valent 1. Dans une NAND, les deux transistors nMOS sont en série, comme
              dans le circuit AND ci-dessus : la sortie n’atteint la masse que si A et B valent 1 tous les
              deux. Les deux transistors pMOS sont en parallèle : si l’une des entrées vaut 0, la sortie est
              reliée à la ligne d’alimentation. Une fois les entrées stables, aucun chemin ne relie
              directement la ligne d’alimentation à la masse. Une porte au repos ne consomme donc presque
              aucun courant.
            </>
          }
        />
      </p>

      <h2>
        <T en="The gate family" ja="ゲートの仲間たち" fr="La famille des portes" />
      </h2>
      <p>
        <T
          en={
            <>
              Engineers don't draw the switches every time. Each gate gets its own symbol, and we describe it with a{" "}
              <strong>truth table</strong>. A truth table lists every possible combination of inputs and the output
              the gate gives for each one. Two inputs can only be 00, 01, 10, or 11, so the whole table fits in four rows.
            </>
          }
          ja={
            <>
              エンジニアは毎回スイッチを描いたりはしません。ゲートごとに専用の記号があり、その動きは
              <strong>真理値表</strong>
              で表します。真理値表とは、ありうる入力の組み合わせをすべて並べて、それぞれに対するゲートの出力を書いた表です。入力が2つなら組み合わせは00、01、10、11の4通りしかないので、表は4行に収まります。
            </>
          }
          fr={
            <>
              Les ingénieurs ne dessinent pas les interrupteurs à chaque fois. Chaque porte a son propre
              symbole, et on la décrit par une <strong>table de vérité</strong>. Une table de vérité liste
              toutes les combinaisons d’entrées possibles et la sortie que la porte donne pour chacune. Deux
              entrées ne peuvent valoir que 00, 01, 10 ou 11 : la table entière tient donc en quatre lignes.
            </>
          }
        />
      </p>
      <GatePlayground />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                <strong>NAND is universal.</strong> Feed the same signal into both inputs of a NAND and you get NOT. Put
                a NOT after a NAND and you get AND. With enough NAND gates you can build every other gate, and from those
                a whole CPU. A NAND takes only four transistors, so chip designers use it often.
              </>
            }
            ja={
              <>
                <strong>NANDは万能です。</strong>
                NANDの2つの入力に同じ信号を入れると、NOTになります。NANDのあとにNOTをつなぐと、ANDになります。NANDゲートさえたくさんあれば、ほかのどのゲートも作れます。それらを組み合わせれば、CPUをまるごと作ることもできます。NANDはトランジスタ4個だけで作れるので、チップの設計者がよく使います。
              </>
            }
            fr={
              <>
                <strong>La porte NAND est universelle.</strong> Envoyez le même signal sur ses deux entrées et
                vous obtenez NOT. Placez un NOT après une NAND et vous obtenez AND. Avec assez de portes NAND,
                on peut construire toutes les autres portes, et avec elles un processeur entier. Une NAND ne
                demande que quatre transistors : les concepteurs de puces l’utilisent donc souvent.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["sn7400-nand-chip", "ls00-nand-die"]} />
      <p>
        <T
          en={
            <>
              Look at XOR. It outputs 1 only when the inputs <em>differ</em>. The next lesson uses that rule to add
              numbers.
            </>
          }
          ja={
            <>
              XORに注目してください。XORは、入力が<em>異なる</em>
              ときにだけ1を出力します。次のレッスンでは、このルールを使って数の足し算をします。
            </>
          }
          fr={
            <>
              Regardez XOR. Elle donne 1 seulement quand les entrées sont <em>différentes</em>. La leçon
              suivante se sert de cette règle pour additionner des nombres.
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
