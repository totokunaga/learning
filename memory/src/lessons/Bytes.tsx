import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { T } from "../i18n";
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
              In the toy chip, each address picked one bit. Real memory gives each address a whole{" "}
              <strong>byte</strong>, which is 8 bits. A program never asks for a single bit. So how do numbers, letters,
              and whole sentences fit into a row of bytes?
            </>
          }
          ja={
            <>
              おもちゃのチップでは、アドレス1つで1ビットを選びました。本物のメモリでは、アドレス1つに
              <strong>バイト</strong>
              、つまり8ビットがまるごと割り当てられています。プログラムが1ビットだけを求めることはありません。では、数や文字、そして文章は、バイトの並びにどう収まるのでしょう？
            </>
          }
        />
      </p>

      <h2>
        <T en="One byte per address" ja="アドレス1つに1バイト" />
      </h2>
      <p>
        <T
          en={
            <>
              A byte holds a number from 0 to 255. Programmers usually write bytes in <strong>hexadecimal</strong>, or
              base 16, where the digits run from 0 to 9 and then A to F. Two hex digits make exactly one byte, so 0x00 is
              0 and 0xFF is 255. The 0x in front only says that the number is in hex. Memory is one long row of bytes
              numbered 0, 1, 2, and so on, and that number is the byte's address.
            </>
          }
          ja={
            <>
              1バイトには、0から255までの数が入ります。プログラマはふつう、バイトを<strong>16進数</strong>
              で書きます。16進数では、数字が0から9まで進んだあと、AからFが続きます。16進数の2けたがちょうど1バイトなので、0x00は0、0xFFは255です。前についている0xは、16進数だという印にすぎません。メモリは0、1、2と番号のついたバイトの長い列で、その番号がバイトのアドレスです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An int in C takes 4 bytes, and the CPU stores them at 4 neighboring addresses. But which byte goes first?
              A <strong>little-endian</strong> CPU puts the lowest byte, the one worth the least, at the lowest
              address. A <strong>big-endian</strong> CPU puts the highest byte there instead. x86 and most ARM CPUs are
              little-endian.
            </>
          }
          ja={
            <>
              C言語のintは4バイトで、CPUはそれをとなり合った4つのアドレスに書き込みます。では、どのバイトが先頭に来るのでしょう？
              <strong>リトルエンディアン</strong>
              のCPUは、いちばん下の位のバイト、つまりいちばん小さい位を受け持つバイトを、いちばん小さいアドレスに置きます。
              <strong>ビッグエンディアン</strong>
              のCPUは、そこにいちばん上の位のバイトを置きます。x86やほとんどのARMのCPUは、リトルエンディアンです。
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
                Internet protocols send numbers big-endian, so a little-endian computer has to swap the bytes when it
                reads a number from a packet header.
              </>
            }
            ja={
              <>
                この名前は、1726年の小説『ガリバー旅行記』から来ています。物語の中では、ゆで卵をどちらの端から割るかで、2つの国が戦争をします。1980年に、コンピュータ科学者のダニー・コーエンがこの名前を借りました。インターネットの通信規約は数をビッグエンディアンで送ります。そのためリトルエンディアンのコンピュータは、パケットのヘッダから数を読むとき、バイトを入れかえなければなりません。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Text is bytes too" ja="文字列もバイト" />
      </h2>
      <p>
        <T
          en={
            <>
              Memory can only hold numbers, so each letter gets a number. <strong>ASCII</strong>, a code from 1963,
              numbers 128 characters. A is 65, a is 97, the digit 0 is 48, and a space is 32. In C, a string is the
              bytes of its characters in a row, followed by one byte of 0 called the <strong>null terminator</strong>.
              That 0 tells a program where the text ends.
            </>
          }
          ja={
            <>
              メモリに入れられるのは数だけなので、文字にはそれぞれ番号がついています。1963年に作られた
              <strong>ASCII</strong>
              は、128個の文字に番号をつけた決まりです。Aは65、aは97、数字の0は48、空白は32です。C言語の文字列は、文字のバイトを順に並べ、最後に0のバイトを1つつけたものです。この0を
              <strong>ヌル終端</strong>と呼び、プログラムはこれを見て、文字列がどこで終わるかを知ります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              ASCII has no Japanese characters. Most text today uses <strong>UTF-8</strong>, which keeps every ASCII
              character as the same single byte and uses 3 bytes for most Japanese characters.
            </>
          }
          ja={
            <>
              ASCIIには日本語の文字がありません。いまの文章の多くは<strong>UTF-8</strong>
              で書かれています。UTF-8では、ASCIIの文字はそのまま同じ1バイトで、日本語の文字はほとんどが3バイトになります。
            </>
          }
        />
      </p>
      <WriteText />

      <h2>
        <T en="How big is each type?" ja="型ごとの大きさ" />
      </h2>
      <p>
        <T
          en={
            <>
              Every type in C has a fixed size. On a 64-bit machine, a char is 1 byte, an int is 4, a double is 8, and a{" "}
              <strong>pointer</strong> is 8. A pointer holds an address, and a 64-bit machine stores every address in 64
              bits.
            </>
          }
          ja={
            <>
              C言語の型には、それぞれ決まった大きさがあります。64ビットのマシンでは、charは1バイト、intは4バイト、doubleは8バイト、
              <strong>ポインタ</strong>
              は8バイトです。ポインタにはアドレスが入っていて、64ビットのマシンはアドレスを64ビットで持つからです。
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
                Bytes do not know what they mean. The byte 0x41 is the letter A when the program reads it as a char, and
                the number 65 when it reads it as a number. The type in the code decides how the CPU reads the bytes.
              </>
            }
            ja={
              <>
                バイトは、自分が何を表しているのかを知りません。0x41というバイトは、プログラムがcharとして読めば文字のA、数として読めば65です。バイトをどう読むかを決めるのは、コードに書いた型です。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
