import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Scene3D, useStill } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { useTicker } from "../../../components/ui";
import { RealPhotos } from "../../../components/RealPhotos";
import type { PhotoId } from "../../../photos";
import { T, useT, type Bi } from "../../../i18n";
import { DIES, PRINT_LAYERS, buildFabrication, type FabLabel, type FabStepId, type PrintLayerKind } from "./fabricationScene";

const LAYER_NAMES: Record<PrintLayerKind, Bi> = {
  transistors: { en: "transistors", ja: "トランジスタ" },
  insulation: { en: "insulation", ja: "絶縁膜" },
  copper: { en: "copper wiring", ja: "銅の配線" },
};

const VIEW: View = { azimuth: 16, elevation: 18 };

type FabStep = {
  id: FabStepId;
  label: Bi;
  text: Bi;
  photo: PhotoId;
};

const FAB_STEPS: readonly FabStep[] = [
  {
    id: "sand",
    label: { en: "Sand", ja: "砂" },
    text: {
      en: "It starts with sand. Quartz sand is silicon dioxide (SiO₂), made of silicon atoms bonded to oxygen atoms. Silicon is the second most common element in Earth's crust, so we won't run out.",
      ja: "始まりは砂です。石英の砂は二酸化ケイ素（SiO₂）、つまりシリコン原子に酸素原子が結びついたものです。シリコンは地球の地殻で2番目に多い元素なので、なくなる心配はありません。",
    },
    photo: "quartz-sand",
  },
  {
    id: "purify",
    label: { en: "Purify", ja: "精製" },
    text: {
      en: "The sand is heated with carbon in a furnace. The carbon pulls the oxygen away and leaves crude silicon. Chemical steps then clean it until it is 99.9999999% pure. That leaves about one stray atom in every billion.",
      ja: "砂を炭素といっしょに炉で高温に熱すると、炭素が酸素をうばい、純度の低いシリコンが残ります。そのあと化学的に不純物を取り除き、純度99.9999999%にします。混じり物の原子は、10億個に約1個しか残りません。",
    },
    photo: "purified-silicon",
  },
  {
    id: "ingot",
    label: { en: "Grow", ja: "結晶を育てる" },
    text: {
      en: "The pure silicon is melted in a crucible. A small seed crystal is dipped into the melt, then pulled up slowly while it spins. Atoms from the melt attach to it in the same pattern as the seed, and the crystal grows into one giant, nearly flawless cylinder called an ingot.",
      ja: "純粋なシリコンを、るつぼで溶かします。小さな種結晶をその中に浸し、回転させながらゆっくり引き上げます。溶けたシリコンの原子が種結晶と同じ並び方で次々にくっつき、結晶は欠陥がほとんどない巨大な円柱に育ちます。これをインゴットと呼びます。",
    },
    photo: "silicon-ingot",
  },
  {
    id: "wafer",
    label: { en: "Slice", ja: "薄く切る" },
    text: {
      en: "A diamond saw slices the ingot into thin discs called wafers. Each wafer is polished until it is smoother than a mirror.",
      ja: "ダイヤモンドのノコギリで、インゴットを薄い円盤に切り分けます。この円盤がウェハです。ウェハは1枚ずつ、鏡よりもなめらかになるまで磨かれます。",
    },
    photo: "blank-wafers",
  },
  {
    id: "print",
    label: { en: "Print", ja: "焼き付ける" },
    text: {
      en: "Photolithography means printing with light. A mask is a stencil of one layer of the circuit. Light shines through the mask onto a light-sensitive coating on the wafer. The lit areas are etched away or filled with new material. The next layer starts with a new coating and a new mask.",
      ja: "フォトリソグラフィとは、光で印刷することです。回路1層分の形にくり抜いた型紙を「マスク」といいます。マスクに光を通して、光に反応する膜を塗ったウェハに当てます。光が当たった部分は削り取られるか、新しい材料で埋められます。次の層は、新しい膜と新しいマスクで同じことをくり返します。",
    },
    photo: "photomask",
  },
  {
    id: "dice",
    label: { en: "Dice", ja: "切り分ける" },
    text: {
      en: "One wafer holds many copies of the chip. A saw cuts them apart, and each little square is called a die.",
      ja: "1枚のウェハには、同じチップがたくさん並んでいます。ノコギリでそれらを切り離します。切り分けた小さな四角の1つ1つを「ダイ」と呼びます。",
    },
    photo: "silicon-wafer",
  },
  {
    id: "package",
    label: { en: "Package", ja: "パッケージ" },
    text: {
      en: "Each die is tested and sealed in a package with metal contacts so it can connect to a circuit board. The result is the chip inside your laptop.",
      ja: "ダイを1つずつ検査し、金属の端子がついたパッケージに封じこめて、回路基板につなげるようにします。これが、ノートパソコンの中に入っているチップです。",
    },
    photo: "cpu-delidded",
  },
];

const DONE = PRINT_LAYERS.length;

/** What the labels on each step say. `phase` is the print layer being printed, or `DONE`. */
function stepLabels(phase: number, t: <V>(b: Bi<V>) => V): Record<FabStepId, Partial<Record<FabLabel, ReactNode>>> {
  const layer = PRINT_LAYERS[phase];
  return {
    sand: {
      sandHeap: <T en="quartz sand" ja="石英の砂" />,
      sandSi: "Si",
      sandO1: "O",
      sandO2: "O",
      sandFormula: <T en={<>SiO₂<br />one silicon + two oxygen atoms</>} ja={<>SiO₂<br />シリコン原子1個 + 酸素原子2個</>} />,
    },
    purify: {
      purifyMelt: <T en="molten silicon" ja="溶けたシリコン" />,
      purifyPure: (
        <>
          <span className="si-fab-big">99.9999999%</span>
          <br />
          <T en="pure silicon" ja="純粋なシリコン" />
          <br />
          <span className="si-fab-note">
            <T en={<>about 1 stray atom<br />in every billion</>} ja={<>混じり物の原子は<br />10億個に約1個</>} />
          </span>
        </>
      ),
    },
    ingot: {
      ingotPull: <T en="pulled up slowly while spinning" ja="ゆっくり回しながら引き上げる" />,
      ingotSeed: <T en="seed crystal" ja="種結晶" />,
      ingotCrystal: <T en={<>ingot: one nearly flawless<br />crystal, 30 cm across</>} ja={<>インゴット：欠陥がほぼない<br />1つの結晶、直径30 cm</>} />,
      ingotMelt: <T en="molten silicon" ja="溶けたシリコン" />,
    },
    wafer: {
      waferIngot: <T en="ingot" ja="インゴット" />,
      waferSaw: <T en="diamond saw" ja="ダイヤモンドのノコギリ" />,
      waferPolished: <T en={<>a polished wafer<br />30 cm across, under 1 mm thick</>} ja={<>磨き上げたウェハ<br />直径30 cm、厚さ1 mm未満</>} />,
    },
    print: {
      printUv: <T en="UV light" ja="紫外線（UV）" />,
      printMask: layer && <T en="mask" ja="マスク" />,
      printWafer: <T en="wafer" ja="ウェハ" />,
      printStatus: layer ? (
        <>
          {t({ en: `Layer ${phase + 1} of ${DONE}`, ja: `${phase + 1}層目（全${DONE}層）` })}
          <br />
          <span className={`si-fab-${layer.kind}`}>{t(LAYER_NAMES[layer.kind])}</span>
        </>
      ) : (
        <>
          {t({ en: `${DONE} layers done.`, ja: `${DONE}層が完成。` })}
          <br />
          <T en="Real chips use dozens of masks." ja="本物のチップではマスクを数十枚使う。" />
        </>
      ),
    },
    dice: {
      diceWafer: <T en="saw cuts" ja="ノコギリの切れ目" />,
      diceDie: (
        <>
          <T en="one die = one chip" ja="ダイ1個 = チップ1個" />
          <br />
          <span className="si-fab-note">
            {t({ en: `${DIES.length} on this small wafer, hundreds on a real one`, ja: `この小さなウェハに${DIES.length}個、本物のウェハなら数百個` })}
          </span>
        </>
      ),
    },
    package: {
      packageDie: <T en="die placed on a package" ja="ダイをパッケージに載せる" />,
      packageLid: <T en="metal lid spreads heat" ja="金属のふたで熱を逃がす" />,
      packagePins: <T en="pins connect to the board" ja="ピンで回路基板とつなぐ" />,
      packageTested: (
        <span className="si-fab-tested">
          <T en="✓ tested" ja="✓ 検査済み" />
        </span>
      ),
    },
  };
}

export function Fabrication() {
  const t = useT();
  const reduce = useStill();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState(0);
  const step = FAB_STEPS[index]!;
  const last = index === FAB_STEPS.length - 1;
  const printPhase = reduce ? DONE : phase;
  useTicker(step.id === "print" && !reduce, 1500, () => setPhase((p) => (p + 1) % (DONE + 1)));

  const go = (i: number) => {
    setIndex(i);
    setPhase(0);
  };

  return (
    <>
      <div className="si-pills" role="group" aria-label={t({ en: "Fabrication steps", ja: "製造の手順" })}>
        {FAB_STEPS.map((s, i) => (
          <button key={s.id} type="button" className={i === index ? "si-pill active" : "si-pill"} onClick={() => go(i)} aria-pressed={i === index}>
            <span className="si-pill-num">{i + 1}</span> {t(s.label)}
          </button>
        ))}
      </div>
      <Scene3D
        build={buildFabrication}
        state={{ step: step.id, phase: printPhase }}
        view={VIEW}
        title={{ en: `Step ${index + 1}: ${step.label.en}, a 3D model`, ja: `ステップ${index + 1}：${step.label.ja}の3Dモデル` }}
        labels={stepLabels(printPhase, t)[step.id]}
      />
      <div className="controls">
        <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}>
          <T en="← Back" ja="← 戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => go(last ? 0 : index + 1)}>
          {last ? <T en="Start over" ja="最初から" /> : <T en="Next step →" ja="次のステップ →" />}
        </button>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          className="si-step"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="si-caption">{t(step.text)}</p>
          <RealPhotos ids={[step.photo]} title={{ en: `Step ${index + 1} in real life`, ja: `ステップ${index + 1}の本物を見てみよう` }} />
        </motion.div>
      </AnimatePresence>
    </>
  );
}
