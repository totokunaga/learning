import { MotionConfig } from "motion/react";
import { Callout, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { TakeApart } from "./materials/TakeApart";
import { ZoomIn } from "./materials/ZoomIn";
import "./Materials.css";

export default function MaterialsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              While a program runs, the computer keeps its code and data in <strong>RAM</strong>. In a desktop PC, RAM
              comes on <strong>sticks</strong>. A stick is a narrow circuit board that plugs into a slot on the{" "}
              <Term def={GLOSSARY.motherboard}>motherboard</Term>. A stick holds billions of bits. In this lesson we take one apart and zoom in until we reach a single bit.
            </>
          }
          ja={
            <>
              プログラムが動いている間、コンピュータはそのコードとデータを<strong>RAM</strong>に置きます。デスクトップPCでは、RAMは
              <strong>RAMスティック</strong>
              という形で入っています。RAMスティックは、<Term def={GLOSSARY.motherboard}>マザーボード</Term>のスロットに差し込む細長い基板です。何十億ものビットを記憶します。このレッスンでは、スティックを分解して、1ビットが見えるところまでズームしていきます。
            </>
          }
          fr={
            <>
              Pendant qu’un programme s’exécute, l’ordinateur garde son code et ses données dans la <strong>RAM</strong>. Dans un PC
              de bureau, la RAM se présente sous forme de <strong>barrettes</strong>. Une barrette est un circuit imprimé étroit qui
              s’enfiche dans un emplacement de la <Term def={GLOSSARY.motherboard}>carte mère</Term>. Une barrette contient des
              milliards de bits. Dans cette leçon, nous allons en démonter une, puis zoomer jusqu’à un seul bit.
            </>
          }
        />
      </p>

      <h2>
        <T en="Take a stick apart" ja="スティックを分解する" fr="Démonter une barrette" />
      </h2>
      <p>
        <T
          en={
            <>
              A RAM stick has four main kinds of parts. The <strong>circuit board</strong> holds everything together. The black{" "}
              <strong><Term def={GLOSSARY.dram}>DRAM</Term> chips</strong> store the bits. The <strong>gold contacts</strong> along the bottom edge connect
              the stick to the motherboard. A small chip called the <strong>SPD</strong> holds a record of
              what kind of stick it is, and the computer reads that record.
            </>
          }
          ja={
            <>
              RAMスティックのおもな部品は4種類です。<strong>基板</strong>がすべてを支えています。黒い
              <strong><Term def={GLOSSARY.dram}>DRAM</Term>チップ</strong>がビットを記憶します。下のふちに並ぶ<strong>金の端子</strong>
              が、スティックとマザーボードをつなぎます。<strong>SPD</strong>
              という小さなチップには、これがどんな種類のスティックなのかが記録されていて、コンピュータがそれを読み取ります。
            </>
          }
          fr={
            <>
              Une barrette de RAM comporte quatre grands types de pièces. Le <strong>circuit imprimé</strong> sert de support à tout
              le reste. Les <strong>puces <Term def={GLOSSARY.dram}>DRAM</Term></strong> noires stockent les bits. Les{" "}
              <strong>contacts dorés</strong>, le long du bord inférieur, relient la barrette à la carte mère. Une petite puce
              appelée <strong>SPD</strong> garde une fiche qui décrit le type de la barrette, et l’ordinateur lit cette fiche.
            </>
          }
        />
      </p>
      <TakeApart />
      <RealPhotos ids={["ddr5-stick"]} />

      <h2>
        <T en="Why the contacts are gold" ja="端子が金なのはなぜ？" fr="Pourquoi les contacts sont en or" />
      </h2>
      <p>
        <T
          en={
            <>
              Most of the metal in a stick is copper. Copper conducts electricity well and costs little. But copper reacts
              with the oxygen in air. Over time a thin, dull layer of oxide forms on its surface. The oxide blocks current. Gold
              does not react with air, so a gold surface stays clean for years. That is why makers coat the copper contacts
              with nickel and then a thin layer of gold. The nickel stops copper atoms from moving into the gold.
            </>
          }
          ja={
            <>
              スティックに使われている金属のほとんどは銅です。銅は電気をよく通し、値段も安い金属です。でも銅は、空気中の酸素と反応します。時間がたつと、表面にくすんだ薄い酸化物の層ができます。この層は電流をさえぎります。金は空気と反応しないので、表面が何年たってもきれいなままです。そこでメーカーは、銅の端子にニッケルをめっきし、その上に薄い金の層をめっきします。ニッケルは、銅の原子が金の層に入りこむのを防いでいます。
            </>
          }
          fr={
            <>
              L’essentiel du métal d’une barrette est du cuivre. Le cuivre conduit bien l’électricité et coûte peu. Mais il réagit
              avec l’oxygène de l’air. Avec le temps, une fine couche d’oxyde terne se forme à sa surface, et cet oxyde bloque le
              courant. L’or ne réagit pas avec l’air, donc une surface dorée reste propre pendant des années. C’est pourquoi les
              fabricants recouvrent les contacts en cuivre d’une couche de nickel, puis d’une fine couche d’or. Le nickel empêche
              les atomes de cuivre de migrer dans l’or.
            </>
          }
        />
      </p>
      <RealPhotos ids={["gold-contacts"]} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The board, the copper, and the gold do not store a single bit. They only carry power and signals. Every bit
                your programs use is stored in the silicon inside the black DRAM chips.
              </>
            }
            ja={
              <>
                基板も銅も金も、ビットは1つも記憶していません。電気と信号を運んでいるだけです。プログラムが使うビットは、すべて黒いDRAMチップの中のシリコンに記憶されています。
              </>
            }
            fr={
              <>
                Le circuit imprimé, le cuivre et l’or ne stockent aucun bit. Ils ne font que transporter l’alimentation et les
                signaux. Chaque bit qu’utilisent vos programmes est stocké dans le silicium, à l’intérieur des puces DRAM noires.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Zoom in to one bit" ja="1ビットまでズームする" fr="Zoomer jusqu’à un bit" />
      </h2>
      <p>
        <T
          en={
            <>
              Under the black plastic of each chip is a silicon die, cut from a wafer as in the CPU part's "From sand to silicon"
              lesson. One wafer holds about a thousand DRAM dies.
              Each die holds billions of tiny <strong>cells</strong> in grids. Each cell stores one bit. Zoom in step by
              step to see how small they are.
            </>
          }
          ja={
            <>
              チップの黒いプラスチックの下には、シリコンのダイがあります。「CPUのしくみ」の「砂からシリコンへ」のレッスンで見たように、ダイはウェハから切り出したものです。1枚のウェハから、DRAMのダイが約1000個とれます。ダイの上には、何十億個もの小さな
              <strong>セル</strong>
              が格子の形に並んでいます。セル1個が1ビットを記憶します。1段ずつズームして、どれほど小さいのか見てみましょう。
            </>
          }
          fr={
            <>
              Sous le plastique noir de chaque puce se cache un die de silicium, découpé dans un wafer comme dans la leçon « Du sable
              au silicium » de la partie « Au cœur du processeur ». Un seul wafer contient environ un millier de dies DRAM. Chaque
              die contient des milliards de minuscules <strong>cellules</strong> disposées en grilles. Chaque cellule stocke un bit.
              Zoomez étape par étape pour voir à quel point elles sont petites.
            </>
          }
        />
      </p>
      <ZoomIn />
      <RealPhotos ids={["dram-package-inside", "dram-die", "dram-wafer"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A 16 GB stick holds about 137 billion bits, and each bit has its own cell. That is more than 15 cells for
                every person on Earth, all on one stick about 13 cm long.
              </>
            }
            ja={
              <>
                16 GBのスティックには約1370億ビットが入っていて、1ビットごとに1個のセルがあります。地球上の1人あたり15個以上のセルが、長さ13 cmほどのスティック1本に収まっているのです。
              </>
            }
            fr={
              <>
                Une barrette de 16 GB contient environ 137 milliards de bits, et chaque bit a sa propre cellule. Cela fait plus de 15
                cellules par habitant de la Terre, le tout sur une seule barrette d’environ 13 cm de long.
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
