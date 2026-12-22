import { MotionConfig } from "motion/react";
import { Callout } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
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
              The last lesson zoomed down to one cell. Now let's see how that cell stores a bit. A DRAM cell has only two
              parts. A <strong>capacitor</strong> is a tiny container for electric charge. Full of charge means 1, and
              empty means 0. A <strong>transistor</strong> is a switch that connects the capacitor to a wire called the{" "}
              <strong>bit line</strong>. A second wire, the <strong>word line</strong>, turns the switch on and off.
            </>
          }
          ja={
            <>
              前のレッスンでは、セル1個までズームしました。今度は、そのセルがどうやってビットを記憶するのかを見ていきましょう。DRAMのセルの部品は2つだけです。
              <strong>コンデンサ</strong>
              は、電荷をためる小さな入れ物です。電荷が満タンなら1、空なら0を表します。<strong>トランジスタ</strong>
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
              To write, the chip first puts the bit on the bit line. A high voltage means 1 and a low voltage means 0. Then
              it turns the word line on. The transistor connects the capacitor to the bit line, and charge flows until the
              capacitor matches the bit line. When the word line turns off, the charge is trapped in the capacitor.
            </>
          }
          ja={
            <>
              書き込むときは、まずチップがビット線にビットをのせます。電圧が高ければ1、低ければ0です。次にワード線をONにします。トランジスタがコンデンサとビット線をつなぎ、コンデンサがビット線と同じ状態になるまで電荷が流れます。ワード線をOFFにすると、電荷はコンデンサの中に閉じこめられます。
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
              Reading is harder. The capacitor is tiny, and the bit line is a long wire shared by many cells. When the two
              connect, the charge spreads out over both, so the bit line's voltage moves only a little. A circuit called the{" "}
              <strong>sense amplifier</strong> notices that small change and turns it into a clear 0 or 1.
            </>
          }
          ja={
            <>
              読み出しはもっと難しい作業です。コンデンサはとても小さく、ビット線は多くのセルが共有する長い配線です。2つがつながると、電荷が両方に広がるので、ビット線の電圧は少ししか動きません。
              <strong>センスアンプ</strong>という回路がこの小さな変化に気づき、はっきりした0か1に変えます。
            </>
          }
        />
      </p>
      <ReadBit />
      <RealPhotos ids={["dram-die-early"]} />

      <h2>
        <T en="A read wipes the bit" ja="読み出すとビットが消える" />
      </h2>
      <p>
        <T
          en={
            <>
              Look again at step 3. Opening the cell spread its charge onto the bit line, so the read wiped out the bit
              in the capacitor. That is why every DRAM read ends by writing the bit back. The sense amplifier holds the
              full value, and while the word line is still on, it refills the capacitor.
            </>
          }
          ja={
            <>
              3番目の手順をもう一度見てみましょう。セルを開くと電荷がビット線に広がるので、読み出しによってコンデンサのビットは消えてしまいます。だからDRAMの読み出しは、必ず最後にビットを書き戻します。センスアンプが正しい値を持っているので、ワード線がONのうちに、コンデンサを元どおりに満たします。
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
                of them, and each bit line has its own sense amplifier. The next lessons build on this.
              </>
            }
            ja={
              <>
                チップは、セルを1個だけ読むことはありません。ワード線を1本ONにすると、その行にある何千個ものセルがいっせいに開きます。ビット線には、1本ごとに専用のセンスアンプがついています。次からのレッスンでは、このしくみを使います。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
