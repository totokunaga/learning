import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { CacheDemo } from "./memory/CacheDemo";
import { FetchRace } from "./memory/FetchRace";
import { FlipFlopLab } from "./memory/FlipFlopLab";
import { Latch } from "./memory/Latch";
import { Register } from "./memory/Register";
import "./Memory.css";

export default function MemoryLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The gates so far have no memory. A gate's output depends only on its inputs <em>right now</em>. Switch the
              input back off and the answer is gone. But a CPU has to remember things, like the result it just worked
              out or where it is in your program. How can wires and switches store a bit?
            </>
          }
          ja={
            <>
              ここまでのゲートには記憶がありません。ゲートの出力は<em>いまこの瞬間</em>
              の入力だけで決まります。入力をOFFに戻せば、答えも消えてしまいます。でもCPUは、さっき計算した結果や、プログラムのどこを実行しているかなど、いろいろなことを覚えておく必要があります。配線とスイッチだけで、どうやってビットを記憶できるのでしょう？
            </>
          }
          fr={
            <>
              Les portes vues jusqu’ici n’ont pas de mémoire. La sortie d’une porte ne dépend que de ses entrées <em>à cet instant</em>.
              Remettez l’entrée à 0 et la réponse disparaît. Pourtant, un processeur doit se souvenir de choses, comme le résultat
              qu’il vient de calculer ou l’endroit où il en est dans votre programme. Comment des fils et des interrupteurs
              peuvent-ils stocker un bit ?
            </>
          }
        />
      </p>

      <h2>
        <T en="Storing a bit in a loop" ja="ループでビットを記憶する" fr="Stocker un bit dans une boucle" />
      </h2>
      <p>
        <T
          en={
            <>
              Feed a circuit's output back into its own input. Below, Q comes out of the AND gate and loops back into the
              OR gate. Once Q is 1, the OR keeps getting that 1 back from the loop. So the OR keeps outputting 1, and Q
              stays 1. The circuit holds itself on. This circuit is called a <strong>latch</strong>, or an SR latch after its two
              inputs. <strong>Set</strong> (S) goes into the OR gate and stores a 1. <strong>Reset</strong> (R) goes
              through a NOT into the AND gate's other input. While R is 1, the AND outputs 0, so the loop breaks and Q
              becomes 0. In one line, Q = (S OR Q) AND NOT R.
            </>
          }
          ja={
            <>
              回路の出力を、その回路自身の入力に戻してみましょう。下の回路では、ANDゲートから出たQが、ぐるっと回ってORゲートに戻っています。Qが一度1になると、ORには1が入り続けるので、ORは1を出し続けます。だからQも1のままです。回路が自分で自分をONに保っています。この回路を
              <strong>ラッチ</strong>と呼びます。2つの入力の頭文字をとって、SRラッチともいいます。<strong>セット</strong>（S）はORゲートに入り、1を記憶させます。
              <strong>リセット</strong>（R）はNOTを通って、ANDのもう1つの入力に入ります。Rが1の間、ANDは0を出すので、ループが切れてQは0になります。式で書くと、Q = (S OR Q) AND NOT R です。
            </>
          }
          fr={
            <>
              Renvoyez la sortie d’un circuit vers sa propre entrée. Ci-dessous, Q sort de la porte AND et revient dans la porte OR.
              Une fois que Q vaut 1, la porte OR reçoit sans cesse ce 1 par la boucle. Elle continue donc de sortir 1, et Q reste
              à 1. Le circuit se maintient tout seul. Ce circuit s’appelle un <strong>verrou</strong> (latch), ou verrou SR, d’après
              ses deux entrées. L’entrée <strong>Set</strong> (S, mise à 1) arrive sur la porte OR et stocke un 1. L’entrée{" "}
              <strong>Reset</strong> (R, mise à 0) passe par une porte NOT avant d’arriver sur l’autre entrée de la porte AND. Tant
              que R vaut 1, la porte AND sort 0 : la boucle est coupée et Q passe à 0. En une ligne : Q = (S OR Q) AND NOT R.
            </>
          }
        />
      </p>
      <Latch />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The bit isn't kept in any one part. The bit is the signal going around the loop. Cut the power and the
                loop stops. That is why this kind of memory loses everything when you turn the computer off.
              </>
            }
            ja={
              <>
                ビットは、どこか1つの部品にしまわれているわけではありません。ループを回っている信号が、ビットそのものです。電源を切るとループは止まります。だからこの種類のメモリは、コンピュータの電源を切るとすべて消えてしまいます。
              </>
            }
            fr={
              <>
                Le bit n’est rangé dans aucune pièce en particulier. Le bit, c’est le signal qui tourne dans la boucle. Coupez le
                courant et la boucle s’arrête. C’est pourquoi ce type de mémoire perd tout quand vous éteignez l’ordinateur.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["core-memory-plane"]} />

      <h2>
        <T en="From latch to flip-flop" ja="ラッチからフリップフロップへ" fr="Du verrou à la bascule" />
      </h2>
      <p>
        <T
          en={
            <>
              Put a NOT gate and two AND gates in front of the latch above, wired so that S = D AND E and R = (NOT D) AND
              E, and you get a <strong>D latch</strong>. While its enable wire E is 1, the latch is open, or{" "}
              <em>transparent</em>, and Q follows the data wire D. While E is 0, both AND gates output 0, and the latch
              holds its bit.
            </>
          }
          ja={
            <>
              上のラッチの前にNOTゲート1個とANDゲート2個を置き、S = D AND E、R = (NOT D) AND E
              となるようにつなぐと、<strong>Dラッチ</strong>
              ができます。イネーブル線Eが1の間、ラッチは開いていて（<em>透過</em>
              状態といいます）、Qはデータ線Dに従います。Eが0の間は、2つのANDゲートがどちらも0を出力するので、ラッチはビットを保ちます。
            </>
          }
          fr={
            <>
              Placez une porte NOT et deux portes AND devant le verrou ci-dessus, câblées pour que S = D AND E et R = (NOT D) AND
              E : vous obtenez un <strong>verrou D</strong>. Tant que son fil d’activation E vaut 1, le verrou est ouvert, ou{" "}
              <em>transparent</em>, et Q suit le fil de données D. Tant que E vaut 0, les deux portes AND sortent 0, et le verrou
              garde son bit.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              While E is 1, every change of D gets through, but a CPU needs to keep only the value D had at one instant.
              Here is why. A circuit's output often feeds back into its own input, for example in a counter that adds
              1 to itself on every tick. If the latch stayed open, the new value would loop around and get 1 added
              again and again until E fell. The "Why the edge matters" tab below shows this.
            </>
          }
          ja={
            <>
              Eが1の間は、Dの変化がすべて通り抜けてしまいます。でもCPUに必要なのは、ある一瞬のDの値だけを取っておくことです。
              なぜでしょうか。回路の出力が、自分の入力へ戻ってくることがよくあります。たとえば、ティックごとに自分に1を足すカウンタです。ラッチが開いたままだと、新しい値がぐるっと回って、Eが0になるまで何度も1が足されてしまいます。下の「立ち上がりが大事なわけ」タブで試してみましょう。
            </>
          }
          fr={
            <>
              Tant que E vaut 1, chaque changement de D passe, alors qu’un processeur ne doit garder que la valeur de D à un
              instant précis. Voici pourquoi. La sortie d’un circuit revient souvent vers sa propre entrée, par exemple dans un
              compteur qui s’ajoute 1 à chaque tic. Si le verrou restait ouvert, la nouvelle valeur referait le tour de la boucle
              et recevrait +1 encore et encore, jusqu’à ce que E retombe. L’onglet « Pourquoi le front compte » ci-dessous le
              montre.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A <strong>flip-flop</strong> is two D latches in a row that take turns. While the clock is 0, the first
              latch follows D and the second holds Q. When the clock rises to 1, the first latch freezes the value D had
              at that instant, and the second passes it on to Q. That rise is a tick from Lesson 3, also called the{" "}
              <strong>rising edge</strong>. Q then ignores D until the next rising edge. Call the clock wire CLK. To
              make the latches take turns, the first latch's E gets NOT CLK and the second's gets CLK.
            </>
          }
          ja={
            <>
              <strong>フリップフロップ</strong>
              は、交代で働く2つのDラッチです。クロックが0の間、1つ目のラッチはDに従い、2つ目はQを保ちます。クロックが1に上がると、1つ目はその瞬間のDの値で止まり、2つ目がその値をQへ渡します。この瞬間が、レッスン3で見たティックです。
              <strong>クロックの立ち上がり</strong>
              ともいいます。Qは、次の立ち上がりまでDを無視します。クロックの配線をCLKと呼ぶことにします。2つのラッチを交代で働かせるために、1つ目のラッチのEにはNOT
              CLKを、2つ目のラッチのEにはCLKをつなぎます。
            </>
          }
          fr={
            <>
              Une <strong>bascule</strong> (flip-flop), ce sont deux verrous D à la suite qui travaillent chacun leur tour. Tant
              que l’horloge vaut 0, le premier verrou suit D et le second garde Q. Quand l’horloge monte à 1, le premier verrou
              fige la valeur que D avait à cet instant, et le second la transmet à Q. Cette montée est un tic de la leçon 3,
              qu’on appelle aussi le <strong>front montant</strong>. Ensuite, Q ignore D jusqu’au front montant suivant. Appelons
              CLK le fil d’horloge. Pour que les verrous travaillent chacun leur tour, le E du premier reçoit NOT CLK et celui du
              second reçoit CLK.
            </>
          }
        />
      </p>
      <FlipFlopLab />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A flip-flop like this is called <strong>edge-triggered</strong>, because it reacts only at the rising
                edge of the clock. Real chips get the same behavior from fewer transistors with a different circuit, so
                the two latches here show the idea, not the exact wiring inside a chip.
              </>
            }
            ja={
              <>
                このように、クロックの立ち上がりのときだけ反応するフリップフロップを<strong>エッジトリガ型</strong>
                と呼びます。本物のチップは、別の回路を使って、もっと少ないトランジスタで同じ動きを実現しています。ここで見た2つのラッチは考え方を示すもので、チップの中の配線そのものではありません。
              </>
            }
            fr={
              <>
                Une bascule de ce type est dite <strong>déclenchée sur front</strong>, car elle ne réagit qu’au front montant de
                l’horloge. Les vraies puces obtiennent le même comportement avec moins de transistors, grâce à un autre circuit. Les
                deux verrous présentés ici montrent donc l’idée, pas le câblage exact d’une puce.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="From one bit to a register" ja="1ビットからレジスタへ" fr="D’un bit à un registre" />
      </h2>
      <p>
        <T
          en={
            <>
              A <strong>register</strong> is a row of flip-flops, usually 8, 32, or 64, that share one clock wire. They
              all store their bits at the same rising edge, so the register never holds half of an old number and half
              of a new one. A modern <Term def={GLOSSARY.core}>core</Term> has a few dozen registers that programs can
              name, and hundreds more hidden inside.
            </>
          }
          ja={
            <>
              <strong>レジスタ</strong>
              は、1本のクロック線を共有するフリップフロップを、8個、32個、64個などと並べたものです。すべてのフリップフロップが同じ立ち上がりでビットを記憶するので、レジスタが古い数の半分と新しい数の半分を混ぜて持つことはありません。最近の<Term def={GLOSSARY.core}>コア</Term>には、プログラムから名前で使えるレジスタが数十個あり、内部にはさらに数百個の隠れたレジスタがあります。
            </>
          }
          fr={
            <>
              Un <strong>registre</strong> est une rangée de bascules, en général 8, 32 ou 64, qui partagent un même fil
              d’horloge. Elles stockent toutes leur bit au même front montant, si bien que le registre ne contient jamais une
              moitié d’ancien nombre et une moitié de nouveau. Un <Term def={GLOSSARY.core}>cœur</Term> moderne possède quelques
              dizaines de registres que les programmes peuvent nommer, et des centaines d’autres cachés à l’intérieur.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each bit also has a small <Term def={GLOSSARY.selector}>selector</Term> called a <strong>multiplexer</strong>, and one WRITE wire controls all
              of them. When WRITE is 1, each one passes its input bit to the flip-flop. When WRITE is 0, it passes the flip-flop's own Q back, so a tick stores the
              same bit again.
            </>
          }
          ja={
            <>
              さらに、各ビットには<strong>マルチプレクサ</strong>
              という小さな<Term def={GLOSSARY.selector}>セレクタ</Term>がついていて、1本のWRITE線がすべてのセレクタを切り替えます。WRITEが1のとき、セレクタは入力ビットをフリップフロップへ通します。WRITEが0のときはフリップフロップ自身のQを戻すので、ティックが来ても同じビットがもう一度記憶されるだけです。
            </>
          }
          fr={
            <>
              Chaque bit possède aussi un petit <Term def={GLOSSARY.selector}>sélecteur</Term> appelé <strong>multiplexeur</strong>,
              et un seul fil WRITE les commande tous. Quand WRITE vaut 1, chacun transmet son bit d’entrée à la bascule. Quand
              WRITE vaut 0, il renvoie le Q de la bascule elle-même, si bien qu’un tic stocke de nouveau le même bit.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The registers A, B, PC, and IR in the next lesson are built like this. At each tick, the{" "}
              <Term def={GLOSSARY.controlUnit}>control unit</Term> turns on WRITE only for the register it wants to
              write.
            </>
          }
          ja={
            <>
              次のレッスンに出てくるレジスタA、B、PC、IRも、このしくみでできています。<Term def={GLOSSARY.controlUnit}>制御装置</Term>はティックごとに、書き込みたいレジスタだけWRITEを1にします。
            </>
          }
          fr={
            <>
              Les registres A, B, PC et IR de la leçon suivante sont construits ainsi. À chaque tic, l’
              <Term def={GLOSSARY.controlUnit}>unité de contrôle</Term> n’active WRITE que pour le registre dans lequel elle veut
              écrire.
            </>
          }
        />
      </p>
      <Register />
      <RealPhotos ids={["ls273-register-chip"]} />

      <h2>
        <T en="The memory hierarchy" ja="メモリ階層" fr="La hiérarchie mémoire" />
      </h2>
      <p>
        <T
          en={
            <>
              Registers are the fastest memory, but a program can use only a few dozen of them. The programs on a computer need billions of bytes in total,
              where one byte is 8 bits. So computers use layers of memory: small and fast close to the core, big and slow
              farther away. Main memory is called <strong>RAM</strong>. The small, fast layers between the core and RAM
              are called <strong>caches</strong>, named L1, L2, and L3 from nearest to farthest. The time to get a value is counted in clock <strong>cycles</strong>,
              and one cycle is one tick of the clock.
            </>
          }
          ja={
            <>
              レジスタはいちばん速いメモリですが、プログラムが使えるのは数十個だけです。コンピュータで動くプログラムを合わせると、何十億バイト（1バイトは8ビット）ものメモリが必要です。そこでコンピュータは、メモリを何層にも重ねて使います。コアの近くには小さくて速いメモリを、遠くには大きくて遅いメモリを置きます。メインメモリは
              <strong>RAM</strong>と呼ばれます。コアとRAMの間にある、小さくて速い層は<strong>キャッシュ</strong>
              と呼ばれます。キャッシュは、コアに近い順にL1、L2、L3と呼びます。値を取ってくるまでの時間は、クロックの<strong>サイクル</strong>数で数えます。1サイクルは、クロックの1ティックぶんの時間です。
            </>
          }
          fr={
            <>
              Les registres sont la mémoire la plus rapide, mais un programme ne peut en utiliser que quelques dizaines. Or les
              programmes d’un ordinateur ont besoin, au total, de milliards d’octets, un octet valant 8 bits. Les ordinateurs
              empilent donc plusieurs couches de mémoire : petites et rapides près du cœur, grandes et lentes plus loin. La
              mémoire principale s’appelle la <strong>RAM</strong>. Les petites couches rapides entre le cœur et la RAM sont les{" "}
              <strong>caches</strong>, nommés L1, L2 et L3, du plus proche au plus lointain. Le temps pour obtenir une valeur se
              compte en <strong>cycles</strong> d’horloge, un cycle étant un tic de l’horloge.
            </>
          }
        />
      </p>
      <FetchRace />
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Picture yourself doing homework. A register is a note already on your desk. L1 is your desk drawer, L2
                the bookshelf, L3 the storeroom down the hall. RAM is a trip to the library across town. The{" "}
                <Term def={GLOSSARY.ssd}>SSD</Term> is like
                ordering a book from a library in another city. If grabbing the note takes 1 second, the trip across
                town takes about 5 minutes, and the book from another city takes more than a day.
              </>
            }
            ja={
              <>
                宿題をしているところを想像してください。レジスタは、もう机の上にあるメモです。L1は机の引き出し、L2は本棚、L3は廊下の先の物置です。RAMは、町の反対側にある図書館まで出かけるようなものです。<Term def={GLOSSARY.ssd}>SSD</Term>は、別の町の図書館から本を取り寄せるようなものです。机のメモを手に取るのに1秒かかるとすると、町の反対側までは約5分、別の町からの本は1日以上かかります。
              </>
            }
            fr={
              <>
                Imaginez que vous faites vos devoirs. Un registre, c’est une note déjà posée sur votre bureau. L1 est le tiroir du
                bureau, L2 l’étagère, L3 la réserve au bout du couloir. La RAM, c’est un trajet jusqu’à la bibliothèque à l’autre
                bout de la ville. Le <Term def={GLOSSARY.ssd}>SSD</Term>, c’est comme commander un livre à la bibliothèque d’une
                autre ville. Si attraper la note prend 1 seconde, le trajet à travers la ville prend environ 5 minutes, et le livre
                venu d’une autre ville plus d’une journée.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Why caches work" ja="キャッシュが役に立つわけ" fr="Pourquoi les caches fonctionnent" />
      </h2>
      <p>
        <T
          en={
            <>
              When the CPU reads a value from RAM, it also keeps a copy in the cache. If the program asks for the same
              value again soon, the cache returns the copy in a few cycles. That is a <strong>cache hit</strong>. If the
              value isn't in the cache, the CPU has to wait for RAM. That is a <strong>cache miss</strong>. Programs
              reuse the same data all the time, for example in a loop that goes over the same list again and again. So
              most reads end up as hits.
            </>
          }
          ja={
            <>
              CPUはRAMから値を読み込むと、そのコピーをキャッシュにも置いておきます。プログラムがすぐにまた同じ値を求めたら、キャッシュが数サイクルでコピーを返します。これが
              <strong>キャッシュヒット</strong>
              です。キャッシュになければ、CPUはRAMを待つしかありません。これが<strong>キャッシュミス</strong>
              です。プログラムは同じデータを何度も使います。たとえば、同じリストをくり返し処理するループがそうです。そのため、ほとんどの読み込みはヒットになります。
            </>
          }
          fr={
            <>
              Quand le processeur lit une valeur dans la RAM, il en garde aussi une copie dans le cache. Si le programme redemande
              bientôt la même valeur, le cache renvoie la copie en quelques cycles. C’est un <strong>succès de cache</strong>{" "}
              (cache hit). Si la valeur n’est pas dans le cache, le processeur doit attendre la RAM. C’est un{" "}
              <strong>défaut de cache</strong> (cache miss). Les programmes réutilisent sans cesse les mêmes données, par exemple
              dans une boucle qui parcourt la même liste encore et encore. La plupart des lectures finissent donc en succès.
            </>
          }
        />
      </p>
      <CacheDemo />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                In real programs, the L1 cache already has what the CPU asks for more than 95% of the time. When the
                cache is full, the usual rule is to throw out whatever was used longest ago, as in the demo above.
              </>
            }
            ja={
              <>
                実際のプログラムでは、CPUが求めるデータの95%以上が、すでにL1キャッシュに入っています。キャッシュがいっぱいになったときは、上のデモと同じように、いちばん長く使われていないものを捨てるのがふつうのやり方です。
              </>
            }
            fr={
              <>
                Dans les vrais programmes, le cache L1 contient déjà ce que demande le processeur plus de 95 % du temps. Quand le
                cache est plein, la règle habituelle consiste à jeter ce qui a servi il y a le plus longtemps, comme dans la démo
                ci-dessus.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["zen4-die-cache"]} />
    </MotionConfig>
  );
}
