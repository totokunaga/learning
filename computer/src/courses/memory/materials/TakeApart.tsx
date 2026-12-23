import { Suspense, lazy, useState } from "react";
import { Stage } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { BOARD_LAYERS, PART_IDS, type BoardLayer, type PartId } from "./stick";
import type { StickLabel } from "./StickModel";

const StickModel = lazy(() => import("./StickModel"));

type PartText = { name: Bi; madeOf: Bi; job: Bi };

const PART_TEXT: Record<PartId, PartText> = {
  board: {
    name: { en: "Circuit board", ja: "基板" },
    madeOf: {
      en: "Sheets of fiberglass cloth glued with epoxy, with thin sheets of copper between them. A green coating covers the outside.",
      ja: "ガラス繊維の布をエポキシ樹脂で固めたシートと、薄い銅のシートを交互に重ねたものです。外側は緑色のコーティングでおおわれています。",
    },
    job: {
      en: "The copper is cut into thin paths called traces. They carry power and signals between the gold contacts and the chips. Fiberglass does not conduct, so it keeps the copper layers apart.",
      ja: "銅は、配線パターンと呼ばれる細い道の形に切り抜かれています。配線パターンは、金の端子とチップの間で電気と信号を運びます。ガラス繊維は電気を通さないので、銅の層どうしが触れ合いません。",
    },
  },
  chips: {
    name: { en: "DRAM chips", ja: "DRAMチップ" },
    madeOf: {
      en: "A thin piece of silicon, called a die, sealed in black epoxy plastic. Tiny balls of solder underneath join each chip to the copper in the board.",
      ja: "ダイと呼ばれる薄いシリコンの板を、黒いエポキシ樹脂で包んだものです。チップの裏にある小さなはんだの粒が、チップを基板の銅につないでいます。",
    },
    job: {
      en: "The die stores the bits. This stick has eight chips of 2 GB each, 16 GB in all.",
      ja: "ダイがビットを記憶します。このスティックには2 GBのチップが8個あり、全部で16 GBです。",
    },
  },
  contacts: {
    name: { en: "Gold contacts", ja: "金の端子" },
    madeOf: {
      en: "Copper pads plated with a layer of nickel, then a thin layer of gold on top.",
      ja: "銅の端子にニッケルの層をめっきし、その上に薄い金の層をめっきしたものです。",
    },
    job: {
      en: "They press against springs inside the motherboard slot. A DDR5 stick has 288 of them, 144 on each side. The notch fits only a DDR5 slot, so the stick cannot go in backwards.",
      ja: "マザーボードのスロットの中にあるばねに押し当てられます。DDR5のスティックには288個あり、片面に144個ずつ並んでいます。切り欠きはDDR5のスロットにしか合わないので、逆向きには差し込めません。",
    },
  },
  spd: {
    name: { en: "SPD chip", ja: "SPDチップ" },
    madeOf: {
      en: "A tiny silicon chip in a plastic package, much smaller than the DRAM chips.",
      ja: "プラスチックのパッケージに入った小さなシリコンのチップで、DRAMチップよりずっと小さいものです。",
    },
    job: {
      en: "It is a small memory that records the stick's size and how fast it can run. The computer reads it when it starts up. On DDR5 sticks, this chip also measures the temperature.",
      ja: "スティックの説明を記録した小さなメモリです。容量や、どれだけ速く動けるかが書かれています。コンピュータは起動するときにこれを読みます。DDR5のスティックでは、このチップが温度も測ります。",
    },
  },
};

const LAYER_LABEL: Record<Exclude<BoardLayer, "coating">, Bi> = {
  copper: { en: "copper", ja: "銅" },
  fiberglass: { en: "fiberglass", ja: "ガラス繊維" },
};

/** Layer labels sit on the strip of each sheet that shows above the one in front of it, spread out so they do not cover each other. */
const LABELS: readonly StickLabel[] = [
  { part: "chips", piece: 5, at: { x: 0.5, y: 1, z: 1 }, side: "above", text: { en: "DRAM chips × 8", ja: "DRAMチップ × 8" } },
  { part: "spd", piece: 0, at: { x: 0.5, y: 0, z: 1 }, side: "below", text: PART_TEXT.spd.name },
  { part: "contacts", piece: 0, at: { x: 0.85, y: 0, z: 1 }, side: "below", text: PART_TEXT.contacts.name },
  { part: "board", piece: 0, at: { x: 0.12, y: 1, z: 1 }, side: "below", text: { en: "circuit board", ja: "基板" } },
  ...BOARD_LAYERS.flatMap((layer, i): StickLabel[] =>
    layer === "coating" ? [] : [{ part: "board", piece: i, at: { x: 0.3 + 0.2 * i, y: 1, z: 1 }, side: "below", text: LAYER_LABEL[layer] }],
  ),
];

export function TakeApart() {
  const t = useT();
  const [apart, setApart] = useState(false);
  const [picked, setPicked] = useState<PartId | null>(null);
  const text = picked ? PART_TEXT[picked] : null;

  return (
    <Stage
      title={{ en: "Take apart a RAM stick", ja: "RAMスティックを分解しよう" }}
      hint={{
        en: 'Press "Take it apart", then click any part to see what it is made of and what it does. Click an empty spot to see every part again. Drag the stick to turn it.',
        ja: "「分解する」を押してから、好きな部品をクリックしましょう。何でできていて、どんな役目なのかがわかります。何もないところをクリックすると、すべての部品がもう一度見えます。スティックはドラッグすると回せます。",
      }}
    >
      <div className="materials-stick" role="img" aria-label={t({ en: "A 3D model of a DDR5 RAM stick, seen from the front", ja: "正面から見たDDR5のRAMスティックの3Dモデル" })}>
        <Suspense
          fallback={
            <p className="materials-stick-note">
              <T en="Loading the 3D model" ja="3Dモデルを読み込んでいます" />
            </p>
          }
        >
          <StickModel apart={apart} picked={picked} onPick={setPicked} labels={LABELS} />
        </Suspense>
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setApart((a) => !a)}>
          {apart ? <T en="Put it back together" ja="元に戻す" /> : <T en="Take it apart" ja="分解する" />}
        </button>
        <div className="materials-pills" role="group" aria-label={t({ en: "Parts", ja: "部品" })}>
          {PART_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={picked === id ? "materials-pill active" : "materials-pill"}
              aria-pressed={picked === id}
              onClick={() => setPicked(id)}
            >
              {t(PART_TEXT[id].name)}
            </button>
          ))}
        </div>
      </div>

      <div className="materials-info" aria-live="polite">
        {text ? (
          <>
            <strong>{t(text.name)}</strong>
            <p>
              <span className="materials-info-key">
                <T en="Made of" ja="材料" />
              </span>
              {t(text.madeOf)}
            </p>
            <p>
              <span className="materials-info-key">
                <T en="Job" ja="役目" />
              </span>
              {t(text.job)}
            </p>
          </>
        ) : (
          <p className="materials-info-empty">
            <T en="Pick a part to read about it." ja="部品を選ぶと、ここに説明が出ます。" />
          </p>
        )}
      </div>
    </Stage>
  );
}
