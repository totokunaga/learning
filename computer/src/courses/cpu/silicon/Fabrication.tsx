import { useState, type ReactElement, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTicker } from "../../../components/ui";
import { RealPhotos } from "../../../components/RealPhotos";
import type { PhotoId } from "../../../photos";
import { T, useT, type Bi } from "../../../i18n";

const SAND = "#d9b76e";
const SILICON = "#8b9dc3";
const SILICON_DARK = "#56688f";
const SILICON_LIGHT = "#c7d2fe";
const MELT = "#fb923c";
const COPPER = "#d08b4f";
const INK = "#0b1020";

function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function Label({
  x,
  y,
  children,
  anchor = "middle",
  size = 14,
  color = "var(--muted)",
  weight = 400,
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  size?: number;
  color?: string;
  weight?: number;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color} fontWeight={weight}>
      {children}
    </text>
  );
}

function Atom({ x, y, r, fill, label }: { x: number; y: number; r: number; fill: string; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={r * 0.8} fontWeight={700} fill={INK}>
        {label}
      </text>
    </g>
  );
}

function Crucible({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const melt = `M${x + 6} ${y + h * 0.4} L${x + 14} ${y + h - 4} Q${x + w / 2} ${y + h + 14} ${x + w - 14} ${y + h - 4} L${x + w - 6} ${y + h * 0.4} Z`;
  return (
    <g>
      <defs>
        <radialGradient id="si-melt" cx="50%" cy="20%" r="80%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor={MELT} />
        </radialGradient>
      </defs>
      <ellipse cx={x + w / 2} cy={y + h} rx={w / 2} ry={18} fill={MELT} opacity={0.25} filter="url(#si-blur)" />
      <path d={melt} fill="url(#si-melt)" />
      <path
        d={`M${x} ${y} L${x + 12} ${y + h} Q${x + w / 2} ${y + h + 18} ${x + w - 12} ${y + h} L${x + w} ${y}`}
        fill="none"
        stroke="#94a3b8"
        strokeWidth={5}
        strokeLinejoin="round"
      />
    </g>
  );
}

const grainRand = random(11);
const GRAINS = Array.from({ length: 50 }, () => {
  const t = 0.06 + grainRand() * 0.88;
  const top = 250 - 280 * t * (1 - t);
  return { x: 50 + t * 300, y: top + 4 + grainRand() * (244 - top), r: 1.8 + grainRand() * 2.6 };
});

function SandScene() {
  return (
    <g>
      <path d="M50 250 Q200 110 350 250 Z" fill={SAND} opacity={0.75} />
      {GRAINS.map((g, i) => (
        <motion.circle
          key={i}
          cx={g.x}
          cy={g.y}
          r={g.r}
          fill="#f2dca4"
          initial={{ y: -180, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: i * 0.02, type: "spring", stiffness: 120, damping: 14 }}
        />
      ))}
      <motion.g initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1, type: "spring", bounce: 0.35 }}>
        <line x1={232} y1={196} x2={398} y2={140} stroke="var(--muted)" strokeDasharray="4 5" />
        <circle cx={232} cy={196} r={8} fill="none" stroke="var(--muted)" strokeWidth={2} />
        <circle cx={482} cy={128} r={92} fill="var(--panel-2)" stroke="var(--line)" strokeWidth={2} />
        <line x1={422} y1={128} x2={542} y2={128} stroke="var(--muted)" strokeWidth={5} />
        <Atom x={482} y={128} r={26} fill={SILICON} label="Si" />
        <Atom x={420} y={128} r={17} fill="#f87171" label="O" />
        <Atom x={544} y={128} r={17} fill="#f87171" label="O" />
        <Label x={482} y={192} color="var(--text)" weight={700}>
          SiO₂
        </Label>
      </motion.g>
      <Label x={482} y={250}>
        <T en="one silicon + two oxygen atoms" ja="シリコン原子1個 + 酸素原子2個" />
      </Label>
    </g>
  );
}

const IMPURITIES = Array.from({ length: 12 }, (_, i) => ({
  x: 205 + ((i * 47) % 150),
  y: 196 + ((i * 17) % 30),
  color: ["#64748b", "#a3e635", "#f472b6"][i % 3]!,
}));

function PurifyScene() {
  return (
    <g>
      <Crucible x={180} y={120} w={200} h={115} />
      {[220, 280, 340].map((x, i) => (
        <motion.path
          key={x}
          d={`M${x} 280 q 8 -8 0 -16 q -8 -8 0 -14`}
          stroke={MELT}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
      {IMPURITIES.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={5}
          fill={p.color}
          animate={{ y: [0, -150], x: [0, (i % 2 ? 1 : -1) * 24], opacity: [0, 1, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.22, ease: "easeOut" }}
        />
      ))}
      <motion.g initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
        <Label x={515} y={124} size={28} weight={800} color="var(--accent)">
          99.9999999%
        </Label>
        <Label x={515} y={152} color="var(--text)">
          <T en="pure silicon" ja="純粋なシリコン" />
        </Label>
        <Label x={515} y={190}>
          <T en="about 1 stray atom" ja="混じり物の原子は" />
        </Label>
        <Label x={515} y={210}>
          <T en="in every billion" ja="10億個に約1個" />
        </Label>
      </motion.g>
    </g>
  );
}

function IngotScene() {
  const grow = { duration: 5, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.4 } as const;
  return (
    <g>
      <defs>
        <linearGradient id="si-ingot" x1="0" x2="1">
          <stop offset="0%" stopColor={SILICON_DARK} />
          <stop offset="40%" stopColor={SILICON_LIGHT} />
          <stop offset="100%" stopColor={SILICON_DARK} />
        </linearGradient>
      </defs>
      <Crucible x={200} y={196} w={240} h={62} />
      <motion.line x1={320} x2={320} y1={0} stroke="#94a3b8" strokeWidth={4} initial={{ y2: 196 }} animate={{ y2: 40 }} transition={grow} />
      <motion.rect x={270} width={100} rx={16} fill="url(#si-ingot)" initial={{ attrY: 196, height: 12 }} animate={{ attrY: 40, height: 168 }} transition={grow} />
      <motion.rect x={308} width={24} height={14} rx={3} fill={SILICON_LIGHT} stroke={SILICON_DARK} initial={{ attrY: 186 }} animate={{ attrY: 30 }} transition={grow} />
      <motion.ellipse
        cx={320}
        cy={16}
        rx={30}
        ry={7}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={2}
        strokeDasharray="10 8"
        animate={{ strokeDashoffset: [0, -36] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
      />
      <Label x={470} y={24} anchor="start" color="var(--text)">
        <T en="pulled up slowly" ja="ゆっくり回しながら" />
      </Label>
      <Label x={470} y={42} anchor="start" color="var(--text)">
        <T en="while spinning" ja="引き上げる" />
      </Label>
      <Label x={470} y={118} anchor="start" color="var(--text)">
        <T en="ingot: one flawless" ja="インゴット：欠陥のない" />
      </Label>
      <Label x={470} y={136} anchor="start" color="var(--text)">
        <T en="crystal, 30 cm across" ja="1つの結晶、直径30 cm" />
      </Label>
      <Label x={470} y={236} anchor="start">
        <T en="molten silicon" ja="溶けたシリコン" />
      </Label>
      <motion.text x={300} textAnchor="end" fontSize={14} fill="var(--muted)" initial={{ attrY: 198 }} animate={{ attrY: 42 }} transition={grow}>
        <T en="seed crystal" ja="種結晶" />
      </motion.text>
    </g>
  );
}

const SLICES = [0, 1, 2, 3, 4];

function WaferScene() {
  return (
    <g>
      <defs>
        <linearGradient id="si-ingot-side" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={SILICON_DARK} />
          <stop offset="40%" stopColor={SILICON_LIGHT} />
          <stop offset="100%" stopColor={SILICON_DARK} />
        </linearGradient>
        <linearGradient id="si-wafer" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9aa9d6" />
          <stop offset="45%" stopColor="#eef2ff" />
          <stop offset="55%" stopColor="#c7d2fe" />
          <stop offset="100%" stopColor="#7184b8" />
        </linearGradient>
      </defs>
      <rect x={30} y={80} width={250} height={120} fill="url(#si-ingot-side)" />
      <ellipse cx={30} cy={140} rx={16} ry={60} fill={SILICON_DARK} />
      <ellipse cx={280} cy={140} rx={16} ry={60} fill={SILICON_LIGHT} />
      <motion.line
        x1={298}
        x2={298}
        y1={58}
        y2={222}
        stroke="var(--warn)"
        strokeWidth={3}
        animate={{ opacity: [1, 0.25, 1] }}
        transition={{ duration: 0.3, repeat: Infinity }}
      />
      {SLICES.map((i) => (
        <motion.ellipse
          key={i}
          cx={280}
          cy={140}
          rx={5}
          ry={60}
          fill={SILICON_LIGHT}
          stroke={SILICON_DARK}
          initial={{ x: 0, opacity: 0 }}
          animate={{ x: 46 + i * 22, opacity: 1 }}
          transition={{ delay: 0.4 + i * 0.4, duration: 0.6, ease: "easeOut" }}
        />
      ))}
      <motion.g initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.6, type: "spring", bounce: 0.3 }}>
        <circle cx={530} cy={130} r={80} fill="url(#si-wafer)" stroke="#e0e7ff" strokeWidth={2} />
      </motion.g>
      <Label x={530} y={236} color="var(--text)">
        <T en="a polished wafer" ja="磨き上げたウェハ" />
      </Label>
      <Label x={530} y={256}>
        <T en="30 cm across, under 1 mm thick" ja="直径30 cm、厚さ1 mm未満" />
      </Label>
    </g>
  );
}

type Layer = { name: Bi; color: string; slits: readonly number[] };

const LAYERS: readonly Layer[] = [
  { name: { en: "transistors", ja: "トランジスタ" }, color: "var(--electron)", slits: [196, 256, 336, 416] },
  { name: { en: "insulation", ja: "絶縁膜" }, color: "var(--accent-2)", slits: [176, 226, 296, 366, 436] },
  { name: { en: "copper wiring", ja: "銅の配線" }, color: COPPER, slits: [206, 286, 386] },
];
const SLIT = 26;
const LAYER_H = 12;
const WAFER_TOP = 232;

function PrintScene() {
  const t = useT();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(reduce ? LAYERS.length : 0);
  useTicker(!reduce, 1500, () => setPhase((p) => (p + 1) % (LAYERS.length + 1)));
  const mask = LAYERS[phase];
  const done = LAYERS.slice(0, Math.min(phase + 1, LAYERS.length));
  const surface = WAFER_TOP - done.length * LAYER_H;

  return (
    <g>
      <rect x={220} y={8} width={200} height={28} rx={8} fill="var(--accent-2)" opacity={0.9} />
      <Label x={320} y={27} color={INK} weight={700}>
        <T en="UV light" ja="紫外線（UV）" />
      </Label>
      <rect x={170} y={WAFER_TOP} width={300} height={30} rx={3} fill={SILICON} />
      {done.map((layer, i) => (
        <g key={`${layer.name.en}-${i}`}>
          {layer.slits.map((x) => (
            <motion.rect
              key={x}
              x={x}
              y={WAFER_TOP - (i + 1) * LAYER_H}
              width={SLIT}
              height={LAYER_H}
              fill={layer.color}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i === phase ? 0.6 : 0, duration: 0.4 }}
            />
          ))}
        </g>
      ))}
      {mask && (
        <motion.g key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <rect x={170} y={surface - 4} width={300} height={4} fill="#fef3c7" opacity={0.5} />
          <motion.g animate={{ opacity: [0, 0.9, 0.4] }} transition={{ duration: 1, times: [0, 0.3, 1] }}>
            <polygon points={`236,36 404,36 470,96 170,96`} fill="var(--accent-2)" opacity={0.3} />
            {mask.slits.map((x) => (
              <rect key={x} x={x} y={96} width={SLIT} height={surface - 100} fill="var(--accent-2)" opacity={0.7} />
            ))}
          </motion.g>
          {[170, ...mask.slits.map((x) => x + SLIT)].map((x, i) => (
            <rect key={x} x={x} y={96} width={(mask.slits[i] ?? 470) - x} height={12} fill="#64748b" />
          ))}
        </motion.g>
      )}
      <Label x={160} y={106} anchor="end">
        <T en="mask" ja="マスク" />
      </Label>
      <Label x={160} y={252} anchor="end">
        <T en="wafer" ja="ウェハ" />
      </Label>
      {mask ? (
        <>
          <Label x={490} y={150} anchor="start" color="var(--text)" weight={700}>
            {t({ en: `Layer ${phase + 1} of ${LAYERS.length}`, ja: `${phase + 1}層目（全${LAYERS.length}層）` })}
          </Label>
          <Label x={490} y={170} anchor="start" color={mask.color}>
            {t(mask.name)}
          </Label>
        </>
      ) : (
        <>
          <Label x={490} y={150} anchor="start" color="var(--text)" weight={700}>
            {t({ en: `${LAYERS.length} layers done.`, ja: `${LAYERS.length}層が完成。` })}
          </Label>
          <Label x={490} y={170} anchor="start">
            <T en="Real chips use" ja="本物のチップでは" />
          </Label>
          <Label x={490} y={188} anchor="start">
            <T en="dozens of masks." ja="マスクを数十枚使う。" />
          </Label>
        </>
      )}
    </g>
  );
}

const PITCH = 30;
const DIE = 26;
const WAFER = { x: 200, y: 138, r: 116 };
const DIES = Array.from({ length: 64 }, (_, k) => ({ i: (k % 8) - 4, j: Math.floor(k / 8) - 4 }))
  .map(({ i, j }) => ({ id: `${i},${j}`, x: WAFER.x + i * PITCH + (PITCH - DIE) / 2, y: WAFER.y + j * PITCH + (PITCH - DIE) / 2 }))
  .filter((d) =>
    [
      [d.x, d.y],
      [d.x + DIE, d.y],
      [d.x, d.y + DIE],
      [d.x + DIE, d.y + DIE],
    ].every(([x, y]) => Math.hypot(x! - WAFER.x, y! - WAFER.y) < WAFER.r - 4),
  );
const PICKED = "0,-1";
const CUTS = [-3, -2, -1, 0, 1, 2, 3];

function DieArt() {
  return (
    <g>
      <rect x={-13} y={-13} width={26} height={26} rx={2} fill="#4b5d8a" stroke={SILICON_LIGHT} strokeWidth={0.8} />
      {[
        [-10, -10],
        [1, -10],
        [-10, 1],
        [1, 1],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={9} height={6} rx={1} fill="var(--accent-2)" opacity={0.85} />
      ))}
      <rect x={-10} y={8} width={20} height={2.5} rx={1} fill="var(--accent)" opacity={0.8} />
    </g>
  );
}

function DiceScene() {
  const t = useT();
  const picked = DIES.find((d) => d.id === PICKED)!;
  const cx = picked.x + DIE / 2;
  const cy = picked.y + DIE / 2;
  return (
    <g>
      <defs>
        <clipPath id="si-wafer-clip">
          <circle cx={WAFER.x} cy={WAFER.y} r={WAFER.r} />
        </clipPath>
      </defs>
      <circle cx={WAFER.x} cy={WAFER.y} r={WAFER.r} fill="#7184b8" stroke={SILICON_LIGHT} strokeWidth={2} />
      {DIES.filter((d) => d.id !== PICKED).map((d) => (
        <g key={d.id} transform={`translate(${d.x + DIE / 2} ${d.y + DIE / 2})`}>
          <DieArt />
        </g>
      ))}
      <g clipPath="url(#si-wafer-clip)">
        {CUTS.map((k, n) => (
          <g key={k}>
            <motion.line
              x1={WAFER.x + k * PITCH}
              x2={WAFER.x + k * PITCH}
              y1={WAFER.y - WAFER.r}
              y2={WAFER.y + WAFER.r}
              stroke="var(--warn)"
              strokeWidth={1.5}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: n * 0.08, duration: 0.5 }}
            />
            <motion.line
              x1={WAFER.x - WAFER.r}
              x2={WAFER.x + WAFER.r}
              y1={WAFER.y + k * PITCH}
              y2={WAFER.y + k * PITCH}
              stroke="var(--warn)"
              strokeWidth={1.5}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.6 + n * 0.08, duration: 0.5 }}
            />
          </g>
        ))}
      </g>
      <g transform={`translate(${cx} ${cy})`}>
        <motion.g
          initial={{ x: 0, y: 0, scale: 1 }}
          animate={{ x: 490 - cx, y: 120 - cy, scale: 4 }}
          transition={{ delay: 1.6, duration: 1, ease: "easeInOut" }}
        >
          <DieArt />
        </motion.g>
      </g>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }}>
        <Label x={490} y={208} color="var(--text)" weight={700}>
          <T en="one die = one chip" ja="ダイ1個 = チップ1個" />
        </Label>
        <Label x={490} y={228}>
          {t({ en: `${DIES.length} on this small wafer,`, ja: `この小さなウェハに${DIES.length}個、` })}
        </Label>
        <Label x={490} y={246}>
          <T en="hundreds on a real one" ja="本物のウェハなら数百個" />
        </Label>
      </motion.g>
    </g>
  );
}

const PIN_STEPS = Array.from({ length: 9 }, (_, i) => i * 20);
const PACKAGE_NOTES: readonly Bi[] = [
  { en: "die placed on a package", ja: "ダイをパッケージに載せる" },
  { en: "metal lid spreads heat", ja: "金属のふたで熱を逃がす" },
  { en: "pins connect to the board", ja: "ピンで回路基板とつなぐ" },
];

function PackageScene() {
  const t = useT();
  return (
    <g>
      {PIN_STEPS.map((p) => (
        <g key={p} fill="#eab308">
          <rect x={236 + p} y={28} width={10} height={14} rx={2} />
          <rect x={236 + p} y={238} width={10} height={14} rx={2} />
          <rect x={208} y={56 + p} width={14} height={10} rx={2} />
          <rect x={418} y={56 + p} width={14} height={10} rx={2} />
        </g>
      ))}
      <rect x={220} y={40} width={200} height={200} rx={12} fill="#14532d" stroke="#22c55e" strokeOpacity={0.5} />
      <motion.g initial={{ y: -220, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 90, damping: 14 }}>
        <g transform="translate(320 140) scale(2.6)">
          <DieArt />
        </g>
      </motion.g>
      <motion.g initial={{ y: -240, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.5, type: "spring", stiffness: 90, damping: 15 }}>
        <rect x={258} y={78} width={124} height={124} rx={10} fill="#cbd5e1" />
        <text x={320} y={148} textAnchor="middle" fontSize={22} fontWeight={800} fill={INK} fontFamily="var(--mono)">
          CPU
        </text>
      </motion.g>
      {PACKAGE_NOTES.map((note, i) => (
        <motion.g key={note.en} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.7 }}>
          <Label x={456} y={96 + i * 40} anchor="start" color="var(--text)">
            {t(note)}
          </Label>
        </motion.g>
      ))}
      <motion.g initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.6, type: "spring" }}>
        <Label x={110} y={146} color="var(--good)" size={18} weight={800}>
          <T en="✓ tested" ja="✓ 検査済み" />
        </Label>
      </motion.g>
    </g>
  );
}

type FabStep = {
  id: string;
  label: Bi;
  text: Bi;
  photo: PhotoId;
  Scene: () => ReactElement;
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
    Scene: SandScene,
  },
  {
    id: "purify",
    label: { en: "Purify", ja: "精製" },
    text: {
      en: "The sand is melted and chemically cleaned until it is 99.9999999% pure silicon. That leaves about one stray atom in every billion.",
      ja: "砂を溶かし、化学的に不純物を取り除いて、純度99.9999999%のシリコンにします。混じり物の原子は、10億個に約1個しか残りません。",
    },
    photo: "purified-silicon",
    Scene: PurifyScene,
  },
  {
    id: "ingot",
    label: { en: "Grow", ja: "結晶を育てる" },
    text: {
      en: "A small seed crystal is dipped into the molten silicon, then pulled up slowly while it spins. Atoms from the melt attach to it in the same pattern as the seed, and the crystal grows into one giant, flawless cylinder called an ingot.",
      ja: "小さな種結晶を溶けたシリコンに浸し、回転させながらゆっくり引き上げます。溶けたシリコンの原子が種結晶と同じ並び方で次々にくっつき、結晶は欠陥のない巨大な円柱に育ちます。これをインゴットと呼びます。",
    },
    photo: "silicon-ingot",
    Scene: IngotScene,
  },
  {
    id: "wafer",
    label: { en: "Slice", ja: "薄く切る" },
    text: {
      en: "A diamond saw slices the ingot into thin discs called wafers. Each wafer is polished until it is smoother than a mirror.",
      ja: "ダイヤモンドのノコギリで、インゴットを薄い円盤に切り分けます。この円盤がウェハです。ウェハは1枚ずつ、鏡よりもなめらかになるまで磨かれます。",
    },
    photo: "blank-wafers",
    Scene: WaferScene,
  },
  {
    id: "print",
    label: { en: "Print", ja: "焼き付ける" },
    text: {
      en: "Photolithography means printing with light. A mask is a stencil of one layer of the circuit. Light shines through the mask onto a light-sensitive coating on the wafer. The lit areas are etched away or filled with new material. The next layer starts with a new coating and a new mask.",
      ja: "フォトリソグラフィとは、光で印刷することです。回路1層分の形にくり抜いた型紙を「マスク」といいます。マスクに光を通して、光に反応する膜を塗ったウェハに当てます。光が当たった部分は削り取られるか、新しい材料で埋められます。次の層は、新しい膜と新しいマスクで同じことをくり返します。",
    },
    photo: "photomask",
    Scene: PrintScene,
  },
  {
    id: "dice",
    label: { en: "Dice", ja: "切り分ける" },
    text: {
      en: "One wafer holds many copies of the chip. A saw cuts them apart, and each little square is called a die.",
      ja: "1枚のウェハには、同じチップがたくさん並んでいます。ノコギリでそれらを切り離します。切り分けた小さな四角の1つ1つを「ダイ」と呼びます。",
    },
    photo: "silicon-wafer",
    Scene: DiceScene,
  },
  {
    id: "package",
    label: { en: "Package", ja: "パッケージ" },
    text: {
      en: "Each die is tested and sealed in a package with metal contacts so it can connect to a circuit board. The result is the chip inside your laptop.",
      ja: "ダイを1つずつ検査し、金属の端子がついたパッケージに封じこめて、回路基板につなげるようにします。これが、ノートパソコンの中に入っているチップです。",
    },
    photo: "cpu-delidded",
    Scene: PackageScene,
  },
];

export function Fabrication() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const step = FAB_STEPS[index]!;
  const last = index === FAB_STEPS.length - 1;

  return (
    <>
      <div className="si-pills" role="group" aria-label={t({ en: "Fabrication steps", ja: "製造の手順" })}>
        {FAB_STEPS.map((s, i) => (
          <button key={s.id} type="button" className={i === index ? "si-pill active" : "si-pill"} onClick={() => setIndex(i)} aria-pressed={i === index}>
            <span className="si-pill-num">{i + 1}</span> {t(s.label)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 280" width="100%" role="img" aria-label={t({ en: `Step ${index + 1}: ${step.label.en}`, ja: `ステップ${index + 1}：${step.label.ja}` })}>
        <defs>
          <filter id="si-blur">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <AnimatePresence mode="wait">
          <motion.g key={step.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <step.Scene />
          </motion.g>
        </AnimatePresence>
      </svg>
      <div className="controls">
        <button type="button" className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <T en="← Back" ja="← 戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setIndex(last ? 0 : index + 1)}>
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
