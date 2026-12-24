import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Scene3D, useStill } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { useTicker } from "../../../components/ui";
import { RealPhotos } from "../../../components/RealPhotos";
import type { PhotoId } from "../../../photos";
import { pick, T, useT, type Bi } from "../../../i18n";
import { DIES, PRINT_LAYERS, buildFabrication, type FabLabel, type FabStepId, type PrintLayerKind } from "./fabricationScene";

const LAYER_NAMES: Record<PrintLayerKind, Bi> = {
  transistors: { en: "transistors", ja: "トランジスタ", fr: "transistors" },
  insulation: { en: "insulation", ja: "絶縁膜", fr: "isolant" },
  copper: { en: "copper wiring", ja: "銅の配線", fr: "fils de cuivre" },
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
    label: { en: "Sand", ja: "砂", fr: "Sable" },
    text: {
      en: "It starts with sand. Quartz sand is silicon dioxide (SiO₂), made of silicon atoms bonded to oxygen atoms. Silicon is the second most common element in Earth's crust, so we won't run out.",
      ja: "始まりは砂です。石英の砂は二酸化ケイ素（SiO₂）、つまりシリコン原子に酸素原子が結びついたものです。シリコンは地球の地殻で2番目に多い元素なので、なくなる心配はありません。",
      fr: "Tout commence avec du sable. Le sable de quartz est du dioxyde de silicium (SiO₂) : des atomes de silicium liés à des atomes d’oxygène. Le silicium est le deuxième élément le plus abondant de la croûte terrestre : nous n’en manquerons pas.",
    },
    photo: "quartz-sand",
  },
  {
    id: "purify",
    label: { en: "Purify", ja: "精製", fr: "Purification" },
    text: {
      en: "The sand is heated with carbon in a furnace. The carbon pulls the oxygen away and leaves crude silicon. Chemical steps then clean it until it is 99.9999999% pure. That leaves about one stray atom in every billion.",
      ja: "砂を炭素といっしょに炉で高温に熱すると、炭素が酸素をうばい、純度の低いシリコンが残ります。そのあと化学的に不純物を取り除き、純度99.9999999%にします。混じり物の原子は、10億個に約1個しか残りません。",
      fr: "Le sable est chauffé avec du carbone dans un four. Le carbone arrache l’oxygène et laisse du silicium brut. Des étapes chimiques le purifient ensuite jusqu’à 99,9999999 %. Il reste alors environ un atome étranger sur un milliard.",
    },
    photo: "purified-silicon",
  },
  {
    id: "ingot",
    label: { en: "Grow", ja: "結晶を育てる", fr: "Croissance" },
    text: {
      en: "The pure silicon is melted in a crucible. A small seed crystal is dipped into the melt, then pulled up slowly while it spins. Atoms from the melt attach to it in the same pattern as the seed, and the crystal grows into one giant, nearly flawless cylinder called an ingot.",
      ja: "純粋なシリコンを、るつぼで溶かします。小さな種結晶をその中に浸し、回転させながらゆっくり引き上げます。溶けたシリコンの原子が種結晶と同じ並び方で次々にくっつき、結晶は欠陥がほとんどない巨大な円柱に育ちます。これをインゴットと呼びます。",
      fr: "Le silicium pur est fondu dans un creuset. On plonge un petit germe cristallin dans le bain, puis on le remonte lentement en le faisant tourner. Les atomes du bain s’y fixent selon le même motif que le germe, et le cristal grandit en un énorme cylindre presque sans défaut, appelé lingot.",
    },
    photo: "silicon-ingot",
  },
  {
    id: "wafer",
    label: { en: "Slice", ja: "薄く切る", fr: "Tranchage" },
    text: {
      en: "A diamond saw slices the ingot into thin discs called wafers. Each wafer is polished until it is smoother than a mirror.",
      ja: "ダイヤモンドのノコギリで、インゴットを薄い円盤に切り分けます。この円盤がウェハです。ウェハは1枚ずつ、鏡よりもなめらかになるまで磨かれます。",
      fr: "Une scie diamantée tranche le lingot en disques fins appelés wafers (ou plaquettes). Chaque wafer est poli jusqu’à être plus lisse qu’un miroir.",
    },
    photo: "blank-wafers",
  },
  {
    id: "print",
    label: { en: "Print", ja: "焼き付ける", fr: "Impression" },
    text: {
      en: "Photolithography means printing with light. A mask is a stencil of one layer of the circuit. Light shines through the mask onto a light-sensitive coating on the wafer. The lit areas are etched away or filled with new material. The next layer starts with a new coating and a new mask.",
      ja: "フォトリソグラフィとは、光で印刷することです。回路1層分の形にくり抜いた型紙を「マスク」といいます。マスクに光を通して、光に反応する膜を塗ったウェハに当てます。光が当たった部分は削り取られるか、新しい材料で埋められます。次の層は、新しい膜と新しいマスクで同じことをくり返します。",
      fr: "La photolithographie, c’est imprimer avec de la lumière. Un masque est un pochoir d’une couche du circuit. La lumière traverse le masque et tombe sur un revêtement photosensible qui couvre le wafer. Les zones éclairées sont gravées ou remplies d’un nouveau matériau. La couche suivante commence avec un nouveau revêtement et un nouveau masque.",
    },
    photo: "photomask",
  },
  {
    id: "dice",
    label: { en: "Dice", ja: "切り分ける", fr: "Découpe" },
    text: {
      en: "One wafer holds many copies of the chip. A saw cuts them apart, and each little square is called a die.",
      ja: "1枚のウェハには、同じチップがたくさん並んでいます。ノコギリでそれらを切り離します。切り分けた小さな四角の1つ1つを「ダイ」と呼びます。",
      fr: "Un wafer contient de nombreuses copies de la puce. Une scie les sépare, et chaque petit carré s’appelle une puce, ou « die » en anglais.",
    },
    photo: "silicon-wafer",
  },
  {
    id: "package",
    label: { en: "Package", ja: "パッケージ", fr: "Mise en boîtier" },
    text: {
      en: "Each die is tested and sealed in a package with metal contacts so it can connect to a circuit board. The result is the chip inside your laptop.",
      ja: "ダイを1つずつ検査し、金属の端子がついたパッケージに封じこめて、回路基板につなげるようにします。これが、ノートパソコンの中に入っているチップです。",
      fr: "Chaque puce est testée puis scellée dans un boîtier muni de contacts métalliques, pour pouvoir se brancher sur une carte électronique. Le résultat est la puce qui se trouve dans votre ordinateur portable.",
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
      sandHeap: <T en="quartz sand" ja="石英の砂" fr="sable de quartz" />,
      sandSi: "Si",
      sandO1: "O",
      sandO2: "O",
      sandFormula: <T en={<>SiO₂<br />one silicon + two oxygen atoms</>} ja={<>SiO₂<br />シリコン原子1個 + 酸素原子2個</>} fr={<>SiO₂<br />un atome de silicium + deux d’oxygène</>} />,
    },
    purify: {
      purifyMelt: <T en="molten silicon" ja="溶けたシリコン" fr="silicium fondu" />,
      purifyPure: (
        <>
          <span className="si-fab-big">
            <T en="99.9999999%" ja="99.9999999%" fr="99,9999999 %" />
          </span>
          <br />
          <T en="pure silicon" ja="純粋なシリコン" fr="silicium pur" />
          <br />
          <span className="si-fab-note">
            <T en={<>about 1 stray atom<br />in every billion</>} ja={<>混じり物の原子は<br />10億個に約1個</>} fr={<>environ 1 atome étranger<br />sur un milliard</>} />
          </span>
        </>
      ),
    },
    ingot: {
      ingotPull: <T en="pulled up slowly while spinning" ja="ゆっくり回しながら引き上げる" fr="remonté lentement en tournant" />,
      ingotSeed: <T en="seed crystal" ja="種結晶" fr="germe cristallin" />,
      ingotCrystal: <T en={<>ingot: one nearly flawless<br />crystal, 30 cm across</>} ja={<>インゴット：欠陥がほぼない<br />1つの結晶、直径30 cm</>} fr={<>lingot : un cristal<br />quasi parfait de 30 cm</>} />,
      ingotMelt: <T en="molten silicon" ja="溶けたシリコン" fr="silicium fondu" />,
    },
    wafer: {
      waferIngot: <T en="ingot" ja="インゴット" fr="lingot" />,
      waferSaw: <T en="diamond saw" ja="ダイヤモンドのノコギリ" fr="scie diamantée" />,
      waferPolished: <T en={<>a polished wafer<br />30 cm across, under 1 mm thick</>} ja={<>磨き上げたウェハ<br />直径30 cm、厚さ1 mm未満</>} fr={<>wafer poli de 30 cm,<br />moins de 1 mm d’épaisseur</>} />,
    },
    print: {
      printUv: <T en="UV light" ja="紫外線（UV）" fr="lumière UV" />,
      printMask: layer && <T en="mask" ja="マスク" fr="masque" />,
      printWafer: <T en="wafer" ja="ウェハ" fr="wafer" />,
      printStatus: layer ? (
        <>
          {t({ en: `Layer ${phase + 1} of ${DONE}`, ja: `${phase + 1}層目（全${DONE}層）`, fr: `Couche ${phase + 1} sur ${DONE}` })}
          <br />
          <span className={`si-fab-${layer.kind}`}>{t(LAYER_NAMES[layer.kind])}</span>
        </>
      ) : (
        <>
          {t({ en: `${DONE} layers done.`, ja: `${DONE}層が完成。`, fr: `${DONE} couches terminées.` })}
          <br />
          <T en="Real chips use dozens of masks." ja="本物のチップではマスクを数十枚使う。" fr="Les vraies puces utilisent des dizaines de masques." />
        </>
      ),
    },
    dice: {
      diceWafer: <T en="saw cuts" ja="ノコギリの切れ目" fr="traits de scie" />,
      diceDie: (
        <>
          <T en="one die = one chip" ja="ダイ1個 = チップ1個" fr="1 die = 1 puce" />
          <br />
          <span className="si-fab-note">
            {t({ en: `${DIES.length} on this small wafer, hundreds on a real one`, ja: `この小さなウェハに${DIES.length}個、本物のウェハなら数百個`, fr: `${DIES.length} sur ce petit wafer, des centaines sur un vrai` })}
          </span>
        </>
      ),
    },
    package: {
      packageDie: <T en="die placed on a package" ja="ダイをパッケージに載せる" fr="die posé sur un boîtier" />,
      packageLid: <T en="metal lid spreads heat" ja="金属のふたで熱を逃がす" fr="le capot métallique répartit la chaleur" />,
      packagePins: <T en="pins connect to the board" ja="ピンで回路基板とつなぐ" fr="les broches se branchent sur la carte" />,
      packageTested: (
        <span className="si-fab-tested">
          <T en="✓ tested" ja="✓ 検査済み" fr="✓ testée" />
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
      <div className="si-pills" role="group" aria-label={t({ en: "Fabrication steps", ja: "製造の手順", fr: "Étapes de fabrication" })}>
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
        title={{ en: `Step ${index + 1}: ${step.label.en}, a 3D model`, ja: `ステップ${index + 1}：${step.label.ja}の3Dモデル`, fr: `Étape ${index + 1} : ${pick(step.label, "fr")}, un modèle 3D` }}
        labels={stepLabels(printPhase, t)[step.id]}
      />
      <div className="controls">
        <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}>
          <T en="← Back" ja="← 戻る" fr="← Retour" />
        </button>
        <button type="button" className="btn primary" onClick={() => go(last ? 0 : index + 1)}>
          {last ? <T en="Start over" ja="最初から" fr="Recommencer" /> : <T en="Next step →" ja="次のステップ →" fr="Étape suivante →" />}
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
          <RealPhotos ids={[step.photo]} title={{ en: `Step ${index + 1} in real life`, ja: `ステップ${index + 1}の本物を見てみよう`, fr: `Étape ${index + 1} en vrai` }} />
        </motion.div>
      </AnimatePresence>
    </>
  );
}
