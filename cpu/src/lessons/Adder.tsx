import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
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
              A wire can only be on or off, so a computer writes every number with only two digits, 1 and 0. That's
              called <strong>binary</strong>. It works like the decimal numbers you know. The difference is that each
              column is worth <em>double</em> the one to its right instead of ten times as much: 1, 2, 4, 8, and so on.
            </>
          }
          ja={
            <>
              配線はONかOFFのどちらかにしかなれません。そこでコンピュータは、すべての数を1と0の2種類の数字だけで書きます。これを
              <strong>2進数</strong>
              と呼びます。しくみは、ふだん使っている10進数と同じです。違うのは、どの桁の位の値も右隣の10倍ではなく
              <em>2倍</em>になることです。つまり1、2、4、8…と増えていきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Counting with bits" ja="ビットで数える" />
      </h2>
      <p>
        <T
          en={
            <>
              To read a binary number, add up the place values of the columns that hold a 1. So <code>1010</code> is 8 +
              2 = 10. Each 0-or-1 digit is called a <strong>bit</strong>.
            </>
          }
          ja={
            <>
              2進数を読むには、1が入っている桁の位の値を足します。たとえば<code>1010</code>は 8 + 2 = 10
              です。0か1が入る1つひとつの桁を<strong>ビット</strong>と呼びます。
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
          />
        </p>
      </Callout>
      <RealPhotos ids={["odometer-rollover"]} />

      <h2>
        <T en="Adding two bits" ja="1ビットどうしの足し算" />
      </h2>
      <p>
        <T
          en={
            <>
              Adding two single bits gives two answers: a <strong>sum</strong> bit for this column and a{" "}
              <strong>carry</strong> bit for the next. Look at the truth table below. The sum is 1 when the inputs{" "}
              <em>differ</em>. That's XOR. The carry is 1 only when <em>both</em> inputs are 1. That's AND. With two
              gates from the last lesson, we can add.
            </>
          }
          ja={
            <>
              1ビットどうしを足すと、答えが2つ出てきます。この桁に書く<strong>和</strong>のビットと、次の桁へ送る
              <strong>繰り上がり（キャリー）</strong>
              のビットです。下の真理値表を見てください。和が1になるのは、入力が<em>異なる</em>
              ときです。これはXORです。繰り上がりが1になるのは、入力が<em>両方とも</em>
              1のときだけです。これはANDです。前のレッスンのゲートを2つ使えば、足し算ができます。
            </>
          }
        />
      </p>
      <HalfAdder />

      <h2>
        <T en="Adding whole numbers" ja="何桁もある数の足し算" />
      </h2>
      <p>
        <T
          en={
            <>
              Every column after the first has a third thing to add: the carry coming in from its right. A circuit that
              adds three bits is called a <strong>full adder</strong>, and it's two half adders plus an OR gate. Line up
              four of them and you can add 4-bit numbers. Each column passes its carry to the column on its left. The
              carry moves from right to left like a ripple, so this design is called a{" "}
              <strong>ripple-carry adder</strong>.
            </>
          }
          ja={
            <>
              2桁目から先には、足すものがもう1つあります。右の桁から送られてくる繰り上がりです。3つのビットを足す回路を
              <strong>全加算器</strong>
              と呼びます。全加算器は、上の半加算器2つとORゲート1つでできています。これを4つ並べると、4ビットの数を足せます。各桁は、自分の繰り上がりを左隣の桁へ渡します。繰り上がりが右から左へさざ波（リップル）のように伝わっていくので、この設計を
              <strong>リップルキャリー加算器</strong>と呼びます。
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
                they don't have to wait for the carry to ripple across all 64 columns. Overflow still happens, though. In
                2014 the view counter on "Gangnam Style" passed 2,147,483,647. The counter had 32 bits, and one of them
                was saved for a minus sign, so that was the biggest number it could hold. YouTube had to switch to a
                64-bit counter.
              </>
            }
            ja={
              <>
                本物のCPUは64ビットの数を足します。64ビットで表せる数は、約1800京（1京は1兆の1万倍）までです。繰り上がりが64桁すべてを伝わるのを待たずにすむよう、近道をする回路も追加されています。それでもオーバーフローは起こります。2014年、「江南スタイル（Gangnam
                Style）」の再生回数が
                2,147,483,647を超えました。このカウンタは32ビットで、そのうち1ビットはマイナスの符号用でした。そのため、2,147,483,647が表せるいちばん大きな数でした。YouTubeは64ビットのカウンタに切り替えることになりました。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
