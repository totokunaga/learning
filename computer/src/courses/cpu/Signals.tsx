import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { NoisyBits } from "./signals/NoisyBits";
import { WireDemo } from "./signals/Wire";
import { ClockRace } from "./signals/ClockRace";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import "./Signals.css";

export default function SignalsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Transistors switch voltages on and off. To compute anything, those voltages have to mean something. This
              lesson covers how a voltage on a wire becomes a <Term def={GLOSSARY.bit}>bit</Term>, how bits travel,
              and the clock that keeps billions of switches in step.
            </>
          }
          ja={
            <>
              トランジスタは電圧をONにしたりOFFにしたりします。何かを計算するには、その電圧に意味を持たせなければなりません。このレッスンでは、配線の電圧がどうやって<Term def={GLOSSARY.bit}>ビット</Term>になるのか、ビットがどう伝わるのか、そして何十億個ものスイッチが動くタイミングをそろえるクロックについて学びます。
            </>
          }
          fr={
            <>
              Les transistors allument et coupent des tensions. Pour calculer quoi que ce soit, ces tensions
              doivent vouloir dire quelque chose. Cette leçon montre comment une tension sur un fil devient
              un <Term def={GLOSSARY.bit}>bit</Term>, comment les bits voyagent, et comment l’horloge fait
              marcher des milliards d’interrupteurs au même pas.
            </>
          }
        />
      </p>

      <h2>
        <T en="Voltage as a bit" ja="電圧をビットとして読む" fr="La tension comme bit" />
      </h2>
      <p>
        <T
          en={
            <>
              Voltage is electrical pressure, how hard electricity is being pushed along a wire. A chip uses just two
              levels. A wire near the power line's voltage, around 1 volt on a modern chip, means <strong>1</strong>. A
              wire near 0 volts means <strong>0</strong>.
            </>
          }
          ja={
            <>
              電圧とは電気の圧力のことで、配線の中で電気がどれだけ強く押されているかを表します。チップが使う電圧の高さは2種類だけです。配線の電圧が電源線の電圧（最新のチップでは約1ボルト）に近ければ
              <strong>1</strong>、0ボルトに近ければ<strong>0</strong>を表します。
            </>
          }
          fr={
            <>
              La tension est une pression électrique : elle dit avec quelle force l’électricité est poussée le
              long d’un fil. Une puce n’utilise que deux niveaux. Un fil proche de la tension de la ligne
              d’alimentation, environ 1 volt sur une puce moderne, veut dire <strong>1</strong>. Un fil proche
              de 0 volt veut dire <strong>0</strong>.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Real wires are noisy. Nearby wires, heat, and the power supply all push the voltage up and down a little.
              So a chip never needs an exact value. Anything above a high threshold reads as 1, and anything below a
              low threshold reads as 0. These two thresholds are not the transistor's threshold voltage from Lesson 2.
              Circuits are designed to keep the voltage out of the band in between.
            </>
          }
          ja={
            <>
              実際の配線には、ノイズが乗ります。近くの配線や熱、電源のせいで、電圧は少し上がったり下がったりします。そのため、電圧はぴったりの値でなくてもかまいません。高いほうのしきい値より上なら1、低いほうのしきい値より下なら0と読みます。この2つのしきい値は、レッスン2で見たトランジスタのしきい値電圧とは別のものです。回路は、電圧がその2つのしきい値の間に入らないように設計されています。
            </>
          }
          fr={
            <>
              Les vrais fils sont bruités. Les fils voisins, la chaleur et l’alimentation font tous un peu
              monter et descendre la tension. Une puce n’a donc jamais besoin d’une valeur exacte. Tout ce qui
              dépasse un seuil haut se lit comme 1, et tout ce qui reste sous un seuil bas se lit comme 0. Ces
              deux seuils ne sont pas la tension de seuil du transistor vue dans la leçon 2. Les circuits sont
              conçus pour que la tension ne reste pas dans la zone entre les deux.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sending 8 bits over a noisy wire", ja: "ノイズのある配線で8ビットを送る", fr: "Envoyer 8 bits sur un fil bruité" }}
        hint={{
          en: "Flip the bits, then turn up the noise. The wave gets distorted long before any bit reads wrong.",
          ja: "ビットを切り替えてから、ノイズを大きくしてみましょう。ビットを読み間違えるよりずっと前から、波は乱れはじめます。",
          fr: "Basculez les bits, puis montez le bruit. L’onde se déforme bien avant qu’un bit soit mal lu.",
        }}
      >
        <NoisyBits />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                This is why computers are digital. In an <Term def={GLOSSARY.analog}>analog</Term> signal, any noise
                changes the message. A digital signal
                only has to answer one question, high or low, and a little noise doesn't change the answer.
              </>
            }
            ja={
              <>
                これが、コンピュータがデジタルである理由です。<Term def={GLOSSARY.analog}>アナログ</Term>信号では、どんなノイズでもメッセージが変わってしまいます。デジタル信号が答えるのは「高いか、低いか」という1つの問いだけなので、少しくらいのノイズでは答えが変わりません。
              </>
            }
            fr={
              <>
                Voilà pourquoi les ordinateurs sont numériques. Dans un
                signal <Term def={GLOSSARY.analog}>analogique</Term>, le moindre bruit change le message. Un
                signal numérique ne doit répondre qu’à une question, haut ou bas, et un peu de bruit ne change
                pas la réponse.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["oscilloscope-square-wave"]} />

      <h2>
        <T en="Signals take time to travel" ja="信号が伝わるには時間がかかる" fr="Les signaux mettent du temps à voyager" />
      </h2>
      <p>
        <T
          en={
            <>
              When one end of a wire switches from 0 to 1, the far end doesn't change at the same instant. The change
              travels down the wire as a wave. On a circuit board, it moves at a good fraction of the speed of light,
              which is fast but not instant. Wires inside a chip are far thinner, so they resist current more. Roughly
              speaking, signals move along them more slowly.
            </>
          }
          ja={
            <>
              配線の片方の端が0から1に切り替わっても、反対側の端は同じ瞬間には変わりません。変化は波として配線を伝わっていきます。回路基板の上では、その速さは光の速さの何割にもなります。速いのですが、一瞬ではありません。チップの中の配線はずっと細いので、電流が流れにくくなります。単純に考えると、信号はそこをもっとゆっくり進みます。
            </>
          }
          fr={
            <>
              Quand une extrémité d’un fil passe de 0 à 1, l’autre extrémité ne change pas au même instant. Le
              changement parcourt le fil comme une onde. Sur une carte électronique, il avance à une bonne
              fraction de la vitesse de la lumière : c’est rapide, mais pas instantané. Les fils à l’intérieur
              d’une puce sont bien plus fins, donc ils résistent davantage au courant. En gros, les signaux y
              avancent plus lentement.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A pulse traveling down a wire", ja: "配線を伝わるパルス", fr: "Une impulsion qui parcourt un fil" }}
        hint={{
          en: "Flip the sender, or send a quick pulse, a 1 that lasts only a moment. Watch the receiver: it changes only when the wave reaches the far end. This demo is slowed down billions of times, and the board is not to scale. Drag it to turn it.",
          ja: "送信側を切り替えるか、短いパルス（一瞬だけの1）を送ってみましょう。受信側は、波が反対側の端に届いてはじめて変わることに注目しましょう。実際より何十億倍もゆっくり見せていて、基板の大きさも実際とは違います。ドラッグすると向きを変えられます。",
          fr: "Basculez l’émetteur, ou envoyez une impulsion brève, un 1 qui ne dure qu’un instant. Regardez le récepteur : il ne change que lorsque l’onde atteint l’autre bout. Cette démo est ralentie des milliards de fois, et la carte n’est pas à l’échelle. Faites-la glisser pour la tourner.",
        }}
      >
        <WireDemo />
      </Stage>

      <h2>
        <T en="The clock" ja="クロック" fr="L’horloge" />
      </h2>
      <p>
        <T
          en={
            <>
              A number travels on several wires at once, one per bit, and those wires rarely have the same length.
              Below, a sender counts 0, 1, 2, 3 on two wires. In binary these are 00, 01, 10, and 11, where the left
              digit counts 2s and the right digit counts 1s (<a href="#cpu/adder">Lesson 5</a> explains binary). The 2s bit
              takes a long path and the 1s bit a short one. The times are in{" "}
              <Term def={GLOSSARY.nanosecond}>nanoseconds</Term> (ns). First, watch what happens if the receiver reads
              the wires the moment either one changes.
            </>
          }
          ja={
            <>
              数は、ビットごとに1本ずつ、何本かの配線で同時に送られます。その配線の長さがそろうことはめったにありません。下の図では、送信側が2本の配線で0、1、2、3と数えます。2進数で書くと00、01、10、11で、左の桁が2の位、右の桁が1の位です（2進数は<a href="#cpu/adder">レッスン5</a>でくわしく学びます）。2の位のビットは長い経路を、1の位のビットは短い経路を通ります。時間の単位は<Term def={GLOSSARY.nanosecond}>ナノ秒</Term>（ns）です。まずは、どちらかの配線が変わった瞬間に受信側が読み取ると、どうなるかを見てみましょう。
            </>
          }
          fr={
            <>
              Un nombre voyage sur plusieurs fils à la fois, un par bit, et ces fils ont rarement la même
              longueur. Ci-dessous, un émetteur compte 0, 1, 2, 3 sur deux fils. En binaire, cela donne 00,
              01, 10 et 11 : le chiffre de gauche compte les 2 et celui de droite les 1
              (la <a href="#cpu/adder">leçon 5</a> explique le binaire). Le bit des 2 prend un chemin long, et
              le bit des 1 un chemin court. Les temps sont
              en <Term def={GLOSSARY.nanosecond}>nanosecondes</Term> (ns). Regardez d’abord ce qui se passe si
              le récepteur lit les fils dès que l’un d’eux change.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Then try the fix, a <strong>clock</strong>. A clock is one signal that flips between 0 and 1 at a steady
              rate and reaches every part of the chip. Each rise from 0 to 1 is a <strong>tick</strong>. Every part
              reads its inputs only on a tick. The slider sets how long one tick lasts.
            </>
          }
          ja={
            <>
              次に、解決策の<strong>クロック</strong>
              を試します。クロックは、一定のリズムで0と1を行き来する1本の信号で、チップのすみずみまで届きます。クロックが0から1に上がる瞬間を
              <strong>ティック</strong>
              と呼びます。各部分は、ティックのときだけ入力を読みます。スライダーで、1ティックの長さを変えられます。
            </>
          }
          fr={
            <>
              Essayez ensuite la solution : une <strong>horloge</strong>. Une horloge est un signal unique qui
              bascule entre 0 et 1 à un rythme régulier et qui atteint toutes les parties de la puce. Chaque
              montée de 0 à 1 est un <strong>tic</strong>. Chaque partie ne lit ses entrées qu’au moment d’un
              tic. Le curseur règle la durée d’un tic.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Why a chip needs a clock", ja: "チップにクロックが必要なわけ", fr: "Pourquoi une puce a besoin d’une horloge" }}
        hint={{
          en: "Watch the receiver with no clock, then switch on the clock. Shorten the tick until the readings go wrong.",
          ja: "まずクロックなしで受信側を見てから、「クロックあり」に切り替えましょう。次に1ティックの長さを縮めて、読み間違いが出るところを探しましょう。",
          fr: "Observez le récepteur sans horloge, puis activez l’horloge. Raccourcissez le tic jusqu’à ce que les lectures deviennent fausses.",
        }}
      >
        <ClockRace />
      </Stage>
      <p>
        <T
          en={
            <>
              On every tick, each part of the chip reads its inputs and updates its output. The new outputs then have a whole tick, until the next one, to
              travel and settle. A tick must last longer than a signal takes on the slowest path, so the slowest path sets how
              fast a chip can run.
            </>
          }
          ja={
            <>
              ティックのたびに、チップの各部分は入力を読み取って、出力を更新します。新しい出力は、次のティックまでの丸1ティックの間に、伝わって落ち着けばよいのです。1ティックは、いちばん遅い経路を信号が通る時間より長くなければなりません。そのため、いちばん遅い経路がチップの速さの上限を決めます。
            </>
          }
          fr={
            <>
              À chaque tic, chaque partie de la puce lit ses entrées et met à jour sa sortie. Les nouvelles
              sorties ont ensuite un tic entier, jusqu’au suivant, pour voyager et se stabiliser. Un tic doit
              durer plus longtemps que le trajet d’un signal sur le chemin le plus lent. C’est donc le chemin
              le plus lent qui fixe la vitesse maximale d’une puce.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Not every computer has used a clock. The IAS machine at Princeton, fully working in 1952, had none. Each
              part signaled the next one when its work was done. That design works, but it is harder to get right, so
              almost every CPU today uses a clock.
            </>
          }
          ja={
            <>
              すべてのコンピュータがクロックを使ってきたわけではありません。プリンストンで作られ、1952年に本格的に動き出したIASマシンには、クロックがありませんでした。各部分は、自分の仕事が終わると次の部分に知らせていました。この方式でも動きますが、正しく設計するのが難しいので、今のCPUはほとんどすべてクロックを使っています。
            </>
          }
          fr={
            <>
              Tous les ordinateurs n’ont pas utilisé d’horloge. La machine IAS de Princeton, pleinement
              opérationnelle en 1952, n’en avait pas. Chaque partie prévenait la suivante quand elle avait
              fini son travail. Ce principe fonctionne, mais il est plus difficile à mettre au point. Presque
              tous les processeurs actuels utilisent donc une horloge.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Clock speed is measured in hertz (Hz), meaning ticks per second. One gigahertz (GHz) is a billion ticks
              per second, so a 3 GHz CPU ticks 3,000,000,000 times every second.
            </>
          }
          ja={
            <>
              クロックの速さは、1秒あたりのティック数を表すヘルツ（Hz）という単位で測ります。1ギガヘルツ（GHz）は1秒に10億ティックなので、3 GHzのCPUは、1秒間に30億回（3,000,000,000回）ティックします。
            </>
          }
          fr={
            <>
              La fréquence d’horloge se mesure en hertz (Hz), c’est-à-dire en tics par seconde. Un gigahertz
              (GHz) vaut un milliard de tics par seconde : un processeur à 3 GHz fait donc 3 000 000 000 tics
              chaque seconde.
            </>
          }
        />
      </p>
      <RealPhotos ids={["crystal-oscillator"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                At 3 GHz, one tick lasts a third of a nanosecond. In that time, light travels only about 10 cm, roughly
                the width of your hand. Electrical signals in a chip are slower than light, so designers keep the wires
                on the slowest paths short.
              </>
            }
            ja={
              <>
                3 GHzでは、1ティックは3分の1ナノ秒しかありません。その間に光が進むのはわずか約10 cm、手のひらの幅くらいです。チップの中の電気信号は光より遅いので、設計者は、いちばん遅い経路の配線をできるだけ短くします。
              </>
            }
            fr={
              <>
                À 3 GHz, un tic dure un tiers de nanoseconde. Pendant ce temps, la lumière ne parcourt
                qu’environ 10 cm, à peu près la largeur de votre main. Les signaux électriques dans une puce
                sont plus lents que la lumière : les concepteurs gardent donc courts les fils des chemins les
                plus lents.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
