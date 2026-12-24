import { useMemo, useState, type ReactNode } from "react";
import { LayoutGroup, motion, MotionConfig } from "motion/react";
import { Callout, Stage, useTicker } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T, useT, type Bi } from "../../i18n";
import { cellAt, finishedAfter, occupants, schedule, type Job, type Timeline } from "./pipeline/schedule";

type Station = { name: Bi; icon: string; color: string };
/** What a chip or grid row shows, already in the current language. */
type Item = { label: string; icon?: string; detail?: string };

const LAUNDRY_STATIONS: Station[] = [
  { name: { en: "Wash", ja: "洗う", fr: "Laver" }, icon: "🫧", color: "var(--electron)" },
  { name: { en: "Dry", ja: "乾かす", fr: "Sécher" }, icon: "🌀", color: "var(--warn)" },
  { name: { en: "Fold", ja: "たたむ", fr: "Plier" }, icon: "🧺", color: "var(--good)" },
];
const LOADS: { label: Bi; icon: string }[] = [
  { label: { en: "T-shirts", ja: "Tシャツ", fr: "T-shirts" }, icon: "👕" },
  { label: { en: "Jeans", ja: "ジーンズ", fr: "Jeans" }, icon: "👖" },
  { label: { en: "Socks", ja: "くつした", fr: "Chaussettes" }, icon: "🧦" },
  { label: { en: "Dresses", ja: "ワンピース", fr: "Robes" }, icon: "👗" },
];

const CPU_STAGES: Station[] = [
  { name: { en: "Fetch", ja: "フェッチ", fr: "Chargement" }, icon: "📥", color: "var(--electron)" },
  { name: { en: "Decode", ja: "デコード", fr: "Décodage" }, icon: "🔍", color: "var(--accent-2)" },
  { name: { en: "Execute", ja: "実行", fr: "Exécution" }, icon: "⚙️", color: "var(--accent)" },
  { name: { en: "Write", ja: "書き戻し", fr: "Écriture" }, icon: "💾", color: "var(--warn)" },
];

/** Notation that reads the same in every language. */
const code = (s: string): Required<Bi> => ({ en: s, ja: s, fr: s });

type CpuJob = Job & { detail: Required<Bi> };
type HazardId = "smooth" | "data" | "branch";
const PROGRAMS: Record<HazardId, { title: Bi; jobs: CpuJob[] }> = {
  smooth: {
    title: { en: "No hazards", ja: "ハザードなし", fr: "Aucun aléa" },
    jobs: [
      { label: "I1", detail: code("LOAD R1 ← a") },
      { label: "I2", detail: code("LOAD R2 ← b") },
      { label: "I3", detail: code("LOAD R3 ← c") },
      { label: "I4", detail: code("LOAD R4 ← d") },
      { label: "I5", detail: code("ADD R5 ← R1+R2"), needs: 1 },
      { label: "I6", detail: code("ADD R6 ← R3+R4"), needs: 3 },
    ],
  },
  data: {
    title: { en: "Data hazard", ja: "データハザード", fr: "Aléa de données" },
    jobs: [
      { label: "I1", detail: code("LOAD R1 ← a") },
      { label: "I2", detail: code("LOAD R2 ← b") },
      { label: "I3", detail: code("ADD R3 ← R1+R2"), needs: 1 },
      { label: "I4", detail: code("LOAD R4 ← c") },
      { label: "I5", detail: code("LOAD R5 ← d") },
      { label: "I6", detail: code("SUB R6 ← R5−R4"), needs: 4 },
    ],
  },
  branch: {
    title: { en: "Jump", ja: "ジャンプ", fr: "Saut" },
    jobs: [
      { label: "I1", detail: code("LOAD R1 ← a") },
      { label: "I2", detail: code("LOAD R2 ← b") },
      { label: "I3", detail: { en: "JMP to I4", ja: "JMP（I4へ）", fr: "JMP vers I4" }, branch: true },
      { label: "I4", detail: code("ADD R3 ← R1+R2"), needs: 1 },
      { label: "I5", detail: code("LOAD R4 ← c") },
      { label: "I6", detail: code("LOAD R5 ← d") },
    ],
  },
};

const PLAY = {
  pause: { en: "❚❚ Pause", ja: "❚❚ 一時停止", fr: "❚❚ Pause" },
  replay: { en: "↺ Replay", ja: "↺ もう一度", fr: "↺ Rejouer" },
  play: { en: "▶ Play", ja: "▶ 再生", fr: "▶ Lecture" },
} as const satisfies Record<string, Bi>;

export default function PipelineLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="In the last lesson, our toy CPU finished each instruction before it fetched the next. That leaves most of the hardware idle. While the ALU is busy executing, the parts that fetch and decode have nothing to do. Real CPUs use a trick you already know from doing laundry. Washing, drying, and folding each take 1 hour, and there are four baskets."
          ja="前のレッスンのおもちゃのCPUは、1つの命令を最後まで終えてから、次の命令をフェッチしていました。これでは、ハードウェアの大半が遊んでしまいます。ALUが実行で忙しい間、フェッチやデコードを受け持つ部品には、やることがありません。本物のCPUは、洗濯でおなじみの工夫を使っています。洗う・乾かす・たたむは、それぞれ1時間かかります。洗濯物は4回分あります。"
          fr="Dans la leçon précédente, notre processeur jouet terminait chaque instruction avant de charger la suivante. La plus grande partie du matériel reste alors inactive. Pendant que l’UAL est occupée à exécuter, les parties qui chargent et décodent n’ont rien à faire. Les vrais processeurs utilisent une astuce que vous connaissez déjà grâce à la lessive. Laver, sécher et plier prennent chacun 1 heure, et il y a quatre paniers de linge."
        />
      </p>

      <LaundryStage />
      <RealPhotos ids={["ford-assembly-line-1913"]} />

      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Each basket still spends 3 hours going from dirty to folded. Pipelining doesn't make one basket faster. It
                makes the whole pile finish sooner, because washing, drying and folding all go on at the same time.
                Engineers call the time for one item its <b>latency</b>, and the number of items finished per hour
                the <b>throughput</b>. Pipelining raises throughput.
              </>
            }
            ja={
              <>
                1回分の洗濯物が、汚れた状態からたたみ終わるまでにかかる時間は、やはり3時間です。パイプライン処理は、1回分を速くするわけではありません。洗う・乾かす・たたむが同時に進むので、洗濯物の山全体が早く片づくのです。1つを仕上げるのにかかる時間を<b>レイテンシ</b>、1時間あたりに仕上がる数を<b>スループット</b>と呼びます。パイプライン処理で上がるのは、スループットです。
              </>
            }
            fr={
              <>
                Chaque panier met toujours 3 heures pour passer de sale à plié. Le pipeline ne rend pas un panier plus rapide. Il
                fait finir toute la pile plus tôt, parce que le lavage, le séchage et le pliage se déroulent en même temps. Les
                ingénieurs appellent <b>latence</b> le temps nécessaire pour un élément, et <b>débit</b> le nombre d’éléments
                terminés par heure. Le pipeline augmente le débit.
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="An instruction pipeline" ja="命令のパイプライン" fr="Un pipeline d’instructions" />
      </h2>
      <p>
        <T
          en="A CPU splits the work of each instruction into stages, just like washing, drying and folding. The CPU in this lesson has four:"
          ja="CPUは、洗う・乾かす・たたむと同じように、1つの命令の処理をいくつかのステージに分けます。このレッスンのCPUには、ステージが4つあります。"
          fr="Un processeur découpe le travail de chaque instruction en étages, comme le lavage, le séchage et le pliage. Le processeur de cette leçon en a quatre :"
        />
      </p>
      <ul>
        <li>
          <T
            en={<><b style={{ color: CPU_STAGES[0]!.color }}>Fetch</b> (F): get the instruction from memory.</>}
            ja={<><b style={{ color: CPU_STAGES[0]!.color }}>フェッチ</b>（F）：メモリから命令を取ってきます。</>}
            fr={<><b style={{ color: CPU_STAGES[0]!.color }}>Chargement</b> (F, pour fetch) : aller chercher l’instruction en mémoire.</>}
          />
        </li>
        <li>
          <T
            en={
              <>
                <b style={{ color: CPU_STAGES[1]!.color }}>Decode</b> (D): work out what it means and read the registers it
                needs.
              </>
            }
            ja={
              <>
                <b style={{ color: CPU_STAGES[1]!.color }}>デコード</b>（D）：命令の意味を読み解き、必要なレジスタを読み出します。
              </>
            }
            fr={
              <>
                <b style={{ color: CPU_STAGES[1]!.color }}>Décodage</b> (D, pour decode) : comprendre ce qu’elle signifie et lire
                les registres dont elle a besoin.
              </>
            }
          />
        </li>
        <li>
          <T
            en={<><b style={{ color: CPU_STAGES[2]!.color }}>Execute</b> (E): do the work, such as an ALU calculation or a memory read for LOAD.</>}
            ja={<><b style={{ color: CPU_STAGES[2]!.color }}>実行</b>（E）：ALUでの計算や、LOADならメモリからの読み出しなど、命令の仕事をします。</>}
            fr={<><b style={{ color: CPU_STAGES[2]!.color }}>Exécution</b> (E, pour execute) : faire le travail, comme un calcul de l’UAL ou une lecture en mémoire pour LOAD.</>}
          />
        </li>
        <li>
          <T
            en={<><b style={{ color: CPU_STAGES[3]!.color }}>Write back</b> (W): save the result into a register.</>}
            ja={<><b style={{ color: CPU_STAGES[3]!.color }}>書き戻し</b>（W）：結果をレジスタに保存します。</>}
            fr={<><b style={{ color: CPU_STAGES[3]!.color }}>Écriture du résultat</b> (W, pour write back) : enregistrer le résultat dans un registre.</>}
          />
        </li>
      </ul>
      <p>
        <T
          en="The toy CPU did Execute and Write back together in its execute step. A pipeline gives saving the result its own stage. Each stage has its own hardware, so up to four different instructions can be inside the pipeline at once, one per stage."
          ja="おもちゃのCPUでは、実行と書き戻しを1つの「実行」の中で行っていました。パイプラインでは、結果の保存を独立したステージにします。ステージごとに別々のハードウェアがあるので、パイプラインの中には、ステージに1つずつ、最大4つの命令を同時に入れられます。"
          fr="Le processeur jouet faisait l’exécution et l’écriture du résultat ensemble, dans son étape d’exécution. Un pipeline donne à l’enregistrement du résultat son propre étage. Chaque étage a son propre matériel, si bien que jusqu’à quatre instructions différentes peuvent se trouver en même temps dans le pipeline, une par étage."
        />
      </p>
      <p>
        <T
          en="This CPU is a little bigger than the toy CPU. It has six registers, R1 to R6, instead of A and B. LOAD R1 ← a copies a number from memory into R1, and a, b, c, and d name numbers in memory. ADD and SUB name all three registers they use, so ADD R5 ← R1+R2 puts R1 + R2 into R5. In the grid below, each row is one instruction and each column is one clock cycle, or one tick."
          ja="このCPUは、おもちゃのCPUより少し大きなものです。レジスタはAとBの2個ではなく、R1〜R6の6個あります。LOAD R1 ← a は、メモリにある数をR1にコピーします。a、b、c、dは、メモリの中の数の名前です。ADDとSUBは、使う3つのレジスタをすべて指定します。たとえば ADD R5 ← R1+R2 は、R1 + R2 の答えをR5に入れます。下の表では、各行が1つの命令、各列がクロックの1サイクル（1ティック）です。表のマスにあるF・D・E・Wは、各ステージの英語名（Fetch、Decode、Execute、Write back）の頭文字です。"
          fr="Ce processeur est un peu plus grand que le processeur jouet. Il a six registres, de R1 à R6, au lieu de A et B. LOAD R1 ← a copie un nombre de la mémoire dans R1, et a, b, c et d désignent des nombres en mémoire. ADD et SUB nomment les trois registres qu’elles utilisent : ADD R5 ← R1+R2 met R1 + R2 dans R5. Dans la grille ci-dessous, chaque ligne est une instruction et chaque colonne un cycle d’horloge, c’est-à-dire un tic."
        />
      </p>

      <InstructionStage />
      <RealPhotos ids={["intel-486-die-package"]} />

      <h2>
        <T en="When the pipeline stalls" ja="パイプラインが止まるとき" fr="Quand le pipeline se bloque" />
      </h2>
      <p>
        <T
          en={
            <>
              A pipeline stays full only while every instruction gets its inputs in time. If an instruction needs a
              result that an earlier one hasn't written yet, it has to wait. Anything that blocks the flow of a pipeline
              like this is called a <b>hazard</b>. Try <b>Data hazard</b> above. Each ⏸ cell is an instruction waiting
              for a result. Waiting like this is called a <b>stall</b>. The stall leaves an empty slot that moves
              down the pipeline ahead of the waiting instruction. That empty slot is called a <b>bubble</b>.
            </>
          }
          ja={
            <>
              パイプラインがいっぱいのまま進めるのは、どの命令も、使う値が間に合っているときだけです。前の命令がまだ書き込んでいない結果を必要とする命令は、待つしかありません。このように、パイプラインの流れをじゃまするものを<b>ハザード</b>と呼びます。上の<b>データハザード</b>を試してみましょう。⏸のマスは、結果を待っている命令です。このように待つことを<b>ストール</b>と呼びます。ストールすると、待っている命令の前に空きの枠ができます。この枠は、命令と同じようにパイプラインを流れていきます。この空きの枠を<b>バブル</b>と呼びます。
            </>
          }
          fr={
            <>
              Un pipeline ne reste plein que si chaque instruction reçoit ses entrées à temps. Si une instruction a besoin d’un
              résultat qu’une instruction précédente n’a pas encore écrit, elle doit attendre. Tout ce qui bloque ainsi
              l’écoulement d’un pipeline s’appelle un <b>aléa</b> (hazard). Essayez <b>Aléa de données</b> ci-dessus. Chaque case
              ⏸ est une instruction qui attend un résultat. Cette attente s’appelle une <b>suspension</b> (stall). La suspension
              laisse une case vide qui avance dans le pipeline devant l’instruction en attente. Cette case vide s’appelle une{" "}
              <b>bulle</b>.
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Jumps stall the pipeline too. Another name for a jump is a <b>branch</b>. Until a jump has executed, the CPU doesn't know which instruction comes
              next, so it can't fetch anything. That is true even when the jump lands on the next line, as it does here.
              Try <b>Jump</b> and watch the Fetch stage sit empty.
            </>
          }
          ja={
            <>
              ジャンプもパイプラインを止めます。ジャンプは<b>分岐</b>とも呼ばれます。ジャンプ命令の実行が終わるまで、CPUは次にどの命令が来るのかわからないので、何もフェッチできません。ここでの例のように飛び先がすぐ次の命令でも、ジャンプを実行するまでCPUにはそれがわかりません。<b>ジャンプ</b>を選んで、フェッチのステージが空のままになるところを見てみましょう。
            </>
          }
          fr={
            <>
              Les sauts bloquent aussi le pipeline. Un saut s’appelle aussi un <b>branchement</b>. Tant qu’un saut n’a pas été
              exécuté, le processeur ne sait pas quelle instruction vient ensuite : il ne peut donc rien charger. C’est vrai même
              quand le saut mène à la ligne suivante, comme ici. Essayez <b>Saut</b> et regardez l’étage de chargement rester
              vide.
            </>
          }
        />
      </p>

      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Modern CPUs have pipelines 15 to 20 stages deep. Instead of waiting at each jump, they <i>guess</i>{" "}
                where it will go. This is called <b>branch prediction</b>, and the guess is right well over 90% of the
                time. When the guess is wrong, the CPU throws away the half-done work and refills the pipeline.
              </>
            }
            ja={
              <>
                最近のCPUのパイプラインは15〜20段もあります。そこでCPUは、ジャンプのたびに待つかわりに、どこへ飛ぶかを「予想」します。これを<b>分岐予測</b>と呼び、予想が当たる割合は90%をはるかに超えます。予想が外れたときは、途中まで進めた作業を捨てて、パイプラインを詰め直します。
              </>
            }
            fr={
              <>
                Les processeurs modernes ont des pipelines de 15 à 20 étages. Au lieu d’attendre à chaque saut, ils{" "}
                <i>devinent</i> où il va mener. C’est la <b>prédiction de branchement</b>, et elle tombe juste bien plus de 90 %
                du temps. Quand elle se trompe, le processeur jette le travail à moitié fait et remplit de nouveau le pipeline.
              </>
            }
          />
        </p>
      </Callout>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                When nothing stalls, each instruction still needs 4 cycles from start to finish. Once the pipeline is full, watch the{" "}
                <b>done ✓</b> tray. How often does a new instruction arrive there?
              </>
            }
            ja={
              <>
                ストールがなければ、1つの命令が始まってから終わるまでには、やはり4サイクルかかります。パイプラインがいっぱいになったら、<b>完了 ✓</b>の箱を見てください。新しい命令は、どれくらいの間隔で届くでしょう？
              </>
            }
            fr={
              <>
                Même sans suspension, chaque instruction a toujours besoin de 4 cycles du début à la fin. Une fois le pipeline
                plein, regardez le bac <b>terminé ✓</b>. À quel rythme une nouvelle instruction y arrive-t-elle ?
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}

function usePlayback(cycles: number, ms: number) {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const done = tick > cycles;
  const step = () => setTick((t) => Math.min(t + 1, cycles + 1));
  useTicker(playing && !done, ms, step);
  return {
    tick: Math.min(tick, cycles + 1),
    playing: playing && !done,
    done,
    step,
    toggle: () => {
      if (done) {
        setTick(0);
        setPlaying(true);
      } else setPlaying((p) => !p);
    },
    reset: () => {
      setTick(0);
      setPlaying(false);
    },
  };
}

function LaundryStage() {
  const t = useT();
  const [pipelined, setPipelined] = useState(false);
  const jobs = useMemo(() => LOADS.map((l) => ({ label: l.label.en })), []);
  const loads: Item[] = LOADS.map((l) => ({ label: t(l.label), icon: l.icon }));
  const tls = useMemo(() => ({ off: schedule(jobs, 3, false), on: schedule(jobs, 3, true) }), [jobs]);
  const tl = pipelined ? tls.on : tls.off;
  const play = usePlayback(tl.cycles, 800);
  const hour = Math.min(play.tick, tl.cycles);
  const cycle = play.tick - 1;
  const finished = play.tick === 0 ? 0 : finishedAfter(tl, cycle);

  return (
    <Stage
      title={{ en: "Laundry day", ja: "洗濯の日", fr: "Jour de lessive" }}
      hint={{
        en: "Pick a mode and press Play, then try the other one. Both modes wash, dry and fold the same four baskets. Only the schedule changes.",
        ja: "モードを選んで「再生」を押し、もう一方のモードでも試しましょう。どちらも同じ4回分の洗濯物を、洗って、乾かして、たたみます。違うのは作業の進め方だけです。",
        fr: "Choisissez un mode et appuyez sur « Lecture », puis essayez l’autre. Les deux modes lavent, sèchent et plient les quatre mêmes paniers. Seule l’organisation du travail change.",
      }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        <ModeButton
          on={!pipelined}
          onClick={() => {
            setPipelined(false);
            play.reset();
          }}
        >
          <T en="One basket at a time" ja="1回分ずつ順番に" fr="Un panier à la fois" />
        </ModeButton>
        <ModeButton
          on={pipelined}
          onClick={() => {
            setPipelined(true);
            play.reset();
          }}
        >
          <T en="Assembly line" ja="流れ作業" fr="Travail à la chaîne" />
        </ModeButton>
      </div>

      {/* 142px fits the widest laundry chip, 🧦 Chaussettes in French. */}
      <Conveyor stations={LAUNDRY_STATIONS} items={loads} tl={tl} tick={play.tick} group="laundry" minSlot={142} />
      <CycleGrid
        tl={tl}
        items={loads}
        stations={LAUNDRY_STATIONS}
        tick={play.tick}
        columns={tls.off.cycles}
        unit="hour"
      />

      <div className="controls">
        <PlayControls play={play} />
        <Counter label={t({ en: "hour", ja: "時間目", fr: "heure" })} value={play.tick === 0 ? "–" : `${hour}`} />
        <Counter label={t({ en: "baskets done", ja: "仕上がった洗濯物", fr: "paniers terminés" })} value={`${finished} / ${LOADS.length}`} />
      </div>
      <Compare
        rows={[
          { label: t({ en: "One basket at a time", ja: "1回分ずつ順番に", fr: "Un panier à la fois" }), value: tls.off.cycles, on: !pipelined },
          { label: t({ en: "Assembly line", ja: "流れ作業", fr: "Travail à la chaîne" }), value: tls.on.cycles, on: pipelined },
        ]}
        unit={t({ en: "hours", ja: "時間", fr: "heures" })}
        max={tls.off.cycles}
      />
    </Stage>
  );
}

function InstructionStage() {
  const t = useT();
  const [pipelined, setPipelined] = useState(true);
  const [hazard, setHazard] = useState<HazardId>("smooth");
  const jobs = PROGRAMS[hazard].jobs;
  const items: Item[] = jobs.map((j) => ({ label: j.label, detail: t(j.detail) }));
  const tls = useMemo(() => ({ off: schedule(jobs, 4, false), on: schedule(jobs, 4, true) }), [jobs]);
  const tl = pipelined ? tls.on : tls.off;
  const play = usePlayback(tl.cycles, 650);
  const cycle = play.tick - 1;
  const finished = play.tick === 0 ? 0 : finishedAfter(tl, cycle);
  const ideal = jobs.length + CPU_STAGES.length - 1;

  return (
    <Stage
      title={{ en: "A 4-stage pipeline", ja: "4段のパイプライン", fr: "Un pipeline à 4 étages" }}
      hint={{
        en: "Try each program in both modes. In Data hazard, look for the ⏸ cells.",
        ja: "3つのプログラムを、それぞれ両方のモードで試しましょう。「データハザード」では、⏸のマスを探してください。",
        fr: "Essayez chaque programme dans les deux modes. Dans « Aléa de données », cherchez les cases ⏸.",
      }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        <ModeButton
          on={!pipelined}
          onClick={() => {
            setPipelined(false);
            play.reset();
          }}
        >
          <T en="Non-pipelined" ja="パイプラインなし" fr="Sans pipeline" />
        </ModeButton>
        <ModeButton
          on={pipelined}
          onClick={() => {
            setPipelined(true);
            play.reset();
          }}
        >
          <T en="Pipelined" ja="パイプラインあり" fr="Avec pipeline" />
        </ModeButton>
        <span style={{ width: 12 }} />
        {(Object.keys(PROGRAMS) as HazardId[]).map((id) => (
          <ModeButton
            key={id}
            on={hazard === id}
            onClick={() => {
              setHazard(id);
              play.reset();
            }}
            subtle
          >
            {t(PROGRAMS[id].title)}
          </ModeButton>
        ))}
      </div>

      <Conveyor stations={CPU_STAGES} items={items} tl={tl} tick={play.tick} group="cpu" />
      <CycleGrid tl={tl} items={items} stations={CPU_STAGES} tick={play.tick} columns={tls.off.cycles} unit="cycle" />

      <div className="controls">
        <PlayControls play={play} />
        <Counter
          label={t({ en: "cycle", ja: "サイクル目", fr: "cycle" })}
          value={play.tick === 0 ? "–" : `${Math.min(play.tick, tl.cycles)}`}
        />
        <Counter label={t({ en: "finished", ja: "完了した命令", fr: "terminées" })} value={`${finished} / ${jobs.length}`} />
        <Counter
          label={t({ en: "instructions per cycle", ja: "1サイクルあたりの命令数", fr: "instructions par cycle" })}
          value={play.tick === 0 ? "–" : (finished / Math.max(1, Math.min(play.tick, tl.cycles))).toFixed(2)}
        />
      </div>
      <Compare
        rows={[
          { label: t({ en: "Non-pipelined", ja: "パイプラインなし", fr: "Sans pipeline" }), value: tls.off.cycles, on: !pipelined },
          { label: t({ en: "Pipelined", ja: "パイプラインあり", fr: "Avec pipeline" }), value: tls.on.cycles, on: pipelined },
        ]}
        unit={t({ en: "cycles", ja: "サイクル", fr: "cycles" })}
        max={tls.off.cycles}
      />
      {pipelined && tls.on.cycles > ideal && (
        <p style={{ color: "var(--warn)", margin: "10px 0 0" }}>{t(hazardNote(jobs, tls.on, ideal))}</p>
      )}
    </Stage>
  );
}

function hazardNote(jobs: readonly CpuJob[], tl: Timeline, ideal: number): Bi {
  const lost = tl.cycles - ideal;
  const [DECODE, EXECUTE, WRITE] = [1, 2, 3];
  const dep = jobs.findIndex((j, i) => j.needs !== undefined && tl.enter[i]![EXECUTE]! > tl.enter[i]![DECODE]! + 1);
  const needs = jobs[dep]?.needs;
  if (needs !== undefined) {
    const job = jobs[dep]!;
    const writtenAt = tl.enter[needs]![WRITE]! + 1;
    const source = jobs[needs]!.label;
    return {
      en: `${job.label} (${job.detail.en}) needs the result of ${source}, which isn't written until the end of cycle ${writtenAt}. So it waits. Stalls cost ${lost} extra cycle${lost === 1 ? "" : "s"}.`,
      ja: `${job.label}（${job.detail.ja}）は${source}の結果を必要としますが、その結果が書き込まれるのはサイクル${writtenAt}の終わりです。そのため、${job.label}は待ちます。ストールによって、全体で${lost}サイクル余分にかかります。`,
      fr: `${job.label} (${job.detail.fr}) a besoin du résultat de ${source}, qui n’est écrit qu’à la fin du cycle ${writtenAt}. Elle attend donc. Les suspensions coûtent ${lost} cycle${lost > 1 ? "s" : ""} de plus.`,
    };
  }
  const br = jobs[jobs.findIndex((j) => j.branch)]?.label;
  return {
    en: `The CPU can't fetch past ${br ?? "the jump"} until that jump has executed, so Fetch sits empty. That costs ${lost} extra cycles.`,
    ja: `${br ?? "ジャンプ"}の実行が終わるまで、CPUはその先の命令をフェッチできないので、フェッチのステージが空になります。そのぶん余分に${lost}サイクルかかります。`,
    fr: `Le processeur ne peut rien charger après ${br ?? "le saut"} tant que ce saut n’a pas été exécuté : l’étage de chargement reste vide. Cela coûte ${lost} cycles de plus.`,
  };
}

function ModeButton({
  on,
  onClick,
  children,
  subtle,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  subtle?: boolean;
}) {
  return (
    <button
      type="button"
      className={on && !subtle ? "btn primary" : "btn"}
      aria-pressed={on}
      onClick={onClick}
      style={
        subtle && on
          ? { borderColor: "var(--accent-2)", background: "color-mix(in srgb, var(--accent-2) 20%, var(--panel-2))" }
          : undefined
      }
    >
      {children}
    </button>
  );
}

function PlayControls({ play }: { play: ReturnType<typeof usePlayback> }) {
  return (
    <>
      <button type="button" className="btn primary" onClick={play.toggle}>
        <T {...(play.playing ? PLAY.pause : play.done ? PLAY.replay : PLAY.play)} />
      </button>
      <button type="button" className="btn" onClick={play.step} disabled={play.playing || play.done}>
        <T en="Step ›" ja="ステップ ›" fr="Étape ›" />
      </button>
      <button type="button" className="btn" onClick={play.reset}>
        <T en="↺ Reset" ja="↺ リセット" fr="↺ Réinitialiser" />
      </button>
    </>
  );
}

function Counter({ label, value }: { label: string; value: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2px 12px",
        borderLeft: "1px solid var(--line)",
      }}
    >
      <motion.b
        key={value}
        className="mono"
        initial={{ scale: 1.3, color: "var(--accent)" }}
        animate={{ scale: 1, color: "var(--text)" }}
        style={{ fontSize: "1.15rem" }}
      >
        {value}
      </motion.b>
      <span style={{ color: "var(--muted)", fontSize: ".75rem" }}>{label}</span>
    </span>
  );
}

function Compare({
  rows,
  unit,
  max,
}: {
  rows: { label: string; value: number; on: boolean }[];
  unit: string;
  max: number;
}) {
  return (
    <div style={{ display: "grid", gap: 6, marginTop: 14 }}>
      {rows.map((r) => (
        <div
          key={r.label}
          style={{
            display: "grid",
            gridTemplateColumns: "150px 1fr",
            gap: 10,
            alignItems: "center",
            opacity: r.on ? 1 : 0.55,
          }}
        >
          <span style={{ fontSize: ".9rem", fontWeight: r.on ? 700 : 400 }}>{r.label}</span>
          <div style={{ height: 22, background: "var(--panel-2)", borderRadius: 6, overflow: "hidden" }}>
            <motion.div
              initial={false}
              animate={{ width: `${(r.value / max) * 100}%` }}
              style={{
                height: "100%",
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingRight: 8,
                fontSize: ".8rem",
                fontWeight: 700,
                color: "var(--bg)",
                background: r.on ? "var(--accent)" : "var(--muted)",
                whiteSpace: "nowrap",
              }}
            >
              {r.value} {unit}
            </motion.div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Chip({ item, color, layoutId, stalled }: { item: Item; color: string; layoutId: string; stalled?: boolean }) {
  const t = useT();
  return (
    <motion.div
      layoutId={layoutId}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      title={item.detail ?? item.label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "3px 8px",
        borderRadius: 8,
        border: `2px solid ${color}`,
        background: "var(--bg)",
        fontWeight: 700,
        fontSize: ".85rem",
        whiteSpace: "nowrap",
      }}
    >
      {item.icon && <span aria-hidden>{item.icon}</span>}
      <span className={item.icon ? undefined : "mono"}>{item.label}</span>
      {stalled && <span aria-label={t({ en: "waiting", ja: "待っています", fr: "en attente" })}>⏸</span>}
    </motion.div>
  );
}

function Conveyor({
  stations,
  items,
  tl,
  tick,
  group,
  minSlot = 0,
}: {
  stations: Station[];
  items: Item[];
  tl: Timeline;
  tick: number;
  group: string;
  /** The narrowest a tray or station may get, so the widest chip fits inside it. */
  minSlot?: number;
}) {
  const t = useT();
  const cycle = tick - 1;
  const slots = tick === 0 ? stations.map(() => null) : occupants(tl, cycle);
  const started = (i: number) => tick > 0 && tl.enter[i]![0]! <= cycle;
  const finished = (i: number) => tick > 0 && tl.enter[i]![tl.stages - 1]! < cycle;
  const waiting = items.flatMap((_, i) => (started(i) ? [] : [i]));
  const done = items.flatMap((_, i) => (finished(i) ? [i] : []));
  const running = tick > 0 && done.length < items.length;
  const tray = (title: string, list: number[], color: string) => (
    <div style={{ flex: `1 1 ${Math.max(110, minSlot)}px`, minWidth: Math.max(100, minSlot) }}>
      <div
        style={{
          fontSize: ".75rem",
          color: "var(--muted)",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: ".06em",
          marginBottom: 4,
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 4,
          minHeight: 64,
          alignContent: "flex-start",
          padding: 6,
          borderRadius: 10,
          border: "1px dashed var(--line)",
        }}
      >
        {list.map((i) => (
          <Chip key={i} item={items[i]!} color={color} layoutId={`${group}-${i}`} />
        ))}
      </div>
    </div>
  );

  return (
    <LayoutGroup id={group}>
      <div style={{ display: "flex", gap: 8, alignItems: "stretch", flexWrap: "wrap", margin: "14px 0" }}>
        {tray(t({ en: "to do", ja: "これから", fr: "à faire" }), waiting, "var(--line)")}
        {stations.map((st, s) => {
          const job = slots[s];
          const cell = job === null || job === undefined ? null : cellAt(tl, job, cycle);
          return (
            <div key={st.name.en} style={{ flex: `1 1 ${Math.max(96, minSlot)}px`, minWidth: Math.max(92, minSlot) }}>
              <div
                style={{
                  fontSize: ".75rem",
                  color: st.color,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: ".06em",
                  marginBottom: 4,
                }}
              >
                {st.icon} {t(st.name)}
              </div>
              <motion.div
                animate={{
                  borderColor: job !== null && job !== undefined ? st.color : "var(--line)",
                  backgroundColor:
                    job !== null && job !== undefined
                      ? `color-mix(in srgb, ${st.color} 14%, var(--panel-2))`
                      : "var(--panel-2)",
                }}
                style={{
                  minHeight: 64,
                  display: "grid",
                  placeItems: "center",
                  padding: 6,
                  borderRadius: 10,
                  border: "2px solid var(--line)",
                }}
              >
                {job !== null && job !== undefined ? (
                  <Chip
                    key={job}
                    item={items[job]!}
                    color={st.color}
                    layoutId={`${group}-${job}`}
                    stalled={cell?.stalled}
                  />
                ) : (
                  <span style={{ color: "var(--muted)", fontSize: ".8rem" }}>{running ? t({ en: "○ empty", ja: "○ 空き", fr: "○ vide" }) : ""}</span>
                )}
              </motion.div>
            </div>
          );
        })}
        {tray(t({ en: "done ✓", ja: "完了 ✓", fr: "terminé ✓" }), done, "var(--good)")}
      </div>
    </LayoutGroup>
  );
}

const GRID_LABEL: Record<"hour" | "cycle", Bi> = {
  hour: { en: "Timeline grid. Each row is one basket, and each column is one hour.", ja: "タイムラインの表。各行が1回分の洗濯物、各列が1時間です。", fr: "Grille chronologique. Chaque ligne est un panier, et chaque colonne une heure." },
  cycle: { en: "Timeline grid. Each row is one instruction, and each column is one cycle.", ja: "タイムラインの表。各行が1つの命令、各列が1サイクルです。", fr: "Grille chronologique. Chaque ligne est une instruction, et chaque colonne un cycle." },
};

function CycleGrid({
  tl,
  items,
  stations,
  tick,
  columns,
  unit,
}: {
  tl: Timeline;
  items: Item[];
  stations: Station[];
  tick: number;
  columns: number;
  unit: "hour" | "cycle";
}) {
  const t = useT();
  const labelW = 150;
  const width = 820;
  const cellW = (width - labelW - 6) / columns;
  const rowH = 28;
  const top = 22;
  const height = top + items.length * rowH + 4;
  const current = tick - 1;

  return (
    <div style={{ overflowX: "auto", contain: "inline-size" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={t(GRID_LABEL[unit])}
        style={{ minWidth: 600 }}
      >
        <defs>
          <pattern
            id={`stall-${unit}`}
            width={6}
            height={6}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width={6} height={6} fill="var(--panel-2)" />
            <line x1={0} y1={0} x2={0} y2={6} stroke="var(--muted)" strokeWidth={2} />
          </pattern>
        </defs>
        {Array.from({ length: columns }, (_, c) => (
          <text
            key={c}
            x={labelW + c * cellW + cellW / 2}
            y={14}
            textAnchor="middle"
            fontSize={10}
            fill={c === current ? "var(--accent)" : "var(--muted)"}
            className="mono"
          >
            {c + 1}
          </text>
        ))}
        {current >= 0 && current < columns && (
          <motion.rect
            initial={false}
            animate={{ x: labelW + current * cellW }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            y={top - 2}
            width={cellW}
            height={items.length * rowH + 4}
            rx={4}
            fill="color-mix(in srgb, var(--accent) 10%, transparent)"
            stroke="var(--accent)"
            strokeOpacity={0.5}
          />
        )}
        {items.map((item, i) => {
          const y = top + i * rowH;
          return (
            <g key={i}>
              <text x={4} y={y + rowH / 2 + 4} fontSize={12} fill="var(--text)">
                {item.icon && <tspan>{item.icon} </tspan>}
                <tspan fontWeight={700} className={item.icon ? undefined : "mono"}>
                  {item.label}
                </tspan>
                {item.detail && (
                  <tspan fill="var(--muted)" className="mono" fontSize={10.5} dx={6}>
                    {item.detail}
                  </tspan>
                )}
              </text>
              <line x1={labelW} x2={width - 6} y1={y + rowH} y2={y + rowH} stroke="var(--line)" strokeOpacity={0.4} />
              {Array.from({ length: Math.min(tick, tl.cycles, columns) }, (_, c) => {
                const cell = cellAt(tl, i, c);
                if (!cell) return null;
                const st = stations[cell.stage]!;
                return (
                  <motion.g
                    key={c}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  >
                    <rect
                      x={labelW + c * cellW + 1.5}
                      y={y + 3}
                      width={cellW - 3}
                      height={rowH - 6}
                      rx={4}
                      fill={cell.stalled ? `url(#stall-${unit})` : st.color}
                      stroke={cell.stalled ? st.color : "none"}
                    />
                    <text
                      x={labelW + c * cellW + cellW / 2}
                      y={y + rowH / 2 + 4}
                      textAnchor="middle"
                      fontSize={cellW > 40 ? 14 : 11}
                      fontWeight={800}
                      fill={cell.stalled ? "var(--text)" : "var(--bg)"}
                    >
                      {cell.stalled ? "⏸" : cellW > 40 ? st.icon : st.name.en[0]}
                    </text>
                  </motion.g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
