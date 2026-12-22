import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { Fabrication } from "./silicon/Fabrication";
import { Doping } from "./silicon/Doping";
import { ScaleZoom } from "./silicon/Scale";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import "./Silicon.css";

export default function SiliconLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A CPU is a flat square of silicon a little smaller than a postage stamp. Silicon is the same element you
              find in ordinary beach sand. Turning sand into a working chip takes a factory about three months and
              hundreds of steps. Let's follow the trip.
            </>
          }
          ja={
            <>
              CPUは、切手より少し小さい、平らで四角いシリコンの板です。シリコンは、ふつうの海辺の砂に含まれているのと同じ元素です。砂を動くチップに変えるには、工場で約3か月、数百もの工程がかかります。その旅をたどってみましょう。
            </>
          }
        />
      </p>

      <h2>
        <T en="The journey of a chip" ja="チップができるまで" />
      </h2>
      <p>
        <T
          en="Here are the big steps. Each picture is much simpler than the real machines, but the order is right."
          ja="大きな流れは次のとおりです。どの絵も本物の機械よりずっと単純にしてありますが、順番は本物と同じです。"
        />
      </p>
      <Stage
        title={{ en: "From beach to chip in 7 steps", ja: "海辺の砂からチップまで、7つのステップ" }}
        hint={{
          en: "Click a step, or press Next to walk through the factory.",
          ja: "ステップをクリックするか、「次のステップ」を押して工場を順に見て回りましょう。",
        }}
      >
        <Fabrication />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Chip factories are kept far cleaner than a hospital operating room. One speck of dust is wider than
                thousands of transistors, so a single speck landing on a wafer can ruin a chip.
              </>
            }
            ja={
              <>
                チップ工場は、病院の手術室よりもはるかにきれいに保たれています。ほこり1粒は、トランジスタ数千個分よりも幅があります。そのため、たった1粒がウェハに落ちただけで、チップがだめになることがあります。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["cleanroom"]} />

      <h2>
        <T en="Inside the crystal" ja="結晶の中をのぞく" />
      </h2>
      <p>
        <T
          en={
            <>
              Zoom far into a wafer and you find atoms lined up in a perfect repeating grid, called a crystal lattice.
              Each silicon atom has 4 outer electrons, called valence electrons. These are the electrons an atom uses
              to hold onto its neighbors. Each silicon atom shares its electrons with 4 neighbors, so every electron
              ends up locked in a bond.
            </>
          }
          ja={
            <>
              ウェハをうんと拡大すると、原子が規則正しいマス目のようにくり返し並んでいます。これを結晶格子と呼びます。シリコン原子は、いちばん外側に4個の電子を持っています。これを価電子と呼び、原子が隣の原子とつながるために使う電子です。シリコン原子はそれぞれ隣の4個の原子と電子を共有するので、すべての電子が結合の中に閉じこめられます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Locked electrons can't carry current, so pure silicon is a poor conductor. The trick is{" "}
              <strong>doping</strong>, which means replacing a tiny fraction of the silicon atoms with atoms of another
              element. That turns silicon into a semiconductor, a material whose ability to conduct we can control.
            </>
          }
          ja={
            <>
              閉じこめられた電子は電流を運べないので、純粋なシリコンは電気をあまり通しません。そこで使うのが
              <strong>ドーピング</strong>
              です。シリコン原子のほんの一部を、別の元素の原子に置きかえる方法です。こうするとシリコンは半導体になります。半導体とは、電気の通しやすさを調整できる材料のことです。
            </>
          }
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>n-type.</strong> Phosphorus has 5 outer electrons. Four fit into bonds and one is left over,
                free to move. Extra electrons carry the current.
              </>
            }
            ja={
              <>
                <strong>n型。</strong>
                リンは価電子を5個持っています。4個は結合に収まり、1個が余って自由に動けます。この余った電子が電流を運びます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>p-type.</strong> Boron has only 3, so one bond is missing an electron. That gap is called a
                hole. Neighboring electrons hop into the hole, which makes the hole move the opposite way.
              </>
            }
            ja={
              <>
                <strong>p型。</strong>
                ホウ素は価電子を3個しか持っていないので、結合の1つで電子が1個足りません。この空きを正孔と呼びます。隣の電子が正孔に飛び移ると、正孔は電子とは反対の向きに動きます。
              </>
            }
          />
        </li>
      </ul>
      <Stage
        title={{ en: "Silicon's crystal, up close", ja: "シリコンの結晶を間近で見る" }}
        hint={{
          en: "Pick a material, then connect the battery and watch what moves.",
          ja: "材料を選んでから電池をつなぎ、何が動くかを見てみましょう。",
        }}
      >
        <Doping />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                A hole moves like an empty seat in a full row at the movies. The person next to it slides over, so the
                empty seat moves one place the other way. Nobody walks the whole row, yet the gap travels from one end
                to the other.
              </>
            }
            ja={
              <>
                正孔の動きは、満席の映画館の列にある1つの空席に似ています。隣の人が空席へ1つずれると、空席は反対側へ1つ動きます。列の端から端まで歩く人は誰もいないのに、空席は端から端まで移動していきます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["silicon-crystal", "phosphorus", "boron"]} />
      <p>
        <T
          en="Transistors, the switches in the next lesson, are built by placing n-type and p-type regions right next to each other."
          ja="次のレッスンで学ぶスイッチ、トランジスタは、n型とp型の領域をぴったり隣り合わせに並べて作ります。"
        />
      </p>

      <h2>
        <T en="How small is small?" ja="どれくらい小さいの？" />
      </h2>
      <p>
        <T
          en={
            <>
              The smallest parts printed on a modern chip are only a few nanometers wide. A nanometer is a billionth of
              a meter, and a few nanometers is only a couple dozen silicon atoms across. That is hard to picture, so
              zoom in and compare.
            </>
          }
          ja={
            <>
              最新のチップに焼き付けられたいちばん小さな部分は、幅がわずか数ナノメートル（nm）です。1ナノメートルは10億分の1メートルで、数ナノメートルはシリコン原子が二十数個並んだほどの幅しかありません。想像しにくいので、拡大して比べてみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Zoom into a hair", ja: "髪の毛の中へズームイン" }}
        hint={{ en: "Drag the slider, or press Dive in.", ja: "スライダーを動かすか、「もぐってみる」を押してください。" }}
      >
        <ScaleZoom />
      </Stage>
      <div className="si-scale-photos">
        <RealPhotos
          ids={["hair-sem", "red-blood-cells", "e-coli", "coronavirus"]}
          title={{ en: "Under the microscope", ja: "顕微鏡で見てみよう" }}
        />
      </div>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A modern laptop chip holds tens of billions of transistors. If you counted 20 billion of them at one per
                second, day and night, you would finish in about 630 years.
              </>
            }
            ja={
              <>
                最新のノートパソコンのチップには、数百億個のトランジスタが入っています。そのうち200億個を1秒に1個ずつ、昼も夜も休まず数えたとすると、数え終わるまでに約630年かかります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
