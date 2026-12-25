import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { FaultDemo } from "./virtual/FaultDemo";
import { TwoPrograms } from "./virtual/TwoPrograms";
import "./Virtual.css";

export default function VirtualLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              As the CPU part's "Multitasking and multiple cores" lesson showed, your computer runs many programs at once. They all share
              one RAM. Suppose each program used{" "}
              <strong>physical addresses</strong>, the real byte numbers of RAM. Then two programs could write over each
              other's data. A bug in a game could crash your browser, or read the passwords stored in it.
            </>
          }
          ja={
            <>
              「CPUのしくみ」の「マルチタスクとマルチコア」のレッスンで見たように、コンピュータはたくさんのプログラムを同時に動かしていて、どれも1つのRAMを分け合っています。もし、どのプログラムも
              <strong>物理アドレス</strong>
              、つまりRAMの本当のバイトの番号を使っていたらどうなるでしょう。2つのプログラムが、おたがいのデータを上書きしてしまうかもしれません。ゲームのバグがブラウザを止めてしまったり、ブラウザに保存したパスワードを読んでしまったりするかもしれません。
            </>
          }
          fr={
            <>
              Comme l’a montré la leçon « Multitâche et multicœur » du cours « Au cœur du processeur », votre ordinateur fait
              tourner de nombreux programmes à la fois. Ils se partagent tous une seule RAM. Imaginez que chaque programme utilise
              des <strong>adresses physiques</strong>, les vrais numéros des octets de la RAM. Deux programmes pourraient alors
              écraser les données l’un de l’autre. Un bug dans un jeu pourrait faire planter votre navigateur, ou lire les mots de
              passe qu’il a enregistrés.
            </>
          }
        />
      </p>

      <h2>
        <T en="Every program gets its own addresses" ja="プログラムごとに専用のアドレス" fr="Chaque programme a ses propres adresses" />
      </h2>
      <p>
        <T
          en={
            <>
              To prevent this, every address a program uses is a <strong>virtual address</strong>. The operating system gives each
              program its own <strong>page table</strong>, a table that maps virtual addresses to physical ones. Each
              entry in the page table covers a range of addresses called a <strong>page</strong>. On a typical PC a page
              is 4 KB, which is 4,096 bytes, and RAM is divided into <strong>frames</strong> of the same size.
            </>
          }
          ja={
            <>
              これを防ぐため、プログラムが使うアドレスはすべて<strong>仮想アドレス</strong>
              になっています。OSは、プログラムごとに専用の<strong>ページテーブル</strong>
              を用意します。これは、仮想アドレスを物理アドレスに対応させる表です。ページテーブルの1つの項目は、<strong>ページ</strong>
              と呼ばれるひと続きのアドレスに対応します。ふつうのPCでは、1ページは4 KB、つまり4,096バイトです。RAMも同じ大きさの
              <strong>フレーム</strong>に区切られています。
            </>
          }
          fr={
            <>
              Pour l’éviter, chaque adresse qu’utilise un programme est une <strong>adresse virtuelle</strong>. Le système
              d’exploitation donne à chaque programme sa propre <strong>table des pages</strong>, une table qui fait correspondre
              les adresses virtuelles aux adresses physiques. Chaque entrée de la table couvre une plage d’adresses appelée{" "}
              <strong>page</strong>. Sur un PC courant, une page fait 4 KB, soit 4 096 octets, et la RAM est découpée en{" "}
              <strong>cadres</strong> (frames) de la même taille.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The CPU's circuits translate the address of every memory access, without calling the OS. The CPU splits the address into a page number and an{" "}
              <strong>offset</strong>, the position inside the page. It looks up the page in the page table to find the
              frame, and keeps the offset as it is. Positions inside a 4,096-byte page run from 0x000 to 0xFFF, which is
              exactly 3 hex digits. So the last 3 hex digits of an address are the offset, and the digits before them
              are the page number. In this toy model, addresses have 4 hex digits, so the first digit is the page
              number. The toy programs use only pages 0 to 7.
            </>
          }
          ja={
            <>
              CPUは、メモリを読み書きするたびに、OSを呼ばずに回路だけでアドレスを変換します。まずアドレスを、ページ番号と
              <strong>オフセット</strong>
              、つまりページの中の位置に分けます。次にページテーブルでそのページを探してフレームを見つけ、オフセットはそのまま使います。4,096バイトのページの中の位置は0x000から0xFFFまでで、ちょうど16進数3けたです。だから、アドレスの16進数の下3けたがオフセットで、その前のけたがページ番号です。このおもちゃのモデルではアドレスが16進数4けたなので、最初の1けたがページ番号になります。このおもちゃのプログラムが使うのは、ページ0〜7だけです。
            </>
          }
          fr={
            <>
              Les circuits du processeur traduisent l’adresse de chaque accès à la mémoire, sans faire appel à l’OS. Le processeur
              coupe l’adresse en deux : un numéro de page et un <strong>décalage</strong> (offset), la position à l’intérieur de la
              page. Il cherche la page dans la table des pages pour trouver le cadre, et garde le décalage tel quel. Dans une page de
              4 096 octets, les positions vont de 0x000 à 0xFFF, soit exactement 3 chiffres hexadécimaux. Les 3 derniers chiffres
              hexadécimaux d’une adresse forment donc le décalage, et les chiffres d’avant forment le numéro de page. Dans ce modèle
              jouet, les adresses ont 4 chiffres hexadécimaux : le premier chiffre est donc le numéro de page. Les programmes jouets
              n’utilisent que les pages 0 à 7.
            </>
          }
        />
      </p>
      <TwoPrograms />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The page tables are themselves in RAM, so looking one up on every access would be slow, so the CPU keeps recent translations in a small cache
                called the TLB, short for translation lookaside buffer. Real page tables are <Term def={GLOSSARY.tree}>trees</Term>. On most 64-bit PCs the tree has 4 levels, so a translation
                that is not in the TLB can need up to 4 extra memory reads.
              </>
            }
            ja={
              <>
                ページテーブル自体もRAMの中にあるので、読み書きのたびに表を調べていたら遅くなってしまいます。そこでCPUは、最近使った変換をTLB（トランスレーション・ルックアサイド・バッファ）という小さなキャッシュに覚えておきます。本物のページテーブルは<Term def={GLOSSARY.tree}>木</Term>の形をしています。ほとんどの64ビットのPCでは木が4段なので、TLBにない変換には、余分なメモリの読み出しが最大4回かかります。
              </>
            }
            fr={
              <>
                Les tables des pages sont elles-mêmes en RAM. Les consulter à chaque accès serait lent : le processeur garde donc les
                traductions récentes dans un petit cache appelé TLB (translation lookaside buffer). Les vraies tables des pages sont
                des <Term def={GLOSSARY.tree}>arbres</Term>. Sur la plupart des PC 64 bits, l’arbre a 4 niveaux : une traduction
                absente du TLB peut donc demander jusqu’à 4 lectures de mémoire en plus.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="When a page is missing" ja="ページが見つからないとき" fr="Quand une page manque" />
      </h2>
      <p>
        <T
          en={
            <>
              When a program starts, the OS does not copy the whole program file from disk into RAM. Instead, it marks
              each page in the page table as not in RAM. When the program first uses one of those pages, the CPU pauses
              the program and hands control to the OS. This is a <strong>page fault</strong>. Most page faults are not
              errors. The OS copies the page from disk into a free frame, writes that frame into the page table, and
              lets the program try again.
            </>
          }
          ja={
            <>
              プログラムが始まるとき、OSはプログラムのファイル全体をディスクからRAMに写すわけではありません。かわりに、ページテーブルの各ページに「RAMにない」と書いておきます。プログラムがそのページを初めて使うと、CPUはプログラムを一時停止して、OSに処理をまかせます。これが
              <strong>ページフォールト</strong>
              です。ほとんどのページフォールトはエラーではありません。OSはそのページをディスクから空いているフレームに写し、そのフレームをページテーブルに書き込んで、プログラムにもう一度やり直させます。
            </>
          }
          fr={
            <>
              Au lancement d’un programme, l’OS ne copie pas tout le fichier du programme du disque vers la RAM. Il marque plutôt
              chaque page de la table des pages comme absente de la RAM. La première fois que le programme utilise l’une de ces
              pages, le processeur met le programme en pause et passe la main à l’OS. C’est un <strong>défaut de page</strong>. La
              plupart des défauts de page ne sont pas des erreurs. L’OS copie la page du disque vers un cadre libre, inscrit ce cadre
              dans la table des pages, puis laisse le programme réessayer.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              If the page was never given to the program, the OS has nothing to load. It stops the program with a{" "}
              <strong>segmentation fault</strong>, which Windows calls an access violation. A null pointer is a pointer set to 0, meaning it points to nothing. To catch bugs that use one, the OS
              never maps page 0 of a program to any frame. So a
              program that reads memory through a null pointer crashes right away. Frame 0 of RAM can still be used. Only the virtual page 0 is left unmapped.
            </>
          }
          ja={
            <>
              そのページが一度もプログラムに割り当てられていなければ、OSには読み込むものがありません。OSは
              <strong>セグメンテーション違反</strong>
              としてプログラムを止めます。Windowsでは、これをアクセス違反と呼びます。ヌルポインタとは、何も指していないことを表すために0を入れたポインタです。これを使うバグを見つけるため、OSはプログラムのページ0をどのフレームにも対応させません。だから、ヌルポインタを通してメモリを読むプログラムは、すぐに止まります。RAMのフレーム0は、ふつうに使われます。対応させないのは、仮想のページ0だけです。
            </>
          }
          fr={
            <>
              Si la page n’a jamais été donnée au programme, l’OS n’a rien à charger. Il arrête le programme avec une{" "}
              <strong>erreur de segmentation</strong>, que Windows appelle une violation d’accès. Un pointeur nul est un pointeur qui
              vaut 0 : il ne pointe vers rien. Pour attraper les bugs qui en utilisent un, l’OS n’associe jamais la page 0 d’un
              programme à un cadre. Un programme qui lit la mémoire à travers un pointeur nul plante donc aussitôt. Le cadre 0 de la
              RAM reste utilisable. Seule la page virtuelle 0 reste sans correspondance.
            </>
          }
        />
      </p>
      <FaultDemo />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The same idea lets the OS use more memory than the RAM holds. When RAM fills up, the OS moves pages that
                no one has used for a while out to disk and marks them as on disk in the page table. The next access to
                one of them causes a page fault, and the OS copies the page back into RAM. A disk is far slower than RAM,
                so a computer that does this often runs slowly.
              </>
            }
            ja={
              <>
                同じしくみを使えば、OSはRAMに入りきらないほどのメモリを使えます。RAMがいっぱいになると、OSはしばらく使われていないページをディスクに移し、ページテーブルに「ディスク」と書き込みます。次にそのページを読み書きするとページフォールトが起き、OSがページをRAMに写し戻します。ディスクはRAMよりずっと遅いので、これを何度もくり返すコンピュータは遅くなります。
              </>
            }
            fr={
              <>
                La même idée permet à l’OS d’utiliser plus de mémoire que la RAM n’en contient. Quand la RAM est pleine, l’OS envoie
                sur le disque les pages que personne n’a utilisées depuis un moment, et les marque comme étant sur le disque dans la
                table des pages. Le prochain accès à l’une d’elles provoque un défaut de page, et l’OS recopie la page en RAM. Un
                disque est bien plus lent que la RAM : un ordinateur qui fait souvent cela devient lent.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
