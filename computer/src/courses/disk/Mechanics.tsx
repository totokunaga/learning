import { MotionConfig } from "motion/react";
import { Callout, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { SeekDemo } from "./mechanics/SeekDemo";
import { RpmDemo } from "./mechanics/RpmDemo";
import { ScaleDemo } from "./mechanics/ScaleDemo";
import "./Mechanics.css";

export default function MechanicsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              An HDD can only read the bits that are under its head. To reach any other spot, it has to move the head and
              then wait for the platter to turn. In this lesson you time those two waits and see how close the head flies
              to the spinning platter.
            </>
          }
          ja={
            <>
              HDDが読めるのは、ヘッドの真下にあるビットだけです。ほかの場所を読むには、ヘッドを動かし、それからプラッタが回ってくるのを待たなければなりません。このレッスンでは、その2つの待ち時間をはかり、ヘッドが回るプラッタにどれほど近いところを飛んでいるかを見ます。
            </>
          }
          fr={
            <>
              Un HDD ne peut lire que les bits qui se trouvent sous sa tête. Pour atteindre un autre endroit, il doit déplacer la
              tête, puis attendre que le plateau tourne. Dans cette leçon, vous chronométrez ces deux attentes et vous voyez à
              quelle distance du plateau en rotation la tête vole.
            </>
          }
        />
      </p>

      <h2>
        <T en="Tracks and sectors" ja="トラックとセクタ" fr="Pistes et secteurs" />
      </h2>
      <p>
        <T
          en={
            <>
              The bits on a platter run in circles called <strong>tracks</strong>. Each track is split into{" "}
              <strong>sectors</strong>, and each sector holds the same amount of data, 4 KB on most modern drives. Outer
              tracks are longer, so they hold more sectors than inner ones.
            </>
          }
          ja={
            <>
              プラッタの上のビットは、<strong>トラック</strong>という円に沿って並んでいます。トラックは
              <strong>セクタ</strong>
              に区切られていて、1つのセクタには決まった量のデータが入ります。いまのドライブの多くでは 4 KB
              です。外側のトラックほど長いので、内側より多くのセクタが入ります。
            </>
          }
          fr={
            <>
              Sur un plateau, les bits sont disposés en cercles appelés <strong>pistes</strong>. Chaque piste est découpée en{" "}
              <strong>secteurs</strong>, et chaque secteur contient la même quantité de données, 4 KB sur la plupart des disques
              récents. Les pistes extérieures sont plus longues : elles contiennent donc plus de secteurs que les pistes
              intérieures.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Reading one sector takes three steps. First the arm swings the head to the right track. This is the{" "}
              <strong>seek</strong>. Then the head waits for the sector to come around under it. This is the{" "}
              <strong>rotational latency</strong>. Last, the head reads the data as it passes underneath. This is the{" "}
              <strong>transfer time</strong>.
            </>
          }
          ja={
            <>
              1つのセクタを読むには、3つの段階があります。まず、アームがヘッドを目的のトラックまで動かします。これが
              <strong>シーク</strong>です。次に、セクタがヘッドの下に回ってくるのを待ちます。これが
              <strong>回転待ち時間</strong>です。最後に、ヘッドの下を通るデータを読みます。これが<strong>転送時間</strong>
              です。
            </>
          }
          fr={
            <>
              La lecture d’un secteur se fait en trois étapes. D’abord, le bras fait pivoter la tête jusqu’à la bonne piste.
              C’est la <strong>recherche</strong> (seek). Puis la tête attend que le secteur arrive sous elle. C’est la{" "}
              <strong>latence de rotation</strong>. Enfin, la tête lit les données pendant qu’elles défilent en dessous. C’est le{" "}
              <strong>temps de transfert</strong>.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Seek, wait, read", ja: "シークして、待って、読む", fr: "Chercher, attendre, lire" }}
        hint={{
          en: "Click any sector. Try one on the head's own track, then one far away. Each ring stands for many thousands of real tracks.",
          ja: "どれかのセクタをクリックしましょう。ヘッドがいるトラックのセクタと、遠くのセクタをくらべてみましょう。図の輪1つは、本物のトラック何千本ぶんにもあたります。",
          fr: "Cliquez sur n’importe quel secteur. Essayez-en un sur la piste où se trouve déjà la tête, puis un autre très loin. Chaque anneau représente plusieurs milliers de vraies pistes.",
        }}
      >
        <SeekDemo />
      </Stage>
      <p>
        <T
          en={
            <>
              The timer uses numbers from a typical desktop drive. A seek to the next track takes under 1 ms, and an
              average seek takes about 9 ms. Reading 4 KB takes about 0.02 ms. In an average read, more than 99% of the
              time goes to moving and waiting.
            </>
          }
          ja={
            <>
              タイマーは、ふつうのデスクトップ用ドライブの数値を使っています。となりのトラックへのシークは 1 ms
              未満、平均的なシークは約 9 ms です。4 KB を読むのにかかるのは、約 0.02 ms です。平均的な読み出しでは、時間の99%以上が、動くことと待つことに使われます。
            </>
          }
          fr={
            <>
              Le chronomètre utilise les chiffres d’un disque de bureau typique. Une recherche vers la piste voisine prend moins
              de 1 ms, et une recherche moyenne environ 9 ms. Lire 4 KB prend environ 0,02 ms. Dans une lecture moyenne, plus de
              99 % du temps passe à déplacer la tête et à attendre.
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={<>To seek that fast, the <Term def={GLOSSARY.voiceCoil}>voice coil</Term> speeds the arm up and brakes it again, all within a few milliseconds. Then it has to stop the head right on one narrow track.</>}
            ja={<>これほど速くシークするために、<Term def={GLOSSARY.voiceCoil}>ボイスコイル</Term>はアームを加速させ、またブレーキをかけて止めます。これを数ミリ秒のうちに行います。そのうえで、ヘッドを細いトラック1本の真上にぴたりと止めなければなりません。</>}
            fr={<>Pour chercher aussi vite, la <Term def={GLOSSARY.voiceCoil}>bobine mobile</Term> accélère le bras puis le freine, le tout en quelques millisecondes. Elle doit ensuite arrêter la tête pile sur une piste étroite.</>}
          />
        </p>
      </Callout>
      <RealPhotos ids={["hdd-actuator-arm", "hdd-side-view"]} />

      <h2>
        <T en="Spin faster, wait less" ja="速く回せば、待ち時間は減る" fr="Tourner plus vite, attendre moins" />
      </h2>
      <p>
        <T
          en={
            <>
              Once the head is on the track, the sector could be anywhere around it. Sometimes it arrives right away.
              Sometimes it has just gone past, and the head waits almost a full turn. On average the head waits half a
              turn. Most PC drives spin at 5400 or 7200 <Term def={GLOSSARY.rpm}>RPM</Term>, and fast server drives spin at up to 15000 RPM.
            </>
          }
          ja={
            <>
              ヘッドがトラックの上に来ても、目的のセクタはトラックのどこにあるかわかりません。すぐに来ることもあれば、ちょうど通りすぎたところで、ほぼ1回転待つこともあります。平均すると、待つのは半回転です。パソコン用のドライブの多くは
              5400 <Term def={GLOSSARY.rpm}>RPM</Term> か 7200 RPM で回り、速いサーバー用のドライブには、15000 RPM で回るものもあります。
            </>
          }
          fr={
            <>
              Une fois la tête sur la piste, le secteur peut se trouver n’importe où sur le tour. Parfois, il arrive tout de
              suite. Parfois, il vient de passer, et la tête attend presque un tour complet. En moyenne, la tête attend un
              demi-tour. La plupart des disques de PC tournent à 5400 ou 7200 <Term def={GLOSSARY.rpm}>RPM</Term>, et les disques
              de serveur rapides tournent jusqu’à 15 000 RPM.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Average rotational latency", ja: "平均の回転待ち時間", fr: "Latence de rotation moyenne" }}
        hint={{
          en: "Pick a speed, then read some random sectors. Press Read 50 more at once to see where the average settles. Real sectors are much smaller than these.",
          ja: "回転数を選んでから、ランダムなセクタをいくつか読みましょう。「さらに50個を一度に読む」を押すと、平均がどこに落ち着くかがわかります。本物のセクタは、図よりずっと小さいです。",
          fr: "Choisissez une vitesse, puis lisez quelques secteurs au hasard. Appuyez sur Lire 50 de plus d’un coup pour voir où la moyenne se stabilise. Les vrais secteurs sont bien plus petits que ceux-ci.",
        }}
      >
        <RpmDemo />
      </Stage>

      <h2>
        <T en="Flying a few nanometers up" ja="数ナノメートル上を飛ぶ" fr="Voler à quelques nanomètres" />
      </h2>
      <p>
        <T
          en={
            <>
              The spinning platter drags a thin layer of air along with it. The face of the slider is shaped so that this
              moving air lifts it, a design called an <strong>air bearing</strong>. The gap between head and platter is the{" "}
              <strong>flying height</strong>, and in modern drives it is as small as 3 nm. Meanwhile the edge of a
              3.5-inch platter at 7200 RPM moves at over 120 km/h. The lesson "From sand to silicon" in Inside the CPU zoomed from a hair down
              to a silicon atom. The zoom below also starts at a hair, but it ends at this gap.
            </>
          }
          ja={
            <>
              回るプラッタは、表面の薄い空気の層をいっしょに引きずって動かします。スライダの表面は、この動く空気で浮き上がるような形にほられています。このしくみを
              <strong>空気軸受け</strong>
              といいます。ヘッドとプラッタのすき間が<strong>浮上量</strong>で、いまのドライブではわずか 3 nm
              ほどです。しかも、7200 RPMで回る3.5インチのプラッタのふちは、時速120 km以上で動いています。「CPUのしくみ」の「砂からシリコンへ」のレッスンでは、髪の毛からシリコン原子まで拡大しました。下の拡大も髪の毛から始まりますが、行き着く先はこのすき間です。
            </>
          }
          fr={
            <>
              Le plateau en rotation entraîne avec lui une fine couche d’air. La face du patin a une forme telle que cet air en
              mouvement le soulève : c’est ce qu’on appelle un <strong>coussin d’air</strong> (air bearing). L’espace entre la
              tête et le plateau est la <strong>hauteur de vol</strong>, et sur les disques récents, il ne fait que 3 nm. Pendant
              ce temps, le bord d’un plateau de 3,5 pouces à 7200 RPM avance à plus de 120 km/h. La leçon « Du sable au
              silicium » du cours « Au cœur du processeur » zoomait d’un cheveu jusqu’à un atome de silicium. Le zoom ci-dessous
              part lui aussi d’un cheveu, mais il s’arrête sur cet espace.
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The flying height, to scale", ja: "実際の大きさでくらべる浮上量", fr: "La hauteur de vol, à l’échelle" }}
        hint={{
          en: "Zoom in one step at a time. Everything is drawn at its real size compared with everything else.",
          ja: "1段階ずつ拡大してみましょう。どれも、ほかのものとくらべて実際の大きさで描いています。",
          fr: "Zoomez une étape à la fois. Tout est dessiné à sa vraie taille par rapport au reste.",
        }}
      >
        <ScaleDemo />
      </Stage>
      <p>
        <T
          en={
            <>
              If the head touches the platter while it spins, the result is a <strong>head crash</strong>. A hard bump or a
              speck of dirt can cause one. The head scrapes off the magnetic film, and the data in that spot is gone. When
              most modern drives stop, they move the heads onto a small ramp past the edge of the platter, so the heads
              never rest on the surface.
            </>
          }
          ja={
            <>
              回っているプラッタにヘッドがふれてしまうことを、<strong>ヘッドクラッシュ</strong>
              といいます。強い衝撃や小さなごみが原因になります。ヘッドが磁性の膜を削りとるので、その場所のデータは失われます。いまのドライブの多くは、止まるときにヘッドをプラッタのふちの外にある小さな台へ移すので、ヘッドが表面の上で休むことはありません。
            </>
          }
          fr={
            <>
              Si la tête touche le plateau pendant qu’il tourne, c’est le <strong>crash de tête</strong>. Un choc violent ou un
              grain de poussière peut en provoquer un. La tête arrache le film magnétique, et les données à cet endroit sont
              perdues. À l’arrêt, la plupart des disques récents rangent les têtes sur une petite rampe, au-delà du bord du
              plateau : les têtes ne reposent ainsi jamais sur la surface.
            </>
          }
        />
      </p>
      <RealPhotos ids={["hdd-head-crash"]} />
    </MotionConfig>
  );
}
