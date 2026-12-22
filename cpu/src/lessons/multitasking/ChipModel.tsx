import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Stage } from "../../components/ui";
import { useT, type Bi } from "../../i18n";
import { PARTS, type PartId } from "./chip3d";
import { createChipScene, type ChipScene } from "./chipScene";

interface PartInfo {
  readonly name: Bi;
  readonly material: Bi;
  readonly purpose: Bi;
  readonly swatch: string;
}

const INFO: Record<PartId, PartInfo> = {
  lid: {
    name: { en: "Heat spreader (the lid)", ja: "ヒートスプレッダ（ふた）" },
    material: {
      en: "Copper, plated with nickel. The patch underneath that touches the solder is plated with gold.",
      ja: "ニッケルでめっきした銅。はんだにふれる裏側の部分は、金でめっきされています。",
    },
    purpose: {
      en: "Spreads the heat of the small, hot dies over a wide surface for the cooler to take away. It also shields the dies from the cooler's pressure. The notches in its sides make room for capacitors.",
      ja: "小さくて熱いダイの熱を広い面に広げ、クーラーが運び去れるようにします。クーラーに押される力からダイを守る役目もあります。側面の切り欠きは、コンデンサを置く場所です。",
    },
    swatch: "#c9ccd2",
  },
  sealant: {
    name: { en: "Lid adhesive", ja: "ふたの接着剤" },
    material: { en: "A flexible adhesive", ja: "やわらかい接着剤" },
    purpose: {
      en: "Glues the lid's eight feet to the substrate. It stays a little soft, so the lid and the substrate can expand by different amounts as they heat up.",
      ja: "ふたの8本の足を基板に貼りつけます。少しやわらかいままなので、ふたと基板が熱でちがう量だけ伸びても、はがれません。",
    },
    swatch: "#2b2d31",
  },
  solder: {
    name: { en: "Solder layer", ja: "はんだの層" },
    material: { en: "A thin layer of metal solder, mostly indium", ja: "インジウムを主成分とする、うすい金属はんだ" },
    purpose: {
      en: "Bonds each die to the lid and fills the microscopic gaps between them. Air carries heat poorly, so without this layer the dies would overheat.",
      ja: "ダイとふたをくっつけ、そのあいだの目に見えないすき間をうめます。空気は熱を伝えにくいので、この層がないとダイが熱くなりすぎます。",
    },
    swatch: "#bfc4cc",
  },
  ccd: {
    name: { en: "Core die (CCD), ×2", ja: "コアのダイ（CCD）×2" },
    material: {
      en: "Silicon, 10.4 × 6.7 mm, with layers of copper wiring on its underside. Made on TSMC's 5 nm process.",
      ja: "シリコン。大きさは10.4 × 6.7mmで、下の面に銅の配線の層が重なっています。TSMCの5nmプロセスで作られています。",
    },
    purpose: {
      en: "Each die holds 8 complete cores and 32 MB of shared cache. These are the cores the scheduler hands out turns on.",
      ja: "1つのダイに、完全なコアが8個と、共有の32MBキャッシュがあります。スケジューラが順番を割り当てるのは、このコアです。",
    },
    swatch: "#122531",
  },
  iod: {
    name: { en: "I/O die", ja: "I/Oダイ" },
    material: {
      en: "Silicon, 12.5 × 9.7 mm, with copper wiring. Made on TSMC's 6 nm process.",
      ja: "シリコン。大きさは12.5 × 9.7mmで、銅の配線がのっています。TSMCの6nmプロセスで作られています。",
    },
    purpose: {
      en: "Connects the cores to everything else: the memory controller for the DDR5 RAM, 28 PCIe lanes for the graphics card and SSDs, and a small built-in GPU.",
      ja: "コアとほかのすべてをつなぎます。DDR5メモリのためのメモリコントローラ、グラフィックボードやSSDのための28本のPCIeレーン、小さな内蔵GPUがあります。",
    },
    swatch: "#122531",
  },
  bumps: {
    name: { en: "Solder bumps", ja: "はんだバンプ" },
    material: { en: "Tiny balls of tin-based solder", ja: "スズを主成分とする、小さなはんだの粒" },
    purpose: {
      en: "Each die is mounted face down, called flip chip. Thousands of bumps join the die's wiring to the substrate below it. Zoom in to see them.",
      ja: "ダイは表を下にして取りつけられます。これをフリップチップといいます。何千個ものバンプが、ダイの配線を下の基板につなぎます。拡大すると見えます。",
    },
    swatch: "#c9ccd2",
  },
  underfill: {
    name: { en: "Underfill", ja: "アンダーフィル" },
    material: { en: "Epoxy resin", ja: "エポキシ樹脂" },
    purpose: {
      en: "Fills the gap between each die and the substrate around the bumps. It holds the bumps in place so they don't crack as the chip heats and cools.",
      ja: "ダイと基板のあいだの、バンプのまわりのすき間をうめます。チップが熱くなったり冷えたりしても、バンプが割れないように支えます。",
    },
    swatch: "#8d9296",
  },
  caps: {
    name: { en: "Capacitors", ja: "コンデンサ" },
    material: {
      en: "Many thin ceramic layers stacked between metal electrodes (MLCC), with metal terminals on two ends",
      ja: "金属の電極のあいだに、うすいセラミックの層をたくさん重ねたもの（積層セラミックコンデンサ）。両はしに金属の端子があります",
    },
    purpose: {
      en: "Small stores of charge right next to the dies. When billions of transistors switch at once, they supply current faster than the distant power supply can, so the voltage stays steady.",
      ja: "ダイのすぐそばにある、小さな電気のたくわえです。何十億個ものトランジスタがいっせいに切り替わるとき、遠くの電源よりも速く電流を送り、電圧を安定させます。",
    },
    swatch: "#d3b58a",
  },
  substrate: {
    name: { en: "Package substrate", ja: "パッケージ基板" },
    material: {
      en: "Layers of fiberglass-reinforced resin with copper wiring between them, under a teal solder mask",
      ja: "ガラス繊維で強くした樹脂の層と、そのあいだの銅の配線。表面は青緑色のソルダーレジストでおおわれています",
    },
    purpose: {
      en: "Spreads the dies' tiny, tightly packed connections out to pads big enough to touch the socket. Its wires also carry data between the core dies and the I/O die. The gold triangle marks the corner that goes on the socket's triangle.",
      ja: "ダイの小さくて密な接続を、ソケットにふれられる大きさのパッドまで広げます。中の配線は、コアのダイとI/Oダイのあいだのデータも運びます。金色の三角は、ソケットの三角に合わせる角の目印です。",
    },
    swatch: "#00566c",
  },
  pads: {
    name: { en: "Contact pads", ja: "接点パッド" },
    material: { en: "Copper, plated with gold", ja: "金でめっきした銅" },
    purpose: {
      en: "1,718 flat pads press onto springy pins in the motherboard socket, called AM5. They carry power, ground, and every signal in and out of the chip. Turn the chip over to see them.",
      ja: "1,718個の平らなパッドが、AM5というマザーボードのソケットのばねのようなピンに押し当てられます。電源、グラウンド、チップに出入りするすべての信号を運びます。チップを裏返すと見えます。",
    },
    swatch: "#e0b85a",
  },
};

const MATERIAL_LABEL: Bi = { en: "Made of", ja: "材料" };
const PURPOSE_LABEL: Bi = { en: "What it does", ja: "役目" };
/** Pointer travel, in pixels, below which a press counts as a tap. */
const TAP_PX = 6;
const NARROW_PX = 520;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Active = { part: PartId; at: { x: number; y: number } | null };

export default function ChipModelStage() {
  const t = useT();
  const sceneRef = useRef<HTMLDivElement>(null);
  const chip = useRef<ChipScene | null>(null);
  const press = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const [size, setSize] = useState({ width: 600, height: 420 });
  const [apart, setApart] = useState(0.7);
  const [active, setActive] = useState<Active | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = sceneRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => setSize({ width: host.clientWidth, height: host.clientHeight }));
    ro.observe(host);
    try {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      chip.current = createChipScene(host, getComputedStyle(host).getPropertyValue("--accent").trim(), reduced);
    } catch {
      setFailed(true);
    }
    return () => {
      ro.disconnect();
      chip.current?.dispose();
      chip.current = null;
    };
  }, []);

  useEffect(() => chip.current?.setExplode(apart), [apart]);
  useEffect(() => chip.current?.setActive(active?.part ?? null), [active?.part]);

  const local = (e: ReactPointerEvent) => {
    const r = sceneRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const pickAt = (e: ReactPointerEvent): Active | null => {
    const part = chip.current?.pick(e.clientX, e.clientY) ?? null;
    return part ? { part, at: local(e) } : null;
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const p = press.current;
    if (p && p.id === e.pointerId) {
      if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) >= TAP_PX) {
        p.moved = true;
        setActive(null);
      }
      return;
    }
    if (e.pointerType === "mouse") setActive(pickAt(e));
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const p = press.current;
    press.current = null;
    if (p && p.id === e.pointerId && !p.moved) setActive(pickAt(e));
  };

  const { width, height } = size;
  const inline = width < NARROW_PX;
  const shown = active?.part;
  const tipAt = active?.at;
  const tipLeft = tipAt ? clamp(tipAt.x + 16, 8, Math.max(8, width - Math.min(300, width - 16) - 8)) : 8;

  const tip = shown && (
    <div
      className={inline ? "cm-tip inline" : "cm-tip"}
      style={
        inline
          ? undefined
          : !tipAt
            ? { left: 8, top: 8 }
            : tipAt.y > height / 2
              ? { left: tipLeft, bottom: height - tipAt.y + 16 }
              : { left: tipLeft, top: tipAt.y + 16 }
      }
      role="status"
    >
      <div className="cm-tip-name">{t(INFO[shown].name)}</div>
      <div>
        <span className="cm-tip-key">{t(MATERIAL_LABEL)}</span> {t(INFO[shown].material)}
      </div>
      <div>
        <span className="cm-tip-key">{t(PURPOSE_LABEL)}</span> {t(INFO[shown].purpose)}
      </div>
    </div>
  );

  return (
    <Stage
      title={{ en: "A modern CPU, taken apart", ja: "いまのCPUを分解してみよう" }}
      hint={{
        en: "Drag to turn the chip and scroll or pinch to zoom. Point at a part to see what it is. Turn it over to see the gold pads underneath.",
        ja: "ドラッグでチップを回し、スクロールかピンチで拡大縮小できます。部品を指すと、それが何かがわかります。裏返すと、金色のパッドが見えます。",
      }}
    >
      <div
        ref={sceneRef}
        className="cm-scene"
        role="img"
        aria-label={t({
          en: "3D model of an AMD Ryzen 9 7950X package: a heat spreader, solder, two core dies, an I/O die, solder bumps, underfill, capacitors, a substrate and 1,718 contact pads",
          ja: "AMD Ryzen 9 7950Xのパッケージの3Dモデル。ヒートスプレッダ、はんだ、2つのコアのダイ、I/Oダイ、はんだバンプ、アンダーフィル、コンデンサ、基板、1,718個の接点パッドがある",
        })}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (press.current = null)}
        onPointerLeave={(e) => e.pointerType === "mouse" && !press.current && setActive(null)}
      >
        {failed && (
          <p className="cm-failed">
            {t({ en: "This browser can't show 3D graphics (WebGL).", ja: "このブラウザでは3Dグラフィックス（WebGL）を表示できません。" })}
          </p>
        )}
        {!inline && tip}
      </div>

      {inline &&
        (tip || (
          <p className="cm-tip inline cm-tip-empty">
            {t({ en: "Tap a part to see what it is.", ja: "部品をタップすると、それが何かがわかります。" })}
          </p>
        ))}

      <div className="cm-parts">
        {PARTS.map((part) => (
          <button
            key={part}
            type="button"
            className={shown === part ? "cm-part on" : "cm-part"}
            style={{ "--cm-color": INFO[part].swatch } as CSSProperties}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive({ part, at: null })}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            onFocus={() => setActive({ part, at: null })}
            onBlur={() => setActive(null)}
            onClick={() => setActive({ part, at: null })}
          >
            <span className="cm-swatch" aria-hidden />
            {t(INFO[part].name)}
          </button>
        ))}
      </div>

      <div className="controls cm-controls">
        <label className="cm-slider">
          <span>{t({ en: "Pull apart", ja: "分解" })}</span>
          <input type="range" min={0} max={1} step={0.01} value={apart} onChange={(e) => setApart(Number(e.target.value))} />
        </label>
        <button type="button" className="btn" onClick={() => chip.current?.zoomBy(1 / 1.25)} aria-label={t({ en: "Zoom out", ja: "縮小" })}>
          −
        </button>
        <button type="button" className="btn" onClick={() => chip.current?.zoomBy(1.25)} aria-label={t({ en: "Zoom in", ja: "拡大" })}>
          +
        </button>
        <button type="button" className="btn" onClick={() => chip.current?.resetView()}>
          {t({ en: "Reset view", ja: "視点を戻す" })}
        </button>
      </div>
      <p className="cm-note">
        {t({
          en: "Drawn to scale, 40 mm across. Every pad, capacitor and die sits where it does on photos of a real Ryzen 7000 chip taken apart. The thinnest layers use typical thicknesses, because AMD doesn't publish them.",
          ja: "実際の縮尺（40mm四方）で描いています。パッド、コンデンサ、ダイは、分解した本物のRyzen 7000の写真と同じ位置にあります。いちばんうすい層は、AMDが厚さを公表していないので、よくある値を使っています。",
        })}
      </p>
    </Stage>
  );
}
