import { useState } from "react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { Stage } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { ZOOM_LEVELS, formatNm, type Size, type ZoomLevelId } from "./stick";
import { buildZoom } from "./zoomScene";

type LevelText = { name: Bi; what: Bi; fact: Bi };

const LEVEL_TEXT: Record<ZoomLevelId, LevelText> = {
  stick: {
    name: { en: "RAM stick", ja: "RAMスティック" },
    what: {
      en: "Eight DRAM chips sit in a row on the circuit board.",
      ja: "基板の上に、8個のDRAMチップが1列に並んでいます。",
    },
    fact: { en: "16 GB, which is about 137 billion bits.", ja: "16 GB、つまり約1370億ビットです。" },
  },
  chip: {
    name: { en: "One DRAM chip", ja: "DRAMチップ1個" },
    what: {
      en: "Here the black plastic is drawn see-through. The silicon die sits inside it.",
      ja: "ここでは黒いプラスチックを透かして描いています。中にシリコンのダイが入っています。",
    },
    fact: { en: "Each chip holds 2 GB, one eighth of the stick.", ja: "チップ1個で2 GB、スティック全体の8分の1を記憶します。" },
  },
  die: {
    name: { en: "The silicon die", ja: "シリコンのダイ" },
    what: {
      en: "The die is split into 32 parts called banks. The strip in the middle holds the circuits that connect the banks to the outside.",
      ja: "ダイは、バンクと呼ばれる32個の部分に分かれています。真ん中の帯には、バンクを外部とつなぐ回路があります。",
    },
    fact: { en: "One die holds about 17 billion cells.", ja: "ダイ1枚に、約170億個のセルがあります。" },
  },
  array: {
    name: { en: "Cells inside a bank", ja: "バンクの中のセル" },
    what: {
      en: "Word lines run across and bit lines run down. Each cell sits next to where one word line meets one bit line. The next lesson shows what these wires and the sense amplifiers do.",
      ja: "ワード線が横に、ビット線が縦に走っています。セルは、ワード線とビット線が交わるところに1つずつあります。これらの配線とセンスアンプのはたらきは、次のレッスンで見ます。",
    },
    fact: { en: "A bank has tens of thousands of rows of cells.", ja: "1つのバンクには、セルの行が何万本もあります。" },
  },
  cell: {
    name: { en: "One cell", ja: "セル1個" },
    what: {
      en: "A cell is one transistor and one capacitor. The capacitor holds one bit as electric charge.",
      ja: "トランジスタ1個とコンデンサ1個でできています。コンデンサが、1ビットを電荷としてためています。",
    },
    fact: {
      en: "More than 500 cells in a row would fit across one human hair.",
      ja: "セルを500個以上1列に並べても、髪の毛1本の太さにおさまります。",
    },
  },
};

const SIZE_WORD: Record<Size["bound"], Bi<(s: string) => string>> = {
  about: { en: (s) => `about ${s}`, ja: (s) => `約${s}` },
  under: { en: (s) => `under ${s}`, ja: (s) => `${s}未満` },
};

const VIEW: View = { azimuth: 12, elevation: 42, orbit: { azimuth: 40, elevation: [15, 80] } };

export function ZoomIn() {
  const t = useT();
  const [level, setLevel] = useState(0);
  const current = ZOOM_LEVELS[level]!;
  const text = LEVEL_TEXT[current.id];
  const last = ZOOM_LEVELS.length - 1;
  const go = (to: number) => setLevel(Math.min(last, Math.max(0, to)));

  return (
    <Stage
      title={{ en: "Zoom in", ja: "ズームしてみよう" }}
      hint={{
        en: 'Press "Zoom in", or click the outlined box, to enlarge what is inside it. Keep zooming until you reach one cell. Drag to turn the model. Only the stick is drawn to scale.',
        ja: "「ズームイン」を押すか、色のついた枠をクリックすると、枠の中が拡大されます。セル1個まで進んでみましょう。ドラッグすると向きを変えられます。実際の比率で描いているのはスティックだけです。",
      }}
    >
      <Scene3D
        build={buildZoom}
        state={{ level }}
        view={VIEW}
        aspect={2}
        title={{ en: `3D model, zoom level: ${text.name.en}`, ja: `3Dモデル、ズームの段階：${text.name.ja}` }}
        labels={{
          length: "133 mm",
          epoxy: <T en="epoxy plastic" ja="エポキシ樹脂" />,
          die: <T en="silicon die" ja="シリコンのダイ" />,
          banks: <T en="32 banks" ja="32個のバンク" />,
          pads: <T en="control circuits and pads" ja="制御回路とパッド" />,
          wordLine: <T en="word line" ja="ワード線" />,
          bitLine: <T en="bit line" ja="ビット線" />,
          senseAmps: <T en="sense amplifiers" ja="センスアンプ" />,
          cellWordLine: <T en="word line" ja="ワード線" />,
          cellBitLine: <T en="bit line" ja="ビット線" />,
          transistor: <T en="transistor" ja="トランジスタ" />,
          capacitor: (
            <>
              <T en="capacitor" ja="コンデンサ" />
              <br />
              <T en="full of charge = 1" ja="電荷が満タン = 1" />
            </>
          ),
        }}
        onPick={(id) => id === "focus" && go(level + 1)}
      />

      <div className="materials-levels" role="group" aria-label={t({ en: "Zoom levels", ja: "ズームの段階" })}>
        {ZOOM_LEVELS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            className={i === level ? "materials-pill active" : "materials-pill"}
            aria-pressed={i === level}
            onClick={() => go(i)}
          >
            <span className="materials-pill-num">{i + 1}</span> {t(LEVEL_TEXT[l.id].name)}
          </button>
        ))}
      </div>

      <div className="materials-level-card" aria-live="polite">
        <div className="materials-level-head">
          <strong>{t(text.name)}</strong>
          <span className="materials-size">{t(SIZE_WORD[current.size.bound])(formatNm(current.size.nm))}</span>
        </div>
        <p>{t(text.what)}</p>
        <p className="materials-level-fact">{t(text.fact)}</p>
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => go(level - 1)} disabled={level === 0}>
          <T en="↑ Zoom out" ja="↑ ズームアウト" />
        </button>
        <button type="button" className="btn primary" onClick={() => go(level + 1)} disabled={level === last}>
          <T en="Zoom in ↓" ja="ズームイン ↓" />
        </button>
      </div>
    </Stage>
  );
}
