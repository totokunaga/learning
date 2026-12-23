import { useState } from "react";
import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import type { Bit } from "./magnetic/track";
import { WriteDemo } from "./magnetic/WriteDemo";
import { ReadDemo } from "./magnetic/ReadDemo";
import "./Magnetic.css";

const OLD_DATA: readonly Bit[] = [1, 0, 1, 1, 0, 0, 1, 0];
const FIRST_DRAFT: readonly Bit[] = [0, 1, 0, 0, 1, 0, 0, 0];

export default function MagneticLesson() {
  const [written, setWritten] = useState<readonly Bit[]>(OLD_DATA);
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The cobalt alloy film on a platter is a magnet that can be set one small region at a time. A write head sets
              each region to point one of two ways. Later, a read head senses which way the regions point. In this lesson
              you write one byte onto a <Term def={GLOSSARY.track}>track</Term> and read it back.
            </>
          }
          ja={
            <>
              プラッタの表面のコバルト合金の膜は、小さな領域ごとに向きを決められる磁石です。書き込みヘッドが、それぞれの領域を2つの向きのどちらかにそろえます。あとで読み出しヘッドが、どの領域がどちらを向いているかを感じとります。このレッスンでは、1バイトのデータを<Term def={GLOSSARY.track}>トラック</Term>に書き込んで、読み出します。
            </>
          }
        />
      </p>

      <h2>
        <T en="Writing with an electromagnet" ja="電磁石で書き込む" />
      </h2>
      <p>
        <T
          en={
            <>
              The write head is a tiny electromagnet, a coil of wire around a piece of magnetic metal. Current through the
              coil makes a strong <strong>magnetic field</strong> at the head's tip. Which way the field points depends on
              which way the current flows. As the platter carries the film under the tip, the field{" "}
              <strong>magnetizes</strong> each region in that direction.
            </>
          }
          ja={
            <>
              書き込みヘッドは小さな電磁石で、磁性のある金属に導線を巻いたコイルです。コイルに電流を流すと、ヘッドの先に強い
              <strong>磁界</strong>
              ができます。磁界の向きは、電流を流す向きで決まります。プラッタが膜をヘッドの下へ運んでくると、磁界がそれぞれの領域をその向きに
              <strong>磁化</strong>します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Since about 2005, new drives stand these regions up, so each one points up out of the disk or down into it.
              Older drives laid them flat along the track. Standing them up packs more of them into the same space.
            </>
          }
          ja={
            <>
              2005年ごろから、新しいドライブはこの領域を立てて並べています。それぞれの領域は、円盤の面に対して上向きか下向きです。それより前のドライブは、領域をトラックに沿って寝かせていました。立てたほうが、同じ広さにたくさん詰めこめるのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              You might expect each region to be one bit, up for 1 and down for 0. Real drives store data in the
              changes of direction instead. This lesson uses a simple code: a <strong>1</strong> flips the direction at
              the start of its region, and a <strong>0</strong> keeps it. Real drives use more complex codes built on
              the same idea.
            </>
          }
          ja={
            <>
              領域1つが1ビットで、上向きが1、下向きが0だと思うかもしれません。でも本物のドライブは、向きが変わる場所にデータを記録します。このレッスンでは簡単な決まりを使います。
              <strong>1</strong>ならその領域の始まりで向きを反転させ、<strong>0</strong>
              なら向きをそのままにします。本物のドライブは、同じ考え方にもとづく、もっと複雑な決まりを使っています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Writing a byte onto a track", ja: "トラックに1バイトを書き込む" }}
        hint={{
          en: "Flip some bits, then press Write. Watch which regions change direction as the head passes. The first region, marked start, is always written the same way, so the first bit has a direction to compare with. The faded rows behind the track are neighboring tracks. The head writes only the front one. The drawing is not to scale.",
          ja: "ビットをいくつか切りかえてから、「書き込む」を押しましょう。ヘッドが通るとき、どの領域の向きが変わるかを見てみましょう。「開始」の領域はいつも同じ向きに書くので、最初のビットにも比べる相手があります。奥のうすい列はとなりのトラックです。ヘッドが書き込むのは手前の列だけです。図は実際の縮尺ではありません。",
        }}
      >
        <WriteDemo written={written} onWrite={setWritten} initialDraft={FIRST_DRAFT} />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A region keeps its direction until another strong field flips it. Nothing has to hold it in place, so it
                needs no power. That is why a hard disk keeps its data when it is unplugged.
              </>
            }
            ja={
              <>
                領域の向きは、別の強い磁界で反転させるまで変わりません。押さえておくものが何もいらないので、電力も必要ありません。だから、ハードディスクはコンセントを抜いてもデータを失わないのです。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["hdd-slider"]} />

      <h2>
        <T en="Reading the flips back" ja="反転を読み取る" />
      </h2>
      <p>
        <T
          en={
            <>
              The read head is a separate sensor on the same slider, right next to the write head. Its electrical
              resistance changes with the magnetic field under it. Where the regions flip direction, the field changes
              sharply. The drive's read circuit turns each sharp change into a <strong>pulse</strong>.
            </>
          }
          ja={
            <>
              読み出しヘッドは、書き込みヘッドのすぐとなり、同じスライダの上にある別のセンサーです。その電気抵抗は、真下の磁界によって変わります。領域の向きが反転するところでは、磁界が急に変わります。ドライブの読み出し回路は、その急な変化を
              <strong>パルス</strong>（一瞬だけの信号）に変えます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              To decode, the drive splits the signal into slots, one per region. A pulse points up or down, depending
              on which way the direction flipped. A slot with a pulse of either kind is a 1, and a slot without one is a
              0.
            </>
          }
          ja={
            <>
              ドライブは、信号を領域1つぶんずつの区間に分けて読み取ります。パルスは、向きがどちらに反転したかによって、上向きにも下向きにも出ます。どちらのパルスでも、パルスがある区間は1、ない区間は0です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Reading the track back", ja: "トラックを読み出す" }}
        hint={{
          en: "Press the button. The read head reads whatever the track holds, so write new bits above and read again. The faded rows behind the track are neighboring tracks. The drawing is not to scale.",
          ja: "ボタンを押しましょう。読み出しヘッドはトラックにあるものをそのまま読むので、上で新しいビットを書き込んでから、もう一度読んでみましょう。奥のうすい列はとなりのトラックです。図は実際の縮尺ではありません。",
        }}
      >
        <ReadDemo key={written.join("")} written={written} />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Try writing 00000000. The read head sees no pulses at all, so the drive has to count the empty slots by
                time alone. A tiny timing error could make it count one slot too many. Real drives use codes that never
                allow a long run without a flip, such as run-length limited (RLL) codes.
              </>
            }
            ja={
              <>
                00000000を書き込んでみましょう。読み出しヘッドにはパルスがまったく来ないので、ドライブは時間だけをたよりに空の区間を数えるしかありません。タイミングが少しずれると、区間を1つ多く数えてしまうかもしれません。本物のドライブは、RLL（ランレングス制限）符号のように、反転のない区間が長く続かない決まりを使っています。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["hdd-head-over-platter"]} />
    </MotionConfig>
  );
}
