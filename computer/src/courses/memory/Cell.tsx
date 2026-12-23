import { MotionConfig } from "motion/react";
import { Callout } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { ReadBit } from "./cell/ReadBit";
import { WriteBit } from "./cell/WriteBit";
import "./Cell.css";

export default function CellLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In the last lesson, we zoomed down to one cell. Now let's see how that cell stores a bit. A DRAM cell has
              only two parts. A <strong>capacitor</strong> stores electric charge, like the transistor gate in the CPU part's
              "The transistor, a tiny switch" lesson. Full of charge means 1, and empty means 0. A <strong>transistor</strong> is a switch that connects the capacitor to a wire called the{" "}
              <strong>bit line</strong>. A second wire, the <strong>word line</strong>, turns the switch on and off.
            </>
          }
          ja={
            <>
              前のレッスンでは、セル1個までズームしました。今度は、そのセルがどうやってビットを記憶するのかを見ていきましょう。DRAMのセルの部品は2つだけです。
              <strong>コンデンサ</strong>
              は、電荷をためる部品です。電荷が満タンなら1、空なら0を表します。「CPUのしくみ」の「トランジスタという小さなスイッチ」のレッスンで見たゲートも、同じように電荷をためていました。<strong>トランジスタ</strong>
              はスイッチで、コンデンサを<strong>ビット線</strong>という配線につなぎます。もう1本の配線、
              <strong>ワード線</strong>が、このスイッチをONやOFFにします。
            </>
          }
        />
      </p>

      <h2>
        <T en="Writing a bit" ja="ビットを書き込む" />
      </h2>
      <p>
        <T
          en={
            <>
              To write, the chip first puts the bit on the bit line as a high or low voltage. Then it turns the word line
              on. The transistor connects the capacitor to the bit line. Charge flows until the
              capacitor's voltage matches the bit line's. When the word line turns off, the charge stays in the capacitor.
            </>
          }
          ja={
            <>
              書き込むときは、まずチップが、ビットの値に合わせて、ビット線を高い電圧か低い電圧にします。次にワード線をONにします。トランジスタがコンデンサとビット線をつなぎます。コンデンサの電圧がビット線と同じになるまで、電荷が流れます。ワード線をOFFにすると、電荷はコンデンサの中に残ります。
            </>
          }
        />
      </p>
      <WriteBit />
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of the capacitor as a tiny bucket and the transistor as a tap. The word line opens the tap. The bit
                line is a pipe that can fill the bucket or drain it. With the tap closed, the water stays where it is.
              </>
            }
            ja={
              <>
                コンデンサを小さなバケツ、トランジスタを蛇口だと考えてみましょう。ワード線が蛇口を開けます。ビット線は、バケツに水を入れることも、バケツから水を抜くこともできる管です。蛇口を閉めれば、水はそのまま残ります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Reading a bit" ja="ビットを読み出す" />
      </h2>
      <p>
        <T
          en={
            <>
              Reading is harder. The capacitor is tiny, and the bit line is a long wire shared by many cells. First the chip
              sets the bit line to exactly half voltage. When the cell connects, its charge spreads over the capacitor and
              the bit line, so the bit line moves only a little above or below half. A circuit called the{" "}
              <strong>sense amplifier</strong> detects that small change and turns it into a clear 0 or 1.
            </>
          }
          ja={
            <>
              読み出しはもっと難しい作業です。コンデンサはとても小さく、ビット線は多くのセルが共有する長い配線です。まずチップは、ビット線をちょうど半分の電圧にします。セルがつながると電荷がコンデンサとビット線の両方に広がるので、ビット線の電圧は半分から少しだけ上か下にずれます。
              <strong>センスアンプ</strong>という回路がこの小さな変化を検出し、はっきりした0か1に変えます。
            </>
          }
        />
      </p>
      <ReadBit />
      <RealPhotos ids={["dram-die-early"]} />

      <h2>
        <T en="A read erases the bit" ja="読み出すとビットが消える" />
      </h2>
      <p>
        <T
          en={
            <>
              Look again at step 3. Opening the cell shared charge between the capacitor and the bit line, so the capacitor ended up near
              half and no longer holds a clear bit. That is why every DRAM read ends by writing the bit back. The sense amplifier holds the full
              value. While the word line is still on, the sense amplifier writes that value back into the capacitor.
            </>
          }
          ja={
            <>
              3番目の手順をもう一度見てみましょう。セルを開くと、コンデンサとビット線の間で電荷が行き来し、コンデンサの電荷は半分近くになります。読み出しによって、コンデンサにはっきりしたビットが残らなくなるのです。だからDRAMの読み出しは、必ず最後にビットを書き戻します。センスアンプは正しい値を持っています。ワード線がONのうちに、センスアンプがその値をコンデンサに書き戻します。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A chip never reads just one cell. Turning on one word line opens every cell in that row at once, thousands
                of them. Each bit line has its own sense amplifier. Refresh in the next lesson and reads in the
                "Rows, columns, and the bus" lesson both work on a whole row at once.
              </>
            }
            ja={
              <>
                チップは、セルを1個だけ読むことはありません。ワード線を1本ONにすると、その行にある何千個ものセルがいっせいに開きます。ビット線には、1本ごとに専用のセンスアンプがついています。次のレッスンのリフレッシュも、「行、列、そしてバス」のレッスンの読み出しも、行をまるごと1本ずつあつかいます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
