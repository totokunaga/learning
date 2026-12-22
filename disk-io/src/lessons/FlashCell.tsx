import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { CellSection } from "./flash-cell/CellSection";
import { LevelWindow } from "./flash-cell/LevelWindow";
import { Layers } from "./flash-cell/Layers";
import "./FlashCell.css";

export default function FlashCellLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              An SSD has no platters and no heads. It keeps every bit as a small group of electrons, locked inside a
              cell on a <strong>NAND flash</strong> chip. This lesson opens one cell and shows how electrons get in, how
              they get out, and how the chip reads them.
            </>
          }
          ja={
            <>
              SSDには、プラッタもヘッドもありません。ビットはすべて、<strong>NANDフラッシュ</strong>
              というチップのセルの中に閉じこめた、小さな電子のかたまりとして記録します。このレッスンでは、セルを1つ開いて、電子がどう入り、どう出ていき、チップがそれをどう読むのかを見ていきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Inside a flash cell" ja="フラッシュのセルの中身" />
      </h2>
      <p>
        <T
          en={<>A flash cell is a transistor with one extra layer. From top to bottom, it has these parts:</>}
          ja={<>フラッシュのセルは、層が1つ多いトランジスタです。上から順に、次の部分でできています。</>}
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>Control gate.</strong> The wire the chip puts voltages on.
              </>
            }
            ja={
              <>
                <strong>制御ゲート。</strong>チップが電圧をかける配線です。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Floating gate or charge trap.</strong> The layer that holds electrons. Insulator surrounds it on
                every side, so an electron that gets in has no wire to leave by. Older cells use a floating gate of
                polysilicon, which conducts. Most 3D NAND made today uses a charge trap layer of silicon nitride, which
                is an insulator.
              </>
            }
            ja={
              <>
                <strong>浮遊ゲートまたは電荷トラップ。</strong>
                電子をためておく層です。まわりをすべて絶縁体に囲まれているので、中に入った電子には出ていくための配線がありません。古いセルは、電気を通すポリシリコンでできた浮遊ゲートを使います。いま作られている3D
                NANDのほとんどは、絶縁体である窒化シリコンの電荷トラップ層を使います。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Tunnel oxide.</strong> A thin insulator, about 10 nanometers thick in a floating gate cell.
                Electrons cross it only when a high voltage pushes them.
              </>
            }
            ja={
              <>
                <strong>トンネル酸化膜。</strong>
                薄い絶縁体で、浮遊ゲートのセルでは厚さが約10ナノメートルです。電子は、高い電圧で押されたときだけここを通りぬけます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Source, drain, and channel.</strong> As in any transistor, current flows from the source to the
                drain when the gate opens a channel between them.
              </>
            }
            ja={
              <>
                <strong>ソース、ドレイン、チャネル。</strong>
                ふつうのトランジスタと同じで、ゲートがソースとドレインの間にチャネルを作ると、電流が流れます。
              </>
            }
          />
        </li>
      </ul>
      <p>
        <T
          en={
            <>
              To <strong>program</strong> the cell, the chip puts 15 to 20 volts on the control gate. That pulls on the
              electrons in the channel so hard that some tunnel through the oxide. To <strong>erase</strong> it, the chip
              puts about 20 volts on the silicon underneath instead, and the electrons tunnel back out.
            </>
          }
          ja={
            <>
              セルに<strong>書き込む（プログラムする）</strong>ときは、制御ゲートに 15〜20 V
              をかけます。チャネルの電子が強く引っぱられ、その一部が酸化膜を通りぬけます。<strong>消去</strong>
              するときは、代わりに下のシリコンに約 20 V をかけます。すると電子は、通りぬけて外へもどっていきます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Trapped electrons push back against the gate, so a programmed cell needs a higher gate voltage before it
              turns on. That voltage is the cell's <strong>threshold voltage</strong>. To read, the chip puts a read
              voltage between the two thresholds on the gate and checks whether current flows.
            </>
          }
          ja={
            <>
              閉じこめた電子はゲートの力を打ち消すので、書き込んだセルをONにするには、より高いゲート電圧が必要になります。この電圧を、セルの
              <strong>しきい値電圧</strong>
              といいます。読み出すときは、2つのしきい値電圧の間にある読み出し電圧をゲートにかけ、電流が流れるかどうかを調べます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One flash cell, sliced open", ja: "フラッシュのセルを1つ切って中を見る" }}
        hint={{
          en: "Program the cell, unplug it, then read it. Then erase it and read again.",
          ja: "セルに書き込み、電源を切ってから、読み出してみましょう。次に消去して、もう一度読み出してみましょう。",
        }}
      >
        <CellSection />
      </Stage>
      <p>
        <T
          en={
            <>
              How long do the electrons stay? The JEDEC standard for SSDs asks a client SSD that has used up its rated
              writes to keep its data for 1 year with the power off at 30 °C. A fresh SLC chip from Micron is rated for
              10 years.
            </>
          }
          ja={
            <>
              電子はどれくらいの間とどまるのでしょう。SSDの規格を決めているJEDECは、パソコン用のSSDに対して、決められた量を書き終えたあとでも、電源を切った状態で
              30 °C のとき1年間データを保つことを求めています。新品のMicronのSLCチップは、10年もつとされています。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                An erased cell reads as 1, so a freshly erased page reads as all 1s, the byte <code>0xFF</code> over and
                over. Programming can only turn 1s into 0s. The only way to turn a 0 back into a 1 is an erase.
              </>
            }
            ja={
              <>
                消去したセルは1と読まれます。なので、消去したばかりのページは全部が1、つまりバイト <code>0xFF</code>
                のくり返しになります。書き込みでできるのは、1を0にすることだけです。0を1にもどすには、消去するしかありません。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["ssd-board-nand"]} />

      <h2>
        <T en="More than one bit per cell" ja="1つのセルに2ビット以上" />
      </h2>
      <p>
        <T
          en={
            <>
              The charge doesn't have to be all or nothing. If the chip programs a cell in small, careful steps, it can
              stop at one of several levels. Four levels store 2 bits, 8 levels store 3 bits, and 16 levels store 4
              bits. These cells are called MLC, TLC, and QLC, and a cell with one bit is SLC. To read a cell with more
              levels, the chip tries more read voltages.
            </>
          }
          ja={
            <>
              電荷は「全部か、ゼロか」でなくてもかまいません。チップが少しずつ慎重に書き込めば、いくつかあるレベルのどれかで止めることができます。レベルが4つなら2ビット、8つなら3ビット、16なら4ビットを記録できます。このようなセルをMLC、TLC、QLCとよび、1ビットのセルをSLCとよびます。レベルが多いセルを読むときは、チップはより多くの読み出し電圧を試します。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Every level has to fit in the same voltage window, so the gaps between levels shrink. A cell that loses a
              few electrons can slide into the next level and read wrong. Hitting such narrow levels takes more careful
              programming, which is slower, and the cells wear out after fewer program and erase cycles.
            </>
          }
          ja={
            <>
              どのレベルも同じ幅の電圧の中に入れなければならないので、レベルどうしのすきまはせまくなります。電子が少しぬけただけで、セルがとなりのレベルにずれて、読み間違いが起きることがあります。せまいレベルにぴったり合わせるには、より慎重な書き込みが必要なので時間がかかり、書き込み・消去サイクルもより少ない回数でセルがすり減ってしまいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Squeezing more levels into one cell", ja: "1つのセルに、もっと多くのレベルをつめこむ" }}
        hint={{
          en: "Go from SLC to QLC. The window stays the same width while the levels multiply.",
          ja: "SLCからQLCまで切りかえてみましょう。幅は同じままで、レベルの数だけが増えていきます。",
        }}
      >
        <LevelWindow />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Neighboring levels differ in only one bit. This order of labels is called a <strong>Gray code</strong>.
                If a cell drifts into the level next door, only one bit comes out wrong, and the error-correcting codes
                stored with each page can fix a few wrong bits.
              </>
            }
            ja={
              <>
                となり合うレベルは、1ビットしかちがいません。このようなラベルの並べ方を<strong>グレイコード</strong>
                といいます。セルがとなりのレベルにずれても、まちがうのは1ビットだけです。そして、ページごとに記録してある誤り訂正符号で、少しのまちがいなら直せます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Stacking cells in 3D" ja="セルを3Dに積み重ねる" />
      </h2>
      <p>
        <T
          en={
            <>
              For years, flash chips held more by making cells smaller. Smaller cells became hard to keep reliable, so
              makers started stacking them instead. In <strong>3D NAND</strong>, layers of cells sit on top of each
              other. A hole etched down through every layer forms a column of cells that share one channel.
            </>
          }
          ja={
            <>
              何年もの間、フラッシュのチップはセルを小さくすることで容量を増やしてきました。けれども小さくしたセルは信頼性を保つのが難しくなり、メーカーはセルを積み重ねるようになりました。
              <strong>3D NAND</strong>
              では、セルの層が上に上にと重なっています。すべての層をつらぬいて下まであけた穴が、1本のチャネルを共有するセルの列になります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Layers of cells on one chip", ja: "1つのチップに重なるセルの層" }}
        hint={{
          en: "Step through the layer counts. Each layer adds one cell to every column.",
          ja: "層の数を順に切りかえてみましょう。1層増えるごとに、どの列にもセルが1つ増えます。",
        }}
      >
        <Layers />
      </Stage>
    </MotionConfig>
  );
}
