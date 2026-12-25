import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { TypeSizes } from "./bytes/TypeSizes";
import { WriteNumber } from "./bytes/WriteNumber";
import { WriteText } from "./bytes/WriteText";
import "./Bytes.css";

export default function BytesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In the toy chip, each address picked one bit. Real memory gives each address a whole byte,
              like each RAM box of the CPU part's toy CPU. As the bus demo showed, each chip on a stick hands over 8 bits at a time, never just one. The CPU, too, numbers memory by the byte, not the bit. Even when it asks for one
              byte, the cache fetches the whole 64-byte line that holds it, as the last lesson showed, and the CPU picks
              that byte out of the line. So how do numbers and text fit into a line of bytes?
            </>
          }
          ja={
            <>
              おもちゃのチップでは、アドレス1つで1ビットを選びました。本物のメモリでは、「CPUのしくみ」に出てきたおもちゃのCPUのRAMの箱と同じように、アドレス1つに1バイトがまるごと割り当てられています。前のレッスンのバスのデモで見たように、スティックのチップは、いつも8ビットずつまとめて渡します。1ビットだけを渡すことはありません。CPUも、メモリにビットではなくバイトごとに番号をつけます。1バイトを読むときも、前のレッスンで見たように、キャッシュはそのバイトを含む64バイトのラインをまるごと読み、CPUがその中から1バイトを取り出します。では、数や文字列は、バイトの並びにどう収まるのでしょう？
            </>
          }
          fr={
            <>
              Dans la puce jouet, chaque adresse choisissait un bit. La vraie mémoire donne à chaque adresse un octet entier, comme
              chaque case de RAM du processeur jouet de la partie « Au cœur du processeur ». Comme l’a montré la démo du bus, chaque
              puce d’une barrette livre 8 bits à la fois, jamais un seul. Le processeur, lui aussi, numérote la mémoire octet par
              octet, et non bit par bit. Même quand il demande un seul octet, le cache va chercher toute la ligne de 64 octets qui
              le contient, comme l’a montré la leçon précédente, et le processeur prend cet octet dans la ligne. Alors, comment des
              nombres et du texte tiennent-ils dans une suite d’octets ?
            </>
          }
        />
      </p>

      <h2>
        <T en="One byte per address" ja="アドレス1つに1バイト" fr="Un octet par adresse" />
      </h2>
      <p>
        <T
          en={
            <>
              Memory is one long list of bytes numbered 0, 1, 2, and so on. A byte's number is its address. A byte holds a number from 0 to 255. Programmers usually write bytes in <strong>hexadecimal</strong>, or
              base 16. Its digits are 0 to 9 and then A to F, so A is 10 and F is 15. The 0x in front marks a number as
              hex. One hex digit stands for exactly 4 bits, 0000 to 1111. So two hex digits make one byte. For example,
              0x41 is 4 × 16 + 1 = 65, and 0xFF is 15 × 16 + 15 = 255.
            </>
          }
          ja={
            <>
              メモリは0、1、2と番号のついたバイトの長い並びです。その番号がバイトのアドレスです。1バイトには、0から255までの数が入ります。プログラマはふつう、バイトを<strong>16進数</strong>
              で書きます。16進数では、数字が0から9まで進んだあと、AからFが続きます。Aは10、Fは15です。前につける0xは、16進数だという印です。16進数の1けたは、ちょうど4ビット（0000〜1111）を表します。だから2けたで1バイトです。たとえば、0x41は4 × 16 + 1 = 65、0xFFは15 × 16 + 15 = 255です。
            </>
          }
          fr={
            <>
              La mémoire est une longue liste d’octets numérotés 0, 1, 2, et ainsi de suite. Le numéro d’un octet est son adresse.
              Un octet contient un nombre de 0 à 255. Les programmeurs écrivent généralement les octets en{" "}
              <strong>hexadécimal</strong>, c’est-à-dire en base 16. Ses chiffres vont de 0 à 9, puis de A à F : A vaut 10 et F vaut
              15. Le préfixe 0x indique qu’un nombre est écrit en hexadécimal. Un chiffre hexadécimal représente exactement 4 bits,
              de 0000 à 1111. Deux chiffres hexadécimaux font donc un octet. Par exemple, 0x41 vaut 4 × 16 + 1 = 65, et 0xFF vaut
              15 × 16 + 15 = 255.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An <Term def={GLOSSARY.int}>int</Term> in <Term def={GLOSSARY.cLanguage}>C</Term> takes 4 bytes, and the CPU stores them at 4 neighboring addresses. But which byte goes first?
              A <strong>little-endian</strong> CPU puts the lowest byte, the one worth the least, at the lowest
              address. A <strong>big-endian</strong> CPU puts the highest byte there instead. <Term def={GLOSSARY.x86}>x86</Term> and most <Term def={GLOSSARY.arm}>ARM</Term> CPUs are
              little-endian. The demo below uses an <code>unsigned int</code>, an int with no minus sign. Its 4 bytes
              hold 0 to 4294967295.
            </>
          }
          ja={
            <>
              <Term def={GLOSSARY.cLanguage}>C言語</Term>の<Term def={GLOSSARY.int}>int</Term>は4バイトで、CPUはそれをとなり合った4つのアドレスに書き込みます。では、どのバイトが先頭に来るのでしょう？
              <strong>リトルエンディアン</strong>
              のCPUは、いちばん下の位のバイトを、いちばん小さいアドレスに置きます。
              <strong>ビッグエンディアン</strong>
              のCPUは、そこにいちばん上の位のバイトを置きます。<Term def={GLOSSARY.x86}>x86</Term>やほとんどの<Term def={GLOSSARY.arm}>ARM</Term>のCPUは、リトルエンディアンです。下のデモでは、マイナスのない int である <code>unsigned int</code> を使います。4バイトで0から4294967295までの数が入ります。
            </>
          }
          fr={
            <>
              Un <Term def={GLOSSARY.int}>int</Term> en <Term def={GLOSSARY.cLanguage}>C</Term> occupe 4 octets, que le processeur
              stocke à 4 adresses voisines. Mais quel octet vient en premier ? Un processeur <strong>petit-boutiste</strong>{" "}
              (little-endian) place l’octet de poids faible, celui qui vaut le moins, à l’adresse la plus basse. Un processeur{" "}
              <strong>gros-boutiste</strong> (big-endian) y place au contraire l’octet de poids fort. Les processeurs{" "}
              <Term def={GLOSSARY.x86}>x86</Term> et la plupart des processeurs <Term def={GLOSSARY.arm}>ARM</Term> sont
              petit-boutistes. La démo ci-dessous utilise un <code>unsigned int</code>, un int sans signe moins. Ses 4 octets
              contiennent de 0 à 4 294 967 295.
            </>
          }
        />
      </p>
      <WriteNumber />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The names come from <em>Gulliver's Travels</em>, a novel from 1726. In it, two nations go to war over
                which end of a boiled egg to crack first. The computer scientist Danny Cohen borrowed the names in 1980.
                Internet protocols put numbers in big-endian order, so a little-endian computer has to swap the bytes when it
                reads a number from a <Term def={GLOSSARY.packetHeader}>packet header</Term>.
              </>
            }
            ja={
              <>
                この名前は、1726年の小説『ガリバー旅行記』から来ています。物語の中では、ゆで卵をどちらの端から割るかで、2つの国が戦争をします。1980年に、コンピュータ科学者のダニー・コーエンがこの名前を借りました。インターネットの通信プロトコルでは、数をビッグエンディアンの順番で並べます。そのためリトルエンディアンのコンピュータは、<Term def={GLOSSARY.packetHeader}>パケットのヘッダ</Term>から数を読むとき、バイトを入れかえなければなりません。
              </>
            }
            fr={
              <>
                Ces noms viennent des <em>Voyages de Gulliver</em>, un roman de 1726. Deux nations y entrent en guerre pour savoir par
                quel bout il faut casser un œuf à la coque. L’informaticien Danny Cohen a repris ces noms en 1980. Les protocoles
                d’Internet écrivent les nombres dans l’ordre gros-boutiste, donc un ordinateur petit-boutiste doit inverser les
                octets quand il lit un nombre dans un <Term def={GLOSSARY.packetHeader}>en-tête de paquet</Term>.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Text is bytes too" ja="文字列もバイト" fr="Le texte aussi est fait d’octets" />
      </h2>
      <p>
        <T
          en={
            <>
              Memory can only hold numbers, so each letter gets a number. <strong>ASCII</strong>, a code first published in 1963 and revised in 1967 to add lowercase letters,
              numbers 128 characters. A is 65, a is 97, the digit 0 is 48, and a space is 32. In C, a string is the
              bytes of its characters in a row, followed by one byte of 0 called the <strong>null terminator</strong>. C writes this byte as <code>\0</code>.
              A program finds the end of the text by looking for that 0.
            </>
          }
          ja={
            <>
              メモリに入れられるのは数だけなので、文字にはそれぞれ番号がついています。1963年に初めて発表され、1967年の改訂で小文字が加わった
              <strong>ASCII</strong>
              は、128個の文字に番号をつけた決まりです。Aは65、aは97、数字の0は48、空白は32です。C言語の文字列は、文字のバイトを順に並べ、最後に0のバイトを1つつけたものです。この0を
              <strong>ヌル終端</strong>と呼びます。C言語ではこのバイトを <code>\0</code> と書きます。プログラムはこの0を探して、文字列がどこで終わるかを知ります。
            </>
          }
          fr={
            <>
              La mémoire ne peut contenir que des nombres, donc chaque lettre reçoit un numéro. L’<strong>ASCII</strong>, un code
              publié pour la première fois en 1963 puis révisé en 1967 pour ajouter les minuscules, numérote 128 caractères. A vaut
              65, a vaut 97, le chiffre 0 vaut 48 et l’espace vaut 32. En C, une chaîne de caractères est la suite des octets de ses
              caractères, suivie d’un octet à 0 appelé <strong>caractère nul de fin</strong>. Le C écrit cet octet{" "}
              <code>\0</code>. Un programme trouve la fin du texte en cherchant ce 0.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              ASCII has no Japanese characters. Most text today uses <strong>UTF-8</strong>. UTF-8 stores every ASCII
              character as the same single byte and uses 3 bytes for most Japanese characters.
            </>
          }
          ja={
            <>
              ASCIIには日本語の文字がありません。いまの文章の多くは<strong>UTF-8</strong>
              で書かれています。UTF-8では、ASCIIの文字はそのまま同じ1バイトで、日本語の文字はほとんどが3バイトになります。
            </>
          }
          fr={
            <>
              L’ASCII n’a ni caractères japonais ni lettres accentuées comme é. La plupart des textes utilisent aujourd’hui
              l’<strong>UTF-8</strong>. L’UTF-8 stocke chaque caractère ASCII sous la forme du même octet unique, et utilise 2
              octets pour é et 3 octets pour la plupart des caractères japonais.
            </>
          }
        />
      </p>
      <WriteText />

      <h2>
        <T en="How big is each type?" ja="型ごとの大きさ" fr="Quelle est la taille de chaque type ?" />
      </h2>
      <p>
        <T
          en={
            <>
              Every type in C has a fixed size. Most PCs today are 64-bit machines, which means their registers and
              addresses are 64 bits wide. On a 64-bit machine, a <Term def={GLOSSARY.char}>char</Term> is 1 byte, an int is 4, a <Term def={GLOSSARY.double}>double</Term> is 8, and a{" "}
              <strong>pointer</strong> is 8. A pointer holds an address, and a 64-bit machine stores every address in 64
              bits.
            </>
          }
          ja={
            <>
              C言語の型には、それぞれ決まった大きさがあります。いまのPCの多くは64ビットのマシンです。つまり、レジスタとアドレスが64ビットの幅を持っています。64ビットのマシンでは、<Term def={GLOSSARY.char}>char</Term>は1バイト、intは4バイト、<Term def={GLOSSARY.double}>double</Term>は8バイト、
              <strong>ポインタ</strong>
              は8バイトです。ポインタにはアドレスが入っていて、64ビットのマシンはアドレスを64ビットで持つからです。
            </>
          }
          fr={
            <>
              En C, chaque type a une taille fixe. La plupart des PC actuels sont des machines 64 bits : leurs registres et leurs
              adresses font 64 bits de large. Sur une machine 64 bits, un <Term def={GLOSSARY.char}>char</Term> occupe 1 octet, un
              int 4, un <Term def={GLOSSARY.double}>double</Term> 8 et un <strong>pointeur</strong> 8. Un pointeur contient une
              adresse, et une machine 64 bits stocke chaque adresse sur 64 bits.
            </>
          }
        />
      </p>
      <TypeSizes />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Memory does not store a type with each byte. The byte 0x41 is the letter A when the program reads it as a char, and
                the number 65 when it reads it as a number. The type in the code determines how the CPU reads the bytes.
              </>
            }
            ja={
              <>
                メモリは、バイトといっしょに型を記録しません。0x41というバイトは、プログラムがcharとして読めば文字のA、数として読めば65です。バイトをどう読むかを決めるのは、コードに書いた型です。
              </>
            }
            fr={
              <>
                La mémoire ne stocke aucun type avec les octets. L’octet 0x41 est la lettre A quand le programme le lit comme un
                char, et le nombre 65 quand il le lit comme un nombre. C’est le type écrit dans le code qui décide comment le
                processeur lit les octets.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
