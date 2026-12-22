import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { Fabrication } from "./silicon/Fabrication";
import { Doping } from "./silicon/Doping";
import { ScaleZoom } from "./silicon/Scale";
import { MaterialPicker } from "./silicon/MaterialPicker";
import { ChipLayers } from "./silicon/ChipLayers";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import "./Silicon.css";

function JumpTo({ id, children }: { id: string; children: ReactNode }) {
  return (
    <a
      href={`#${id}`}
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }}
    >
      {children}
    </a>
  );
}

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
        <T en="Why silicon?" ja="なぜシリコンなの？" />
      </h2>
      <p>
        <T
          en={
            <>
              A chip is billions of switches, so it needs a material whose current can be turned on and off. Metals
              such as copper always conduct. Insulators such as glass never do. Semiconductors are in between, and we
              can control whether they conduct. Silicon is one of several semiconductors, so why does every CPU use it?
            </>
          }
          ja={
            <>
              チップは何十億個ものスイッチでできています。そのため、電流を流したり止めたりできる材料が必要です。銅のような金属は、いつも電気を通します。ガラスのような絶縁体は、まったく通しません。半導体はその中間で、電気を通すかどうかを切りかえられます。半導体はシリコンのほかにもいくつかあります。では、なぜどのCPUもシリコンを使うのでしょうか。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Heat matters too. Heat gives some electrons enough energy to break free of their bonds, and a free
              electron can carry current even when the switch is OFF. The <strong>band gap</strong> is the energy an
              electron needs to break free. A material with a small band gap leaks current when it gets hot.
            </>
          }
          ja={
            <>
              熱も関係します。熱をもらった電子の一部は、結合から抜け出して自由になります。自由になった電子は、スイッチがOFFでも電流を運んでしまいます。電子が結合から抜け出すのに必要なエネルギーを
              <strong>バンドギャップ</strong>
              と呼びます。バンドギャップが小さい材料は、熱くなると電流が漏れます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Which material makes a good switch?", ja: "スイッチに向いている材料はどれ？" }}
        hint={{
          en: "Pick a material and flip the switch. Then drag the temperature up. A busy CPU can reach about 100 °C.",
          ja: "材料を選んでスイッチを切りかえてから、温度を上げてみましょう。フル稼働しているCPUは、約100 °Cになることがあります。",
        }}
      >
        <MaterialPicker />
      </Stage>
      <p>
        <T en="CPUs use silicon for four reasons." ja="CPUにシリコンが使われる理由は4つあります。" />
      </p>
      <ol>
        <li>
          <T
            en={
              <>
                <strong>It switches, and it stays OFF when hot.</strong> Silicon is a semiconductor, so{" "}
                <JumpTo id="si-crystal">doping</JumpTo> and a voltage can turn it on and off.{" "}
                <a href="#transistor">Lesson 2</a> shows how. Its band gap of 1.12 eV is wide enough that a hot CPU
                still switches off.
              </>
            }
            ja={
              <>
                <strong>切りかえができて、熱くてもOFFのままでいられる。</strong>
                シリコンは半導体なので、<JumpTo id="si-crystal">ドーピング</JumpTo>
                と電圧でONとOFFを切りかえられます。そのしくみは<a href="#transistor">レッスン2</a>
                で学びます。バンドギャップは1.12 eVと十分に大きいので、CPUが熱くなってもOFFにできます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>It grows its own insulator.</strong> Heating silicon in oxygen grows a layer of silicon dioxide
                right on its surface. Silicon dioxide is an excellent insulator. Germanium's oxide dissolves in water,
                so it cannot do the same job.
              </>
            }
            ja={
              <>
                <strong>自分で絶縁体を作れる。</strong>
                シリコンを酸素の中で熱すると、表面にそのまま二酸化ケイ素の層ができます。二酸化ケイ素は、すぐれた絶縁体です。ゲルマニウムの酸化物は水に溶けてしまうので、同じ役目を果たせません。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>It is plentiful.</strong> Silicon makes up about 28% of Earth's crust by mass, and we get it
                from ordinary sand.
              </>
            }
            ja={
              <>
                <strong>たくさんある。</strong>
                シリコンは地殻の重さの約28%をしめていて、ふつうの砂から取り出せます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>It grows into huge, nearly perfect crystals.</strong> Factories grow single crystals of silicon
                30 cm across, with the atoms lined up in one pattern all the way through. Step 3 of the journey below
                shows how.
              </>
            }
            ja={
              <>
                <strong>巨大で、ほぼ完璧な結晶に育つ。</strong>
                工場では、直径30 cmのシリコンの単結晶を育てます。端から端まで、原子が同じ並び方で並んでいます。育て方は、このあとの「チップができるまで」のステップ3で見てみましょう。
              </>
            }
          />
        </li>
      </ol>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The first transistor, built at Bell Labs in 1947, was made of germanium. Germanium stayed the main
                transistor material until the late 1950s. Silicon took over during the 1960s, because germanium
                transistors stop working well when they get hot, and silicon grows its own protective oxide.
              </>
            }
            ja={
              <>
                最初のトランジスタは1947年にベル研究所で作られ、ゲルマニウムでできていました。ゲルマニウムは1950年代の終わりまで、トランジスタの主な材料でした。1960年代に入ると、シリコンが取って代わりました。ゲルマニウムのトランジスタは、熱くなるとうまく動かなくなるからです。また、シリコンは自分を守る酸化膜を作れます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["germanium", "gaas-wafer", "germanium-transistors"]} />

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

      <h2 id="si-crystal">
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
              ウェハをうんと拡大すると、原子が規則正しいマス目のようにくり返し並んでいます。これを結晶格子と呼びます。シリコン原子は、いちばん外側に4個の電子を持っています。これを価電子と呼びます。価電子は、原子が隣の原子とつながるために使う電子です。シリコン原子はそれぞれ隣の4個の原子と電子を共有するので、すべての電子が結合の中に閉じこめられます。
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
        <T
          en="Three ingredients: transistors, insulation, and copper wiring"
          ja="3つの材料：トランジスタ、絶縁膜、銅の配線"
        />
      </h2>
      <p>
        <T
          en={
            <>
              A finished chip is built in layers from three ingredients. They are the same three that the masks print
              in step 5 of the journey above.
            </>
          }
          ja={
            <>
              完成したチップは、3つの材料を層のように積み重ねてできています。上の「チップができるまで」のステップ5で、マスクを使って焼き付けていたのと同じ3つです。
            </>
          }
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>Transistors.</strong> These are the switches, made of doped silicon in the bottom layer. A modern
                CPU has billions of them. <a href="#transistor">Lesson 2</a> shows how one works.
              </>
            }
            ja={
              <>
                <strong>トランジスタ。</strong>
                いちばん下にある、ドーピングしたシリコンでできたスイッチです。最新のCPUには何十億個もあります。しくみは
                <a href="#transistor">レッスン2</a>で学びます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Insulation.</strong> Silicon dioxide and newer "low-k" materials fill the space between all the
                other parts. Insulation keeps neighboring wires and transistors apart. A thin insulating layer also sits
                under each transistor's gate.
              </>
            }
            ja={
              <>
                <strong>絶縁膜。</strong>
                二酸化ケイ素や、新しい「low-k材料」が、ほかの部品のすきまをうめています。絶縁膜は、隣り合う配線やトランジスタどうしを離しておきます。また、それぞれのトランジスタのゲートの下にも、薄い絶縁膜があります。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Copper wiring.</strong> More than ten layers of copper wires stack above the transistors and
                connect them into circuits. On the newest chips, the thinnest wires are less than 20 nanometers wide.
                Chips were wired with aluminum until IBM introduced copper wiring in 1997. Copper has about 37% less
                resistance than aluminum, so signals travel faster and the wires heat up less.
              </>
            }
            ja={
              <>
                <strong>銅の配線。</strong>
                トランジスタの上には10層以上の銅の配線が重なっていて、トランジスタどうしをつないで回路を作ります。最新のチップでは、いちばん細い配線の幅は20 nmもありません。1997年にIBMが銅の配線を使い始めるまで、チップの配線はアルミニウムでした。銅はアルミニウムより抵抗が約37%小さいので、信号が速く伝わり、配線もあまり熱くなりません。
              </>
            }
          />
        </li>
      </ul>
      <Stage
        title={{ en: "A slice through a chip", ja: "チップを切った断面" }}
        hint={{
          en: "Click a layer to see what it is made of. This drawing has 7 wire layers, and real chips have more than 10.",
          ja: "層をクリックすると、何でできているかがわかります。この図の配線は7層ですが、本物のチップには10層以上あります。",
        }}
      >
        <ChipLayers />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                A chip is like a city built in layers. The transistors are traffic lights at street level, switching
                the flow on and off. The copper wires are the roads, stacked in more than ten levels above the street,
                with narrow lanes at the bottom and wide highways on top. The insulation is the concrete between the
                roads, so traffic never jumps from one road to another.
              </>
            }
            ja={
              <>
                チップは、何層にも積み重なった街のようなものです。トランジスタは地上にある信号機で、流れを止めたり通したりします。銅の配線は道路で、地上の上に10層以上も積み重なっています。下の層は細い路地、上の層は広い高速道路です。絶縁膜は道路と道路の間をうめるコンクリートで、車がとなりの道路へ飛び移らないようにしています。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["die-wiring", "copper-cable"]} />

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
