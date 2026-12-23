import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { Fabrication } from "./silicon/Fabrication";
import { Doping } from "./silicon/Doping";
import { ScaleZoom } from "./silicon/Scale";
import { MaterialPicker } from "./silicon/MaterialPicker";
import { ChipLayers } from "./silicon/ChipLayers";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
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
              The heart of a CPU is a flat square of silicon about the size of a fingernail. Silicon is the same element you
              find in ordinary beach sand. Turning sand into a working chip takes a factory about three months and
              hundreds of steps. Let's follow that journey.
            </>
          }
          ja={
            <>
              CPUの心臓部は、指の爪くらいの大きさの、平らで四角いシリコンの板です。シリコンは、ふつうの海辺の砂に含まれているのと同じ元素です。砂から実際に動くチップを作るには、工場で約3か月、数百もの工程がかかります。その道のりをたどってみましょう。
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
              A chip is made of billions of switches, so it needs a material that can let current flow or stop it.
              Metals such as copper always conduct. Insulators such as glass never do. Semiconductors are in between,
              and we can control whether they conduct. Silicon is only one of several semiconductors. So why does
              every CPU use it?
            </>
          }
          ja={
            <>
              チップは何十億個ものスイッチでできています。そのため、電流を流したり止めたりできる材料が必要です。銅のような金属は、いつも電気を通します。ガラスのような絶縁体は、まったく通しません。半導体はその中間で、電気を通すかどうかを切り替えられます。半導体はシリコンのほかにもいくつかあります。では、なぜどのCPUもシリコンを使うのでしょうか。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The answer starts with heat. In a crystal like silicon, neighboring atoms hold on to each other by sharing
              electrons, and each of these links is called a bond. Heat gives some electrons enough energy to break
              free of their bonds, and a free electron can carry current even when the switch is OFF. The{" "}
              <strong>band gap</strong> is the energy an electron needs to break free. A material with a small band gap
              leaks current when it gets hot.
            </>
          }
          ja={
            <>
              答えのかぎは熱です。シリコンのような結晶では、隣り合う原子どうしが電子を分け合ってつながっています。このつながりを結合と呼びます。熱をもらった電子の一部は、結合から抜け出して自由になります。自由になった電子は、スイッチがOFFでも電流を運んでしまいます。電子が結合から抜け出すのに必要なエネルギーを
              <strong>バンドギャップ</strong>
              と呼びます。バンドギャップが小さい材料は、熱くなると電流が漏れます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Which material makes a good switch?", ja: "スイッチに向いている材料はどれ？" }}
        hint={{
          en: "The switch stands in for the control that turns a transistor on and off. Lesson 2 shows how it works. A good material carries current when the switch is ON and stops it when it is OFF. Pick a material and flip the switch. Then drag the temperature slider to the right. A busy CPU can reach about 100 °C.",
          ja: "このスイッチは、トランジスタをONやOFFにするしくみの代わりです。くわしくはレッスン2で見ます。よい材料は、スイッチがONなら電流を通し、OFFなら止めます。材料を選んでスイッチを切り替えてから、温度のスライダーを右へ動かしてみましょう。フル稼働しているCPUは、約100 °Cになることがあります。",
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
                <strong>It switches, and it stays OFF when hot.</strong> Silicon is a semiconductor, so after{" "}
                <JumpTo id="si-crystal">doping</JumpTo>, a <Term def={GLOSSARY.voltage}>voltage</Term> can turn it
                on and off. <a href="#cpu/transistor">Lesson 2</a> shows how. Its band gap of 1.12{" "}
                <Term def={GLOSSARY.electronVolt}>eV</Term> is big enough that its{" "}
                <Term def={GLOSSARY.transistor}>transistors</Term> still switch off in a hot CPU.
              </>
            }
            ja={
              <>
                <strong>切り替えができて、熱くてもOFFのままでいられる。</strong>
                シリコンは半導体なので、<JumpTo id="si-crystal">ドーピング</JumpTo>
                をしておけば、<Term def={GLOSSARY.voltage}>電圧</Term>でONとOFFを切り替えられます。そのしくみは
                <a href="#cpu/transistor">レッスン2</a>で学びます。バンドギャップは1.12{" "}
                <Term def={GLOSSARY.electronVolt}>eV</Term>と十分に大きいので、CPUが熱くなっても
                <Term def={GLOSSARY.transistor}>トランジスタ</Term>をOFFにできます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>It grows its own insulator.</strong> Heating silicon in oxygen forms a layer of silicon dioxide
                right on its surface. Silicon dioxide is an excellent insulator. Germanium's oxide dissolves in water,
                so germanium cannot do the same.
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
                シリコンは地殻の重さの約28%を占めていて、ふつうの砂から取り出せます。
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
                工場では、直径30 cmのシリコンの単結晶を育てます。単結晶とは、端から端まで原子が同じパターンで並んだ結晶です。育て方は、このあとの「チップができるまで」のステップ3で見てみましょう。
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
                最初のトランジスタは1947年にベル研究所で作られ、ゲルマニウムでできていました。ゲルマニウムは1950年代の終わりまで、トランジスタの主な材料でした。1960年代には、シリコンが取って代わりました。ゲルマニウムのトランジスタは熱くなるとうまく動かなくなるうえ、シリコンは自分の表面を守る酸化膜を作れるからです。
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
          en: "Click a step, or press Next step to walk through the factory. Drag a model to turn it. The models are not to scale.",
          ja: "ステップをクリックするか、「次のステップ」を押して工場を順に見て回りましょう。模型はドラッグすると回せます。大きさの比率は実物とは違います。",
        }}
      >
        <Fabrication />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Chip factories are kept far cleaner than a hospital operating room. One speck of dust can cover
                thousands of transistors, so a single speck landing on a wafer can ruin a chip.
              </>
            }
            ja={
              <>
                チップ工場は、病院の手術室よりもはるかにきれいに保たれています。ほこり1粒で、トランジスタ数千個がおおわれてしまうことがあります。そのため、たった1粒がウェハに落ちただけで、チップがだめになることがあります。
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
              ウェハをうんと拡大すると、原子が規則正しいマス目のようにくり返し並んでいるのが見えます。これを結晶格子と呼びます。シリコン原子は、いちばん外側に4個の電子を持っています。これを価電子と呼びます。価電子は、原子が隣の原子とつながるために使う電子です。シリコン原子はそれぞれ隣の4個の原子と電子を共有するので、すべての電子が結合の中に閉じこめられます。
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
              element. Doping lets us control how well silicon conducts.
            </>
          }
          ja={
            <>
              閉じこめられた電子は電流を運べないので、純粋なシリコンは電気をあまり通しません。そこで使うのが
              <strong>ドーピング</strong>
              です。シリコン原子のほんの一部を、別の元素の原子に置きかえる方法です。ドーピングをすると、シリコンの電気の通しやすさを調整できます。
            </>
          }
        />
      </p>
      <ul>
        <li>
          <T
            en={
              <>
                <strong>n-type.</strong> Phosphorus has 5 valence electrons. Four fit into bonds and one is left over,
                free to move. These extra electrons carry the current.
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
                hole. Each time a neighboring electron hops into the hole, the hole moves one place the opposite way.
              </>
            }
            ja={
              <>
                <strong>p型。</strong>
                ホウ素は価電子を3個しか持っていないので、結合の1本で電子が1個足りません。この空きを正孔と呼びます。隣の電子が正孔に飛び移るたびに、正孔は電子とは反対の向きに1つ動きます。
              </>
            }
          />
        </li>
      </ul>
      <Stage
        title={{ en: "Silicon's crystal, up close", ja: "シリコンの結晶を間近で見る" }}
        hint={{
          en: "Pick a kind of silicon, then connect the battery and watch what moves. Drag the crystal to turn it. The atoms sit at their real spacing, but the balls are drawn small so you can see between them.",
          ja: "シリコンの種類を選んでから電池をつなぎ、何が動くかを見てみましょう。結晶をドラッグすると、向きを変えられます。原子の間隔は実際のとおりですが、間が見えるように球は小さく描いています。",
        }}
      >
        <Doping />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                A hole moves like the one empty seat in a row at the movies. The person next to it slides over, so the
                empty seat moves one place the other way. Nobody walks the whole row, yet the empty seat travels from
                one end to the other.
              </>
            }
            ja={
              <>
                正孔の動きは、映画館で1席だけ空いている列の空席に似ています。空席の隣の人が1つずれて座ると、空席は反対側へ1つ動きます。列の端から端まで歩く人は誰もいないのに、空席は端から端まで移動していきます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["silicon-crystal", "phosphorus", "boron"]} />
      <p>
        <T
          en="Transistors, the switches in the next lesson, are built by placing n-type and p-type regions right next to each other."
          ja="次のレッスンで学ぶスイッチ「トランジスタ」は、n型とp型の領域をすぐ隣どうしに並べて作ります。"
        />
      </p>

      <h2>
        <T
          en="Three ingredients: transistors, insulation, and copper wiring"
          ja="3つの要素：トランジスタ、絶縁膜、銅の配線"
        />
      </h2>
      <p>
        <T
          en={
            <>
              A finished chip is built in layers from three ingredients. Step 5 of the journey above printed these
              layers one at a time.
            </>
          }
          ja={
            <>
              完成したチップは、3つの要素を層のように積み重ねてできています。上の「チップができるまで」のステップ5では、これらの層を1枚ずつ焼き付けていました。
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
                CPU has billions of them. <a href="#cpu/transistor">Lesson 2</a> shows how one works.
              </>
            }
            ja={
              <>
                <strong>トランジスタ。</strong>
                いちばん下の層にある、ドーピングしたシリコンでできたスイッチです。最新のCPUには何十億個もあります。しくみは
                <a href="#cpu/transistor">レッスン2</a>で学びます。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Insulation.</strong> Silicon dioxide and newer "<Term def={GLOSSARY.lowK}>low-k</Term>"
                materials fill the space between all the other parts. Insulation keeps neighboring wires and transistors
                apart. A thin insulating layer also sits under each transistor's{" "}
                <Term def={GLOSSARY.transistorGate}>gate</Term>.
              </>
            }
            ja={
              <>
                <strong>絶縁膜。</strong>
                二酸化ケイ素や、新しい「<Term def={GLOSSARY.lowK}>low-k材料</Term>」が、ほかの部品の間のすき間を埋めています。絶縁膜は、隣り合う配線やトランジスタどうしを離しておきます。また、それぞれのトランジスタの
                <Term def={GLOSSARY.transistorGate}>ゲート</Term>の下にも、薄い絶縁膜があります。
              </>
            }
          />
        </li>
        <li>
          <T
            en={
              <>
                <strong>Copper wiring.</strong> More than ten layers of copper wires stack above the transistors and
                connect them into circuits. On the newest chips, the thinnest wires are less than 20{" "}
                <Term def={GLOSSARY.nanometer}>nanometers</Term> wide.
                Chips were wired with aluminum until IBM introduced copper wiring in 1997. Copper has about 37% less
                resistance than aluminum (it resists current less), so signals travel faster and the wires heat up less.
              </>
            }
            ja={
              <>
                <strong>銅の配線。</strong>
                トランジスタの上には10層以上の銅の配線が重なっていて、トランジスタどうしをつないで回路を作ります。最新のチップでは、いちばん細い配線の幅は20<Term def={GLOSSARY.nanometer}>ナノメートル</Term>もありません。1997年にIBMが銅の配線を使い始めるまで、チップの配線はアルミニウムでした。銅はアルミニウムより抵抗（電流の流れにくさ）が約37%小さいので、信号が速く伝わり、配線もあまり熱くなりません。
              </>
            }
          />
        </li>
      </ul>
      <Stage
        title={{ en: "A slice through a chip", ja: "チップを切った断面" }}
        hint={{
          en: "Click a layer to see what it is made of. Then remove the insulation or switch to aluminum, and watch the signal on wire A. Drag the slice to turn it. This drawing has 7 wire layers, and real chips have more than 10. It is not to scale.",
          ja: "層をクリックすると、何でできているかがわかります。次に、絶縁膜を取り除いたり、アルミニウムに変えたりして、配線Aの信号を見てみましょう。断面をドラッグすると、向きを変えられます。この図の配線は7層ですが、本物のチップには10層以上あります。大きさの比率は実際とは違います。",
        }}
      >
        <ChipLayers />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                A chip is like a city built in layers. The transistors are traffic lights at street level that stop
                and start the traffic. The copper wires are the roads, stacked in more than ten levels above the street,
                with narrow lanes at the bottom and wide highways on top. The insulation is the concrete between the
                roads, so traffic never jumps from one road to another.
              </>
            }
            ja={
              <>
                チップは、何層にも積み重なった街のようなものです。トランジスタは地上にある信号機で、車の流れを止めたり通したりします。銅の配線は道路で、地上より上に10層以上も積み重なっています。下の層は細い路地、上の層は広い高速道路です。絶縁膜は道路と道路の間を埋めるコンクリートで、車が隣の道路へ飛び移らないようにしています。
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
              a meter, and a few nanometers is only about 10 to 20 silicon atoms across. Chip names like "3 nm" are
              labels for a generation of chips, not the size of any part. Sizes this small are hard to picture, so zoom
              in and compare.
            </>
          }
          ja={
            <>
              最新のチップに焼き付けられたいちばん小さな部分は、幅がわずか数ナノメートル（nm）です。1ナノメートルは10億分の1メートルで、数ナノメートルは、シリコン原子が10〜20個ほど並んだ幅しかありません。なお、「3 nm」のようなチップの呼び名は世代を表すラベルで、どこかの部分の大きさではありません。これほど小さいと想像しにくいので、拡大して比べてみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Zoom into a hair", ja: "髪の毛の中へズームイン" }}
        hint={{
          en: "Drag the slider, or press Dive in. Notice that the smallest transistor part is smaller than a virus and only about 20 atoms wide. Drag the picture to turn it. Each thing sits on the one before it only so you can compare their sizes.",
          ja: "スライダーを動かすか、「もぐってみる」を押してみましょう。トランジスタの最小部分はウイルスより小さく、原子20個分ほどの幅しかないことに注目しましょう。絵をドラッグすると向きを変えられます。大きさを比べやすいように、それぞれを1つ前のものの上にのせています。",
        }}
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
