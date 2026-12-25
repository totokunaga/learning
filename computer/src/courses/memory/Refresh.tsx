import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { DramVsSram } from "./refresh/DramVsSram";
import { FadingBits } from "./refresh/FadingBits";
import "./Refresh.css";

export default function RefreshLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In the last lesson, a cell kept its charge while the word line was off. But even with the transistor off,
              charge <strong>leaks</strong> out of the capacitor a little at a time. It leaks because the transistor never
              shuts off completely and no insulator is perfect. Leave a 1 alone long enough and its
              charge drops below half. Then the sense amplifier reads it as 0.
            </>
          }
          ja={
            <>
              前のレッスンでは、ワード線がOFFの間、セルは電荷を保っていました。ところが、トランジスタがOFFのときでも、電荷は少しずつコンデンサから
              <strong>漏れ</strong>
              ていきます。トランジスタは完全には電流を止められず、電気を通さないはずの絶縁体も完ぺきではないからです。1をそのまま長く放っておくと、電荷が半分より下がります。するとセンスアンプは、それを0と読んでしまいます。
            </>
          }
          fr={
            <>
              Dans la leçon précédente, une cellule gardait sa charge tant que la ligne de mot était éteinte. Mais même quand le
              transistor est éteint, la charge <strong>fuit</strong> hors du condensateur, petit à petit. Elle fuit parce que le
              transistor ne s’éteint jamais complètement et qu’aucun isolant n’est parfait. Laissez un 1 assez longtemps sans y
              toucher, et sa charge passe sous la moitié. L’amplificateur de lecture le lit alors comme un 0.
            </>
          }
        />
      </p>

      <h2>
        <T en="Refresh puts the charge back" ja="リフレッシュで電荷を戻す" fr="Le rafraîchissement remet la charge" />
      </h2>
      <p>
        <T
          en={
            <>
              The fix is called <strong>refresh</strong>. The <Term def={GLOSSARY.memoryController}>memory controller</Term> sends each chip refresh commands again and
              again. Each command refreshes a few rows. Refreshing a row works like the read in the last lesson. The chip
              opens the row, the sense amplifiers detect each bit, and they write it back at full charge. No data leaves
              the chip. This constant refreshing is why DRAM is called <em>dynamic</em> RAM.
            </>
          }
          ja={
            <>
              この問題を解決するのが<strong>リフレッシュ</strong>
              です。<Term def={GLOSSARY.memoryController}>メモリコントローラ</Term>は、各チップにリフレッシュのコマンドをくり返し送ります。1回のコマンドで、何行かをリフレッシュします。行のリフレッシュは、前のレッスンの読み出しと同じしくみです。チップが行を開き、センスアンプが各ビットを検出し、満タンの電荷で書き戻します。データはチップの外に出ません。このように絶えずリフレッシュし続けることから、DRAMは
              <em>ダイナミック</em>RAM、つまり「動的な」RAMと呼ばれます。
            </>
          }
          fr={
            <>
              La solution s’appelle le <strong>rafraîchissement</strong>. Le{" "}
              <Term def={GLOSSARY.memoryController}>contrôleur mémoire</Term> envoie sans cesse des commandes de rafraîchissement à
              chaque puce. Chaque commande rafraîchit quelques rangées. Rafraîchir une rangée se passe comme la lecture de la leçon
              précédente. La puce ouvre la rangée, les amplificateurs de lecture détectent chaque bit, puis ils le réécrivent à
              pleine charge. Aucune donnée ne sort de la puce. C’est ce rafraîchissement permanent qui vaut à la DRAM son nom de RAM{" "}
              <em>dynamique</em>.
            </>
          }
        />
      </p>
      <FadingBits />
      <RealPhotos ids={["dram-die-1mbit"]} />
      <p>
        <T
          en={
            <>
              Refresh only helps if it happens in time. Once a cell's charge falls below half, refresh reads the wrong bit
              and writes the wrong bit back at full charge. Most cells hold their charge far longer than they need to. A
              few weak cells do not, and the rule has to protect every cell. So the <Term def={GLOSSARY.ddr}>DDR4</Term> standard requires a
              refresh of every row at least once every 64 ms. DDR5 cuts that to 32 ms. Charge leaks faster in a hot chip,
              so above 85 °C both standards cut the time in half again.
            </>
          }
          ja={
            <>
              リフレッシュは、間に合わなければ役に立ちません。セルの電荷が半分より下がってしまうと、リフレッシュはまちがったビットを読み、まちがったビットを満タンで書き戻します。ほとんどのセルは必要よりずっと長く電荷を保てますが、少数の弱いセルはそうではありません。リフレッシュの決まりは、いちばん弱いセルに合わせる必要があります。そこで<Term def={GLOSSARY.ddr}>DDR4</Term>の規格では、すべての行を少なくとも64
              msに1回リフレッシュすると決められています。DDR5では32
              msに縮まりました。熱いチップでは電荷が速く漏れるので、85 °Cを超えると、どちらの規格でもさらに半分の時間になります。
            </>
          }
          fr={
            <>
              Le rafraîchissement n’aide que s’il arrive à temps. Une fois que la charge d’une cellule est passée sous la moitié, le
              rafraîchissement lit le mauvais bit et réécrit ce mauvais bit à pleine charge. La plupart des cellules gardent leur
              charge bien plus longtemps que nécessaire. Quelques cellules faibles n’y arrivent pas, et la règle doit protéger toutes
              les cellules. La norme <Term def={GLOSSARY.ddr}>DDR4</Term> impose donc de rafraîchir chaque rangée au moins une fois
              toutes les 64 ms. La DDR5 réduit ce délai à 32 ms. La charge fuit plus vite dans une puce chaude : au-dessus de
              85 °C, les deux normes divisent encore ce délai par deux.
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Leaking is slow, not instant. In 2008, a team at Princeton University showed that RAM keeps much of its
                data for seconds to minutes after the power goes off. Chilled chips keep it even longer. The team used this
                to recover disk <Term def={GLOSSARY.encryptionKey}>encryption keys</Term> from a computer's memory. This attack is called a{" "}
                <strong>cold boot attack</strong>.
              </>
            }
            ja={
              <>
                電荷の漏れはゆっくりで、一瞬で消えるわけではありません。2008年に、プリンストン大学の研究チームが、電源を切ってもRAMのデータの多くが数秒から数分は残ることを示しました。チップを冷やせば、もっと長く残ります。研究チームはこれを使って、コンピュータのメモリからディスク<Term def={GLOSSARY.encryptionKey}>暗号化の鍵</Term>を取り出しました。この方法を
                <strong>コールドブート攻撃</strong>と呼びます。
              </>
            }
            fr={
              <>
                La fuite est lente, pas instantanée. En 2008, une équipe de l’université de Princeton a montré que la RAM garde une
                grande partie de ses données pendant des secondes, voire des minutes, après la coupure du courant. Refroidies, les
                puces les gardent encore plus longtemps. L’équipe s’en est servie pour récupérer des{" "}
                <Term def={GLOSSARY.encryptionKey}>clés de chiffrement</Term> de disque dans la mémoire d’un ordinateur. Cette
                attaque s’appelle une <strong>attaque par démarrage à froid</strong> (cold boot attack).
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="SRAM needs no refresh" ja="リフレッシュのいらないSRAM" fr="La SRAM n’a pas besoin de rafraîchissement" />
      </h2>
      <p>
        <T
          en={
            <>
              The caches inside a CPU use a different kind of memory called <strong>SRAM</strong>, short for static RAM.
              An SRAM cell has no capacitor. It is a latch, like the loop in the CPU part's "How memory remembers bits"
              lesson. Here the loop is two NOT gates, each one's output wired to the other's input. While the power is on,
              the loop holds its bit with no refresh. Without power, SRAM loses its bits within moments, and DRAM within
              seconds to minutes.
            </>
          }
          ja={
            <>
              CPUの中のキャッシュには、<strong>SRAM</strong>
              （スタティックRAM）という別の種類のメモリが使われています。SRAMのセルにはコンデンサがありません。「CPUのしくみ」の「メモリがビットを覚えるしくみ」のレッスンで見たループと同じ、ラッチの一種です。ここでは、2個のNOTゲートの出力を、それぞれもう片方の入力につないでループにしています。電源が入っている間は、リフレッシュしなくてもビットを保ち続けます。電源がなければ、SRAMはたいていすぐにビットを失います。DRAMは、数秒から数分で消えます。
            </>
          }
          fr={
            <>
              Les caches à l’intérieur d’un processeur utilisent un autre type de mémoire, la <strong>SRAM</strong>, pour RAM
              statique. Une cellule SRAM n’a pas de condensateur. C’est un verrou, comme la boucle de la leçon « Comment la mémoire
              retient les bits » de la partie « Au cœur du processeur ». Ici, la boucle est faite de deux portes NOT, la sortie de
              chacune reliée à l’entrée de l’autre. Tant que le courant est là, la boucle garde son bit sans aucun rafraîchissement.
              Sans courant, la SRAM perd ses bits en quelques instants, et la DRAM en quelques secondes à quelques minutes.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In the diagram below, Q is the bit the cell holds. Q̄, said "Q bar", means NOT Q, the opposite value on
              the other side of the loop. Each NOT gate is two transistors, as in the CPU part's "Logic gates" lesson,
              so the loop uses four. Two more connect it to the two bit lines, one for Q and one for Q̄, for six in
              all.
            </>
          }
          ja={
            <>
              下の図のQは、セルが持っているビットです。Q̄（「Qバー」と読みます）はNOT Q、つまりループの反対側にある逆の値です。「CPUのしくみ」の「論理ゲート」のレッスンで見たように、NOTゲートはトランジスタ2個でできているので、ループには4個使います。さらに2個がループを2本のビット線（Q用とQ̄用の1本ずつ）につなぐので、全部で6個です。
            </>
          }
          fr={
            <>
              Dans le schéma ci-dessous, Q est le bit que garde la cellule. Q̄, qui se lit « Q barre », signifie NOT Q : c’est la
              valeur opposée, de l’autre côté de la boucle. Chaque porte NOT compte deux transistors, comme dans la leçon « Les
              portes logiques » de la partie « Au cœur du processeur », donc la boucle en utilise quatre. Deux autres la relient aux
              deux lignes de bit, l’une pour Q et l’autre pour Q̄, soit six en tout.
            </>
          }
        />
      </p>
      <DramVsSram />
      <p>
        <T
          en={
            <>
              So why not use SRAM for everything? Six transistors take many times more space than one transistor and one
              capacitor, so SRAM costs much more per bit. A computer keeps megabytes of fast SRAM as cache next to its
              cores, and gigabytes of cheaper DRAM as main memory. In the AMD Ryzen 5 7600 die photo from the CPU part's
              "How memory remembers bits" lesson, the evenly striped blocks between the cores are 32 MB of SRAM, used as L3 cache.
            </>
          }
          ja={
            <>
              では、なぜ全部をSRAMにしないのでしょう？
              トランジスタ6個は、トランジスタ1個とコンデンサ1個より何倍も場所をとるので、SRAMは1ビットあたりの値段がずっと高くなります。そこでコンピュータは、コアのすぐそばに速いSRAMをメガバイト単位でキャッシュとして置き、メインメモリには安いDRAMをギガバイト単位で使います。「CPUのしくみ」の「メモリがビットを覚えるしくみ」のレッスンにあるAMD Ryzen 5 7600のダイの写真では、コアにはさまれた、均一なしま模様のブロックが、32 MBのSRAMでできたL3キャッシュです。
            </>
          }
          fr={
            <>
              Alors pourquoi ne pas tout faire en SRAM ? Six transistors prennent plusieurs fois plus de place qu’un transistor et un
              condensateur, donc la SRAM coûte beaucoup plus cher par bit. Un ordinateur garde quelques mégaoctets de SRAM rapide
              comme cache, près de ses cœurs, et des gigaoctets de DRAM moins chère comme mémoire principale. Sur la photo du die de
              l’AMD Ryzen 5 7600 montrée dans cette même leçon « Comment la mémoire retient les bits », les blocs aux rayures
              régulières entre les cœurs sont 32 MB de SRAM, qui servent de cache L3.
            </>
          }
        />
      </p>
      <RealPhotos ids={["sram-probes"]} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Refresh costs time. While a <Term def={GLOSSARY.bank}>bank</Term> refreshes its rows, the CPU cannot read or write that bank. Memory
                controllers try to schedule refresh for moments when the CPU is not waiting.
              </>
            }
            ja={
              <>
                リフレッシュには時間がかかります。<Term def={GLOSSARY.bank}>バンク</Term>が行をリフレッシュしている間、CPUはそのバンクを読み書きできません。メモリコントローラは、CPUが待っていないときにリフレッシュを入れるよう工夫しています。
              </>
            }
            fr={
              <>
                Le rafraîchissement coûte du temps. Pendant qu’un <Term def={GLOSSARY.bank}>banc</Term> rafraîchit ses rangées, le
                processeur ne peut ni lire ni écrire dans ce banc. Les contrôleurs mémoire essaient donc de placer les
                rafraîchissements aux moments où le processeur n’attend rien.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
