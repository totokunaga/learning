import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { BinaryCounter } from "./adder/BinaryCounter";
import { HalfAdder } from "./adder/HalfAdder";
import { RippleAdder } from "./adder/RippleAdder";

export default function AdderLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A wire can only be on or off, so a computer writes every number with just two digits, 1 and 0. That's
              called <strong>binary</strong>. It works like the decimal numbers you know. The difference is that each
              column is worth <em>double</em> the one to its right instead of ten times as much: 1, 2, 4, 8, and so on.
            </>
          }
          ja={
            <>
              配線はONかOFFのどちらかにしかなれません。そこでコンピュータは、すべての数を1と0の2種類の数字だけで書きます。これを
              <strong>2進数</strong>
              と呼びます。しくみは、ふだん使っている10進数と同じです。違うのは、どの桁の位の値も、右隣の桁の10倍ではなく
              <em>2倍</em>になることです。右から順に1、2、4、8…と増えていきます。
            </>
          }
          fr={
            <>
              Un fil ne peut être qu’allumé ou éteint. Un ordinateur écrit donc chaque nombre avec deux
              chiffres seulement, 1 et 0. C’est le <strong>binaire</strong>. Il marche comme les nombres
              décimaux que vous connaissez. La seule différence : chaque colonne vaut le <em>double</em> de
              celle de droite, et non dix fois plus. Les valeurs sont donc 1, 2, 4, 8, et ainsi de suite.
            </>
          }
        />
      </p>

      <h2>
        <T en="Counting with bits" ja="ビットで数える" fr="Compter avec des bits" />
      </h2>
      <p>
        <T
          en={
            <>
              To read a binary number, add up the place values of the columns that hold a 1. For example,{" "}
              <code>1010</code> is 8 + 2 = 10. Each digit is one bit, the same 0 or 1 that a wire carried in the electric signals lesson.
            </>
          }
          ja={
            <>
              2進数を読むには、1が入っている桁の位の値を足します。たとえば<code>1010</code>は 8 + 2 = 10
              です。1つひとつの桁が1ビットで、電気信号のレッスンで配線が運んでいた0や1と同じものです。
            </>
          }
          fr={
            <>
              Pour lire un nombre binaire, additionnez les valeurs de position des colonnes qui contiennent un
              1. Par exemple, <code>1010</code> vaut 8 + 2 = 10. Chaque chiffre est un bit : le même 0 ou 1
              qu’un fil transportait dans la leçon sur les signaux électriques.
            </>
          }
        />
      </p>
      <BinaryCounter />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                In binary, <strong>1 + 1 = 10</strong>. That's not ten. It means "one 2 and no 1s", which is two. As with
                9 + 1 in decimal, the column fills up, so you write 0 and <em>carry</em> 1 into the next column.
              </>
            }
            ja={
              <>
                2進数では<strong>1 + 1 = 10</strong>
                です。これは「じゅう」ではありません。「2が1つ、1が0個」という意味で、つまり2のことです。10進数の 9 + 1
                と同じように、その桁がいっぱいになるので、0を書いて次の桁へ1を<em>繰り上げ</em>ます。
              </>
            }
            fr={
              <>
                En binaire, <strong>1 + 1 = 10</strong>. Ce n’est pas dix. Cela veut dire « un 2 et aucun 1 »,
                c’est-à-dire deux. Comme pour 9 + 1 en décimal, la colonne est pleine : vous écrivez 0 et vous
                faites une <em>retenue</em> de 1 dans la colonne suivante.
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["odometer-rollover"]} />

      <h2>
        <T en="Adding two bits" ja="1ビットどうしの足し算" fr="Additionner deux bits" />
      </h2>
      <p>
        <T
          en={
            <>
              Adding two single bits gives two answers: a <strong>sum</strong> bit for this column and a{" "}
              <strong>carry</strong> bit for the next. Look at the truth table below. The sum is 1 only when the inputs{" "}
              <em>differ</em>. That's XOR. The carry is 1 only when <em>both</em> inputs are 1. That's AND. With two
              gates from the last lesson, we can add. This pair of gates is called a <strong>half adder</strong>.
            </>
          }
          ja={
            <>
              1ビットどうしを足すと、答えが2つ出てきます。この桁に書く<strong>和</strong>のビットと、次の桁へ送る
              <strong>繰り上がり（キャリー）</strong>
              のビットです。下の真理値表を見てください。和が1になるのは、入力が<em>異なる</em>
              ときだけです。これはXORです。繰り上がりが1になるのは、入力が<em>両方とも</em>
              1のときだけです。これはANDです。前のレッスンのゲートを2つ使えば、足し算ができます。この2つのゲートの組を
              <strong>半加算器</strong>と呼びます。
            </>
          }
          fr={
            <>
              L’addition de deux bits donne deux réponses : un bit de <strong>somme</strong> pour cette
              colonne et un bit de <strong>retenue</strong> pour la suivante. Regardez la table de vérité
              ci-dessous. La somme vaut 1 seulement quand les entrées sont <em>différentes</em>. C’est XOR. La
              retenue vaut 1 seulement quand les <em>deux</em> entrées valent 1. C’est AND. Avec deux portes
              de la leçon précédente, on peut donc additionner. Cette paire de portes s’appelle
              un <strong>demi-additionneur</strong>.
            </>
          }
        />
      </p>
      <HalfAdder />

      <h2>
        <T en="Adding numbers with many bits" ja="何桁もある数の足し算" fr="Additionner des nombres de plusieurs bits" />
      </h2>
      <p>
        <T
          en={
            <>
              Every column except the rightmost one has a third bit to add, the carry coming in from the column on its
              right. A circuit that adds three bits is called a <strong>full adder</strong>, and it's two half adders
              plus an OR gate. The first half adder adds A and B. The second adds that sum to the carry coming in from the right. An OR gate merges the carries of the two half adders. Why is OR enough? If the first half adder carries, its sum is 0,
              so the second one cannot carry too.
            </>
          }
          ja={
            <>
              いちばん右以外の桁には、足すビットがもう1つあります。右隣の桁から送られてくる繰り上がりです。3つのビットを足す回路を
              <strong>全加算器</strong>
              と呼びます。全加算器は、上の半加算器2つとORゲート1つでできています。1つ目の半加算器がAとBを足し、2つ目がその和に右隣の桁からの繰り上がりを足します。2つの半加算器の繰り上がりは、ORゲートで1つにまとめます。なぜORでよいのでしょう。1つ目の半加算器が繰り上がるとき、その和は0なので、2つ目が同時に繰り上がることはないからです。
            </>
          }
          fr={
            <>
              Chaque colonne, sauf celle de droite, a un troisième bit à additionner : la retenue qui arrive
              de la colonne de droite. Un circuit qui additionne trois bits s’appelle un <strong>additionneur
              complet</strong>. Il est fait de deux demi-additionneurs et d’une porte OR. Le premier
              demi-additionneur additionne A et B. Le second ajoute à cette somme la retenue venue de droite.
              La porte OR réunit les retenues des deux demi-additionneurs. Pourquoi un OR suffit-il ? Si le
              premier demi-additionneur produit une retenue, sa somme vaut 0, donc le second ne peut pas en
              produire une aussi.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Line up four full adders and you can add 4-bit numbers. Each column passes its carry to the column on its
              left. The carry moves from right to left like a ripple, so this design is called a{" "}
              <strong>ripple-carry adder</strong>.
            </>
          }
          ja={
            <>
              全加算器を4つ並べると、4ビットの数を足せます。各桁は、自分の繰り上がりを左隣の桁へ渡します。繰り上がりが右から左へさざ波（リップル）のように伝わっていくので、この設計を
              <strong>リップルキャリー加算器</strong>と呼びます。
            </>
          }
          fr={
            <>
              Alignez quatre additionneurs complets et vous pouvez additionner des nombres de 4 bits. Chaque
              colonne passe sa retenue à la colonne de gauche. La retenue se propage de droite à gauche comme
              une onde, d’où le nom d’<strong>additionneur à propagation de retenue</strong>.
            </>
          }
        />
      </p>
      <RippleAdder />
      <RealPhotos ids={["adder-chip-7483"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Real CPUs add 64-bit numbers, which go up to about 18 quintillion. They use extra shortcut circuits so
                they don't have to wait for the carry to ripple across all 64 columns.{" "}
                <Term def={GLOSSARY.overflow}>Overflow</Term> is still a real risk, though. In
                2014 the view counter on "Gangnam Style" was closing in on 2,147,483,647. The counter had 32 bits, and one
                of them was set aside for a minus sign, so that was the biggest number it could hold. YouTube switched to
                a 64-bit counter before the count went past it.
              </>
            }
            ja={
              <>
                本物のCPUは64ビットの数を足します。64ビットで表せる数は、約1800京（1京は1兆の1万倍）までです。繰り上がりが64桁すべてを伝わるのを待たずにすむよう、近道をする回路も追加されています。それでも<Term def={GLOSSARY.overflow}>オーバーフロー</Term>は現実の問題です。2014年、「江南スタイル（Gangnam
                Style）」の再生回数が2,147,483,647に近づきました。このカウンタは32ビットで、そのうち1ビットはマイナスの符号用でした。そのため、2,147,483,647が表せるいちばん大きな数でした。YouTubeは、再生回数がこの数を超える前に、64ビットのカウンタに切り替えました。
              </>
            }
            fr={
              <>
                Les vrais processeurs additionnent des nombres de 64 bits, qui vont jusqu’à environ 18
                milliards de milliards. Ils ont des circuits raccourcis en plus, pour ne pas attendre que la
                retenue traverse les 64 colonnes. Le <Term def={GLOSSARY.overflow}>dépassement</Term> reste
                pourtant un vrai risque. En 2014, le compteur de vues de « Gangnam Style » approchait
                2 147 483 647. Ce compteur avait 32 bits, dont un réservé au signe moins : c’était donc le plus
                grand nombre qu’il pouvait contenir. YouTube est passé à un compteur de 64 bits avant que les
                vues ne dépassent ce nombre.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
