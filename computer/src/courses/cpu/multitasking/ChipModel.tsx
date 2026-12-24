import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Stage } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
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
    name: { en: "Heat spreader (the lid)", ja: "ヒートスプレッダ（ふた）", fr: "Diffuseur thermique (le capot)" },
    material: {
      en: "Copper, plated with nickel. The patch underneath that touches the solder is plated with gold.",
      ja: "ニッケルでめっきした銅。はんだにふれる裏側の部分は、金でめっきされています。",
      fr: "Cuivre recouvert de nickel. La zone du dessous, en contact avec la soudure, est recouverte d’or.",
    },
    purpose: {
      en: "Spreads the heat from the small, hot dies over a wide surface, where the cooler can carry it away. It also keeps the cooler's clamping force off the dies. The notches in its sides make room for capacitors.",
      ja: "小さくて熱いダイの熱を広い面に広げて、クーラーへ逃がします。クーラーを押しつける力からダイを守る役目もあります。側面の切り欠きは、コンデンサをよけるためのものです。",
      fr: "Répartit la chaleur des petites puces brûlantes sur une large surface, d’où le refroidisseur peut l’évacuer. Il protège aussi les puces de la force de serrage du refroidisseur. Les encoches sur ses côtés laissent de la place aux condensateurs.",
    },
    swatch: "#c9ccd2",
  },
  sealant: {
    name: { en: "Lid adhesive", ja: "ふたの接着剤", fr: "Colle du capot" },
    material: { en: "A flexible adhesive", ja: "やわらかい接着剤", fr: "Une colle souple" },
    purpose: {
      en: "Glues the lid's eight feet to the substrate. It stays slightly soft, so the lid and the substrate can expand by different amounts as they heat up without coming apart.",
      ja: "ふたの8本の足を基板に貼りつけます。固まったあとも少しやわらかいので、熱でふたと基板の伸び方がちがっても、はがれません。",
      fr: "Colle les huit pieds du capot au substrat. Elle reste un peu souple : le capot et le substrat peuvent ainsi se dilater différemment en chauffant sans se décoller.",
    },
    swatch: "#2b2d31",
  },
  solder: {
    name: { en: "Solder layer", ja: "はんだの層", fr: "Couche de soudure" },
    material: { en: "A thin layer of metal solder, mostly indium", ja: "インジウムを主成分とする、うすい金属はんだ", fr: "Une fine couche de soudure métallique, surtout de l’indium" },
    purpose: {
      en: "Bonds each die to the lid and fills the microscopic gaps between them. Air carries heat poorly, so without this layer the dies would overheat.",
      ja: "ダイとふたをくっつけ、そのあいだのごく小さなすき間をうめます。空気は熱を伝えにくいので、この層がないとダイが熱くなりすぎます。",
      fr: "Lie chaque puce au capot et comble les espaces microscopiques entre eux. L’air conduit mal la chaleur : sans cette couche, les puces surchaufferaient.",
    },
    swatch: "#bfc4cc",
  },
  ccd: {
    name: { en: "Core die (CCD), ×2", ja: "コアのダイ（CCD）×2", fr: "Puce de cœurs (CCD), ×2" },
    material: {
      en: "Silicon, 10.4 × 6.7 mm, with layers of copper wiring on its underside. Made on TSMC's 5 nm process.",
      ja: "シリコン。大きさは10.4 × 6.7mmで、下の面には銅の配線が何層にも重なっています。TSMCの5nmプロセスで作られています。",
      fr: "Silicium, 10,4 × 6,7 mm, avec des couches de pistes en cuivre sur sa face inférieure. Fabriquée avec le procédé 5 nm de TSMC.",
    },
    purpose: {
      en: "Each die holds 8 complete cores and 32 MB of shared cache. These are the cores that the scheduler shares between programs.",
      ja: "1枚のダイに、完全なコア8個と、それらが共有する32MBのキャッシュがのっています。スケジューラは、このコアをプログラムに順番に使わせます。",
      fr: "Chaque puce contient 8 cœurs complets et 32 MB de cache partagé. Ce sont ces cœurs que l’ordonnanceur partage entre les programmes.",
    },
    swatch: "#122531",
  },
  iod: {
    name: { en: "I/O die", ja: "I/Oダイ", fr: "Puce d’E/S" },
    material: {
      en: "Silicon, 12.5 × 9.7 mm, with copper wiring. Made on TSMC's 6 nm process.",
      ja: "シリコン。大きさは12.5 × 9.7mmで、銅の配線があります。TSMCの6nmプロセスで作られています。",
      fr: "Silicium, 12,5 × 9,7 mm, avec des pistes en cuivre. Fabriquée avec le procédé 6 nm de TSMC.",
    },
    purpose: {
      en: "Connects the cores to everything else. It holds the circuit that talks to RAM, connections for the graphics card and SSDs, and a small graphics processor.",
      ja: "コアと、コンピュータのほかの部分をつなぎます。RAMとやりとりする回路、グラフィックボードやSSDとの接続、小さな画像処理用の回路を持っています。",
      fr: "Relie les cœurs à tout le reste. Elle contient le circuit qui dialogue avec la RAM, les connexions vers la carte graphique et les SSD, et un petit processeur graphique.",
    },
    swatch: "#122531",
  },
  bumps: {
    name: { en: "Solder bumps", ja: "はんだバンプ", fr: "Microbilles de soudure" },
    material: { en: "Tiny balls of tin-based solder", ja: "スズを主成分とする、小さなはんだの粒", fr: "De minuscules billes de soudure à base d’étain" },
    purpose: {
      en: "Each die is mounted face down, a method called flip chip. Thousands of bumps join the die's wiring to the substrate below it. Zoom in to see them.",
      ja: "ダイは表を下にして取りつけられます。これをフリップチップといいます。何千個ものバンプが、ダイの配線を下の基板につなぎます。拡大すると見えます。",
      fr: "Chaque puce est montée face vers le bas, une méthode appelée flip chip (puce retournée). Des milliers de microbilles relient les pistes de la puce au substrat situé dessous. Zoomez pour les voir.",
    },
    swatch: "#c9ccd2",
  },
  underfill: {
    name: { en: "Underfill", ja: "アンダーフィル", fr: "Résine de remplissage" },
    material: { en: "Epoxy resin", ja: "エポキシ樹脂", fr: "Résine époxy" },
    purpose: {
      en: "Fills the gap between each die and the substrate around the bumps. It holds the bumps in place so they don't crack as the chip heats and cools.",
      ja: "ダイと基板のあいだで、バンプのまわりのすき間をうめます。チップが熱くなったり冷えたりしても、バンプが割れないように支えます。",
      fr: "Comble l’espace entre chaque puce et le substrat, autour des microbilles. Elle maintient les microbilles en place pour qu’elles ne se fissurent pas quand la puce chauffe puis refroidit.",
    },
    swatch: "#8d9296",
  },
  caps: {
    name: { en: "Capacitors", ja: "コンデンサ", fr: "Condensateurs" },
    material: {
      en: "Thin layers of ceramic stacked between metal electrodes (an MLCC), with a metal terminal at each end",
      ja: "うすいセラミックと金属の電極を何層にも重ねたもの（積層セラミックコンデンサ）。両端に金属の端子があります",
      fr: "De fines couches de céramique empilées entre des électrodes métalliques (un MLCC), avec une borne métallique à chaque bout",
    },
    purpose: {
      en: "Hold small amounts of charge right next to the dies. When billions of transistors switch at once, they deliver current faster than the distant power supply can, so the voltage stays steady.",
      ja: "ダイのすぐそばで、電気を少しだけためておきます。何十億個ものトランジスタがいっせいに切り替わると、遠くの電源より先に電流を送り、電圧が下がらないようにします。",
      fr: "Stockent de petites quantités de charge juste à côté des puces. Quand des milliards de transistors basculent en même temps, ils fournissent du courant plus vite que l’alimentation, plus éloignée, ne peut le faire : la tension reste ainsi stable.",
    },
    swatch: "#d3b58a",
  },
  substrate: {
    name: { en: "Package substrate", ja: "パッケージ基板", fr: "Substrat du boîtier" },
    material: {
      en: "Layers of fiberglass-reinforced resin with copper wiring between them, under a teal solder mask",
      ja: "ガラス繊維入りの樹脂と銅の配線を、交互に重ねたもの。表面は青緑色のソルダーレジストでおおわれています",
      fr: "Des couches de résine renforcée de fibre de verre, avec des pistes en cuivre entre elles, sous un vernis épargne bleu-vert",
    },
    purpose: {
      en: "Fans the dies' tiny, tightly packed connections out to pads big enough for the socket's pins. Its wires also carry data between the core dies and the I/O die. The gold triangle marks the corner that lines up with the triangle on the socket.",
      ja: "ダイの細かく密集した接続を、ソケットのピンが届く大きさのパッドまで広げます。中の配線は、コアのダイとI/Oダイのあいだのデータも運びます。金色の三角は、ソケットの三角に合わせる角の目印です。",
      fr: "Écarte les connexions minuscules et serrées des puces jusqu’à des pastilles assez grandes pour les broches du socket. Ses pistes transportent aussi les données entre les puces de cœurs et la puce d’E/S. Le triangle doré marque le coin qui s’aligne avec le triangle du socket.",
    },
    swatch: "#00566c",
  },
  pads: {
    name: { en: "Contact pads", ja: "接点パッド", fr: "Pastilles de contact" },
    material: { en: "Copper, plated with gold", ja: "金でめっきした銅", fr: "Cuivre recouvert d’or" },
    purpose: {
      en: "1,718 flat pads press onto springy pins in the motherboard's AM5 socket. They carry power, ground, and every signal in and out of the chip. Turn the chip over to see them.",
      ja: "1,718個の平らなパッドが、マザーボードのAM5ソケットにある、ばねのようなピンに押し当てられます。電源、グラウンド、チップに出入りするすべての信号を運びます。チップを裏返すと見えます。",
      fr: "1 718 pastilles plates s’appuient sur des broches à ressort dans le socket AM5 de la carte mère. Elles transportent l’alimentation, la masse et tous les signaux qui entrent dans la puce ou en sortent. Retournez la puce pour les voir.",
    },
    swatch: "#e0b85a",
  },
};

const MATERIAL_LABEL: Bi = { en: "Made of", ja: "材料", fr: "Matériau" };
const PURPOSE_LABEL: Bi = { en: "What it does", ja: "役目", fr: "Rôle" };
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
      title={{ en: "A modern CPU, taken apart", ja: "いまのCPUを分解してみよう", fr: "Un processeur moderne, démonté" }}
      hint={{
        en: "Drag to turn the chip, and scroll or pinch to zoom. Hover over or tap a part to see what it is. Use Pull apart to separate the layers. Turn the chip over to see the gold pads underneath.",
        ja: "ドラッグでチップを回し、スクロールやピンチで拡大・縮小できます。部品にカーソルを合わせるかタップすると、説明が出ます。「分解」で層を引き離せます。裏返すと、金色のパッドが見えます。",
        fr: "Faites glisser pour tourner la puce, et faites défiler ou pincez pour zoomer. Survolez ou touchez une pièce pour voir ce que c’est. Utilisez « Écarter » pour séparer les couches. Retournez la puce pour voir les pastilles dorées en dessous.",
      }}
    >
      <div
        ref={sceneRef}
        className="cm-scene"
        role="img"
        aria-label={t({
          en: "3D model of an AMD Ryzen 9 7950X package: a heat spreader, solder, two core dies, an I/O die, solder bumps, underfill, capacitors, a substrate and 1,718 contact pads",
          ja: "AMD Ryzen 9 7950Xのパッケージの3Dモデル。ヒートスプレッダ、はんだ、2つのコアのダイ、I/Oダイ、はんだバンプ、アンダーフィル、コンデンサ、基板、1,718個の接点パッドがあります",
          fr: "Modèle 3D d’un boîtier AMD Ryzen 9 7950X : un diffuseur thermique, de la soudure, deux puces de cœurs, une puce d’E/S, des microbilles de soudure, de la résine de remplissage, des condensateurs, un substrat et 1 718 pastilles de contact",
        })}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (press.current = null)}
        onPointerLeave={(e) => e.pointerType === "mouse" && !press.current && setActive(null)}
      >
        {failed && (
          <p className="cm-failed">
            {t({ en: "This browser can't show 3D graphics (WebGL).", ja: "このブラウザでは3Dグラフィックス（WebGL）を表示できません。", fr: "Ce navigateur ne peut pas afficher de graphismes 3D (WebGL)." })}
          </p>
        )}
        {!inline && tip}
      </div>

      {inline &&
        (tip || (
          <p className="cm-tip inline cm-tip-empty">
            {t({ en: "Tap a part to see what it is.", ja: "部品をタップすると、説明が出ます。", fr: "Touchez une pièce pour voir ce que c’est." })}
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
          <span>{t({ en: "Pull apart", ja: "分解", fr: "Écarter" })}</span>
          <input type="range" min={0} max={1} step={0.01} value={apart} onChange={(e) => setApart(Number(e.target.value))} />
        </label>
        <button type="button" className="btn" onClick={() => chip.current?.zoomBy(1 / 1.25)} aria-label={t({ en: "Zoom out", ja: "縮小", fr: "Zoom arrière" })}>
          −
        </button>
        <button type="button" className="btn" onClick={() => chip.current?.zoomBy(1.25)} aria-label={t({ en: "Zoom in", ja: "拡大", fr: "Zoom avant" })}>
          +
        </button>
        <button type="button" className="btn" onClick={() => chip.current?.resetView()}>
          {t({ en: "Reset view", ja: "視点を戻す", fr: "Réinitialiser la vue" })}
        </button>
      </div>
      <p className="cm-note">
        {t({
          en: "Drawn to scale, 40 mm across. Every pad, capacitor and die is placed where it appears in photos of a real Ryzen 7000 chip taken apart. AMD doesn't publish how thick the thinnest layers are, so those use typical values.",
          ja: "実際の縮尺（40mm四方）で描いています。パッド、コンデンサ、ダイは、分解した本物のRyzen 7000の写真のとおりの位置に置いています。いちばんうすい層の厚さはAMDが公表していないため、一般的な値を使っています。",
          fr: "Dessiné à l’échelle, 40 mm de côté. Chaque pastille, condensateur et puce est placé là où il apparaît sur les photos d’une vraie puce Ryzen 7000 démontée. AMD ne publie pas l’épaisseur des couches les plus fines : celles-ci utilisent donc des valeurs typiques.",
        })}
      </p>
    </Stage>
  );
}
