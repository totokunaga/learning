import { useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { pick, T, useT, type Bi } from "../../../i18n";
import { current, freeElectrons, LEAK_FULL, LEAK_START, MATERIAL_IDS, MATERIALS, type MaterialId, type MaterialInfo } from "./materials";

const LOOP = { left: 40, right: 600, top: 40, bottom: 186 } as const;
const LOOP_W = LOOP.right - LOOP.left;
const LOOP_H = LOOP.bottom - LOOP.top;
const PERIMETER = 2 * (LOOP_W + LOOP_H);
const BLOCK = { x: 230, y: 156, w: 180, h: 60 } as const;
const METER = { x: 240, y: 16, w: 160, h: 48 } as const;
const DOTS = Array.from({ length: 24 }, (_, i) => i / 24);
const MAX_SPEED = 0.16;

function pointAt(u: number): readonly [number, number] {
  let d = (((u % 1) + 1) % 1) * PERIMETER;
  if (d < LOOP_W) return [LOOP.left + d, LOOP.top];
  d -= LOOP_W;
  if (d < LOOP_H) return [LOOP.right, LOOP.top + d];
  d -= LOOP_H;
  if (d < LOOP_W) return [LOOP.right - d, LOOP.bottom];
  return [LOOP.left, LOOP.bottom - (d - LOOP_W)];
}

function Electron({ progress, offset }: { progress: MotionValue<number>; offset: number }) {
  const cx = useTransform(progress, (p) => pointAt(p + offset)[0]);
  const cy = useTransform(progress, (p) => pointAt(p + offset)[1]);
  return <motion.circle cx={cx} cy={cy} r={4.5} />;
}

const GAUGE = { x0: 64, x1: 604, y: 336, decades: 24 } as const;
const gaugeX = (electrons: number) =>
  GAUGE.x0 + (Math.log10(Math.max(electrons, 1)) / GAUGE.decades) * (GAUGE.x1 - GAUGE.x0);
const GLASS_X = 30;
const TICKS = [0, 4, 8, 12, 16, 20, 24];
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const power = (exp: number) => `10${[...String(exp)].map((d) => SUPERSCRIPT[Number(d)]).join("")}`;

function scientific(n: number): string {
  const [mantissa, exp] = n.toExponential(1).split("e");
  return `${mantissa} × ${power(Number(exp))}`;
}

const KIND: Record<MaterialInfo["kind"], Bi> = {
  conductor: { en: "Conductor", ja: "導体", fr: "Conducteur" },
  semiconductor: { en: "Semiconductor", ja: "半導体", fr: "Semi-conducteur" },
  insulator: { en: "Insulator", ja: "絶縁体", fr: "Isolant" },
};

type Flow = "full" | "leak" | "none";
const flowOf = (level: number): Flow => (level >= 1 ? "full" : level > 0 ? "leak" : "none");
const FLOW: Record<Flow, Bi> = {
  full: { en: "flowing", ja: "流れている", fr: "passe" },
  leak: { en: "leaking", ja: "漏れている", fr: "fuit" },
  none: { en: "none", ja: "流れていない", fr: "nul" },
};

function caption(id: MaterialId, on: boolean, celsius: number, level: number): Bi {
  const info = MATERIALS[id];
  if (info.kind === "conductor")
    return {
      en: "Copper conducts whether the switch is ON or OFF. Copper always has free electrons, so nothing can turn the current off.",
      ja: "銅は、スイッチがONでもOFFでも電気を通します。銅にはいつも自由電子があるので、電流を止める方法がありません。",
      fr: "Le cuivre conduit, que l’interrupteur soit sur ON ou sur OFF. Il a toujours des électrons libres : rien ne peut couper le courant.",
    };
  if (info.kind === "insulator")
    return {
      en: "Glass blocks current whether the switch is ON or OFF. Every electron is held tightly in a bond, so nothing can turn the current on.",
      ja: "ガラスは、スイッチがONでもOFFでも電流を通しません。すべての電子が結合にしっかり閉じこめられているので、電流を流す方法がありません。",
      fr: "Le verre bloque le courant, que l’interrupteur soit sur ON ou sur OFF. Chaque électron est fermement tenu dans une liaison : rien ne peut faire passer le courant.",
    };
  if (on)
    return {
      en: `The switch is ON, so current flows through the ${info.name.en.toLowerCase()}. A real transistor makes this path from doped silicon, as you'll see below. In a real chip, a voltage on a transistor's gate does this job. Lesson 2 shows how.`,
      ja: `スイッチがONなので、${info.name.ja}に電流が流れます。本物のトランジスタでは、この通り道をドーピングしたシリコンで作ります。このあとで見ます。本物のチップでは、トランジスタのゲートにかけた電圧がこの役目をします。くわしくはレッスン2で学びます。`,
      fr: `L’interrupteur est sur ON : le courant traverse ce matériau. Un vrai transistor fabrique ce chemin en silicium dopé, comme vous le verrez plus bas. Dans une vraie puce, c’est une tension sur la grille d’un transistor qui joue ce rôle. La leçon 2 montre comment.`,
    };
  const n = scientific(freeElectrons(id, celsius));
  if (level === 0)
    return {
      en: `The switch is OFF and no current flows. At ${celsius} °C, heat frees only ${n} electrons per cm³, too few for current to leak through.`,
      ja: `スイッチがOFFなので、電流は流れません。${celsius} °Cで熱によって自由になる電子は、1 cm³あたり${n}個だけです。電流が漏れるには少なすぎます。`,
      fr: `L’interrupteur est sur OFF et aucun courant ne passe. À ${celsius} °C, la chaleur ne libère que ${n} électrons par cm³, trop peu pour que le courant fuie.`,
    };
  return {
    en: `The switch is OFF, but current still leaks through. At ${celsius} °C, heat frees ${n} electrons per cm³, enough to carry current. A leaky switch wastes power and heats the chip even more.`,
    ja: `スイッチはOFFなのに、電流が漏れています。${celsius} °Cでは、熱によって1 cm³あたり${n}個の電子が自由になり、電流を運べてしまいます。漏れるスイッチは電力をむだにし、チップをさらに熱くします。`,
    fr: `L’interrupteur est sur OFF, mais du courant fuit quand même. À ${celsius} °C, la chaleur libère ${n} électrons par cm³, assez pour transporter du courant. Un interrupteur qui fuit gaspille de l’énergie et chauffe encore plus la puce.`,
  };
}

function Gauge({ selected, celsius }: { selected: MaterialId; celsius: number }) {
  const t = useT();
  const zone = { from: gaugeX(LEAK_START), full: gaugeX(LEAK_FULL) };
  return (
    <g>
      <defs>
        <linearGradient id="si-leak-zone" x1={zone.from} x2={zone.full} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--bad)" stopOpacity={0} />
          <stop offset="1" stopColor="var(--bad)" stopOpacity={0.55} />
        </linearGradient>
      </defs>
      <text x={24} y={272} fontSize={16} fill="var(--muted)">
        <T en="Free electrons per cm³ with the switch OFF" ja="スイッチOFFのときの自由電子（1 cm³あたり）" fr="Électrons libres par cm³, interrupteur sur OFF" />
      </text>
      <rect x={zone.from} y={GAUGE.y - 14} width={GAUGE.x1 - zone.from} height={14} fill="url(#si-leak-zone)" />
      <text x={zone.from} y={296} fontSize={15} fontWeight={700} fill="var(--bad)">
        <T en="leaks even when OFF →" ja="OFFでも漏れる →" fr="fuit même sur OFF →" />
      </text>
      <line x1={GAUGE.x0} x2={GAUGE.x1} y1={GAUGE.y} y2={GAUGE.y} stroke="var(--muted)" strokeWidth={2} />
      <line x1={GLASS_X + 8} x2={GAUGE.x0 - 6} y1={GAUGE.y} y2={GAUGE.y} stroke="var(--muted)" strokeWidth={2} strokeDasharray="3 4" />
      {TICKS.map((exp) => {
        const x = GAUGE.x0 + (exp / GAUGE.decades) * (GAUGE.x1 - GAUGE.x0);
        return (
          <g key={exp}>
            <line x1={x} x2={x} y1={GAUGE.y} y2={GAUGE.y + 6} stroke="var(--muted)" strokeWidth={2} />
            <text x={x} y={GAUGE.y + 24} textAnchor="middle" fontSize={15} fill="var(--muted)">
              {power(exp)}
            </text>
          </g>
        );
      })}
      <text x={GLASS_X} y={GAUGE.y + 24} textAnchor="middle" fontSize={15} fill="var(--muted)">
        ≈0
      </text>
      {MATERIAL_IDS.map((id) => {
        const info = MATERIALS[id];
        const n = freeElectrons(id, celsius);
        const x = n > 0 ? gaugeX(n) : GLASS_X;
        const active = id === selected;
        const label = info.kind === "insulator" ? t(info.name) : info.symbol;
        return (
          <motion.g key={id} initial={false} animate={{ x }} transition={{ type: "spring", stiffness: 160, damping: 22 }}>
            <g opacity={active ? 1 : 0.55}>
              <circle cx={0} cy={GAUGE.y} r={active ? 9 : 6} fill={info.color} stroke={active ? "var(--text)" : "none"} strokeWidth={2} />
              <text x={0} y={GAUGE.y - (active ? 16 : 13)} textAnchor="middle" fontSize={active ? 17 : 15} fontWeight={active ? 800 : 600} fill={active ? "var(--text)" : "var(--muted)"}>
                {label}
              </text>
            </g>
          </motion.g>
        );
      })}
    </g>
  );
}

export function MaterialPicker() {
  const t = useT();
  const reduce = useReducedMotion();
  const [id, setId] = useState<MaterialId>("copper");
  const [on, setOn] = useState(false);
  const [celsius, setCelsius] = useState(25);
  const info = MATERIALS[id];
  const level = current(id, on, celsius);
  const flow = flowOf(level);
  const progress = useMotionValue(0);

  useAnimationFrame((_, delta) => {
    if (reduce || level === 0) return;
    progress.set(progress.get() + level * MAX_SPEED * (Math.min(delta, 50) / 1000));
  });

  const heat = (celsius / 150) * 0.5;
  const electrons = freeElectrons(id, celsius);

  return (
    <>
      <div className="si-pills" role="group" aria-label={t({ en: "Material", ja: "材料", fr: "Matériau" })}>
        {MATERIAL_IDS.map((m) => (
          <button key={m} type="button" className={m === id ? "si-pill active" : "si-pill"} onClick={() => setId(m)} aria-pressed={m === id}>
            {t(MATERIALS[m].name)}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 640 372"
        width="100%"
        role="img"
        aria-label={t({
          en: `${info.name.en} at ${celsius} °C, switch ${on ? "ON" : "OFF"}, current ${FLOW[flow].en}`,
          ja: `${info.name.ja}、${celsius} °C、スイッチ${on ? "ON" : "OFF"}、電流は${FLOW[flow].ja}`,
          fr: `${pick(info.name, "fr")} à ${celsius} °C, interrupteur sur ${on ? "ON" : "OFF"}, courant : ${pick(FLOW[flow], "fr")}`,
        })}
      >
        <rect x={LOOP.left} y={LOOP.top} width={LOOP_W} height={LOOP_H} fill="none" stroke="var(--line)" strokeWidth={6} rx={4} />
        <g fill="var(--electron)" opacity={level > 0 ? 1 : 0.35}>
          {DOTS.map((offset) => (
            <Electron key={offset} progress={progress} offset={offset} />
          ))}
        </g>
        <g>
          <rect x={LOOP.left - 20} y={96} width={40} height={30} fill="var(--panel)" />
          <line x1={LOOP.left - 18} x2={LOOP.left + 18} y1={104} y2={104} stroke="var(--muted)" strokeWidth={3} />
          <line x1={LOOP.left - 10} x2={LOOP.left + 10} y1={118} y2={118} stroke="var(--muted)" strokeWidth={5} />
          <text x={LOOP.left + 26} y={99} fontSize={16} fontWeight={800} fill="var(--good)">
            +
          </text>
          <text x={LOOP.left + 26} y={130} fontSize={18} fontWeight={800} fill="var(--bad)">
            −
          </text>
        </g>
        <g>
          <rect x={BLOCK.x - 6} y={BLOCK.y - 6} width={BLOCK.w + 12} height={BLOCK.h + 12} rx={12} fill="none" stroke="var(--accent)" strokeWidth={3} opacity={level * 0.9} />
          <rect x={BLOCK.x} y={BLOCK.y} width={BLOCK.w} height={BLOCK.h} rx={8} fill={info.color} style={{ transition: "fill .3s" }} />
          <rect x={BLOCK.x} y={BLOCK.y} width={BLOCK.w} height={BLOCK.h} rx={8} fill="#fb923c" opacity={heat} />
          <text x={BLOCK.x + BLOCK.w / 2} y={BLOCK.y + BLOCK.h / 2} dy="0.35em" textAnchor="middle" fontSize={26} fontWeight={800} fill="#0b1020">
            {info.symbol}
          </text>
          <text x={BLOCK.x + BLOCK.w / 2} y={BLOCK.y + BLOCK.h + 26} textAnchor="middle" fontSize={17} fill="var(--muted)">
            {`${celsius} °C`}
          </text>
        </g>
        <g>
          <rect x={BLOCK.x + 20} y={BLOCK.y - 22} width={BLOCK.w - 40} height={9} rx={3} fill={on ? "var(--accent)" : "var(--off)"} style={{ transition: "fill .2s" }} />
          <text x={BLOCK.x + BLOCK.w + 12} y={BLOCK.y - 12} fontSize={17} fontWeight={700} fill={on ? "var(--accent)" : "var(--muted)"}>
            {t({ en: `switch ${on ? "ON" : "OFF"}`, ja: `スイッチ ${on ? "ON" : "OFF"}`, fr: `interrupteur ${on ? "ON" : "OFF"}` })}
          </text>
        </g>
        <g>
          <rect x={METER.x} y={METER.y} width={METER.w} height={METER.h} rx={8} fill="var(--panel-2)" stroke="var(--line)" strokeWidth={2} />
          <text x={METER.x + 12} y={METER.y + 19} fontSize={16} fill="var(--muted)">
            <T en="current" ja="電流" fr="courant" />
          </text>
          <text x={METER.x + METER.w - 12} y={METER.y + 19} textAnchor="end" fontSize={16} fontWeight={700} fill={flow === "leak" ? "var(--bad)" : flow === "full" ? "var(--accent)" : "var(--muted)"}>
            {t(FLOW[flow])}
          </text>
          <rect x={METER.x + 12} y={METER.y + 27} width={METER.w - 24} height={10} rx={5} fill="var(--off)" />
          <motion.rect
            x={METER.x + 12}
            y={METER.y + 27}
            height={10}
            rx={5}
            fill={flow === "leak" ? "var(--bad)" : "var(--accent)"}
            initial={false}
            animate={{ width: (METER.w - 24) * level }}
            transition={{ duration: 0.4 }}
          />
        </g>
        <Gauge selected={id} celsius={celsius} />
      </svg>
      <p className="si-caption">{t(caption(id, on, celsius, level))}</p>
      <div className="controls">
        <button type="button" className={on ? "btn primary" : "btn"} onClick={() => setOn((v) => !v)} aria-pressed={on}>
          {on ? <T en="Turn the switch OFF" ja="スイッチをOFFにする" fr="Mettre l’interrupteur sur OFF" /> : <T en="Turn the switch ON" ja="スイッチをONにする" fr="Mettre l’interrupteur sur ON" />}
        </button>
        <label className="si-slider">
          <T en="Temperature" ja="温度" fr="Température" />
          <input type="range" min={0} max={150} step={5} value={celsius} onChange={(e) => setCelsius(Number(e.target.value))} />
          <span className="si-value">{`${celsius} °C`}</span>
        </label>
      </div>
      <div className="si-card">
        <div className="si-card-head">
          <span className="si-chip" style={{ background: info.color }}>
            {info.symbol}
          </span>
          <strong>{t(info.name)}</strong>
          <span className={`si-kind ${info.kind}`}>{t(KIND[info.kind])}</span>
        </div>
        <dl className="si-facts">
          {info.kind === "semiconductor" && (
            <div>
              <dt>
                <T en="Band gap" ja="バンドギャップ" fr="Bande interdite" />
              </dt>
              <dd>{`${info.bandGapEv.toFixed(2)} eV`}</dd>
            </div>
          )}
          <div>
            <dt>
              <T en="Free electrons with the switch OFF" ja="スイッチOFFのときの自由電子" fr="Électrons libres, interrupteur sur OFF" />
            </dt>
            <dd>
              {electrons > 0
                ? t({ en: `${scientific(electrons)} per cm³ at ${celsius} °C`, ja: `${celsius} °Cで1 cm³あたり${scientific(electrons)}個`, fr: `${scientific(electrons).replace(".", ",")} par cm³ à ${celsius} °C` })
                : t({ en: "almost none", ja: "ほぼゼロ", fr: "presque aucun" })}
            </dd>
          </div>
        </dl>
        <ul className="si-notes">
          {info.notes.map((note) => (
            <li key={note.text.en} className={note.tone}>
              <span aria-hidden>{note.tone === "pro" ? "✓" : "✗"}</span> {t(note.text)}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
