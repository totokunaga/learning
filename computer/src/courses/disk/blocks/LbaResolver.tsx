import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import {
  TOY_HDD,
  TOY_SSD,
  TOY_WRITE_ORDER,
  filledSsd,
  freePages,
  hddBlockCount,
  hddLocate,
  slotAddress,
  ssdLocate,
  ssdWrite,
  trackSizes,
  type PageAddress,
} from "./geometry";

const BLOCKS = hddBlockCount(TOY_HDD);
const TRACKS = trackSizes(TOY_HDD);
const FIRST_LBA = TRACKS.map((_, t) => TRACKS.slice(0, t).reduce((a, b) => a + b, 0));
const START_SSD = filledSsd(TOY_SSD, TOY_WRITE_ORDER);

const C = { x: 130, y: 130 };
const R_OUT = 112;
const R_IN = 44;
const BAND = (R_OUT - R_IN) / TRACKS.length;
const trackRadius = (t: number) => R_OUT - BAND * (t + 0.5);
const PIVOT = { x: 282, y: 36 };
const ARM = 160;
const deg = (rad: number) => (rad * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

/** Where the head tip crosses a track: the upper intersection of the track circle and the arm's reach. */
function headPoint(track: number) {
  const r = trackRadius(track);
  const dx = PIVOT.x - C.x;
  const dy = PIVOT.y - C.y;
  const d = Math.hypot(dx, dy);
  const a = (r * r - ARM * ARM + d * d) / (2 * d);
  const h = Math.sqrt(r * r - a * a);
  const bx = C.x + (a * dx) / d;
  const by = C.y + (a * dy) / d;
  const p1 = { x: bx + (h * -dy) / d, y: by + (h * dx) / d };
  const p2 = { x: bx - (h * -dy) / d, y: by - (h * dx) / d };
  return p1.y < p2.y ? p1 : p2;
}
const armAngle = (track: number) => {
  const p = headPoint(track);
  return Math.atan2(p.y - PIVOT.y, p.x - PIVOT.x);
};
const headAngle = (track: number) => {
  const p = headPoint(track);
  return deg(Math.atan2(p.y - C.y, p.x - C.x));
};

/** Sector s sits counterclockwise of sector s-1, so the clockwise spin brings them under the head in order. */
const sectorAngle = (s: number, n: number) => (-s * 360) / n;

function wedge(r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => `${C.x + r * Math.cos(rad(a))} ${C.y + r * Math.sin(rad(a))}`;
  return `M${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}

type HddPhase = "seek" | "spin" | "here";

const HDD_TEXT: Record<HddPhase, (track: number, sector: number) => Bi> = {
  seek: (t) => ({ en: `Swinging the head to track ${t}…`, ja: `ヘッドをトラック${t}へ動かしています…`, fr: `Déplacement de la tête vers la piste ${t}…` }),
  spin: (_, s) => ({ en: `Waiting for sector ${s} to come around under the head…`, ja: `セクタ${s}がヘッドの下に回ってくるのを待っています…`, fr: `Attente du secteur ${s}, qui doit passer sous la tête…` }),
  here: (t, s) => ({ en: `Found it at track ${t}, sector ${s}.`, ja: `見つかりました。トラック${t}、セクタ${s}です。`, fr: `Trouvé sur la piste ${t}, secteur ${s}.` }),
};

function HddView({ lba, request }: { lba: number; request: number }) {
  const t = useT();
  const reduce = useReducedMotion();
  const spot = hddLocate(TOY_HDD, lba);
  const theta = useMotionValue(armAngle(0));
  const spin = useMotionValue(headAngle(0));
  const [phase, setPhase] = useState<HddPhase>("here");
  const at = (r: number) => [useTransform(theta, (a) => PIVOT.x + r * Math.cos(a)), useTransform(theta, (a) => PIVOT.y + r * Math.sin(a))] as const;
  const [sx, sy] = at(ARM - 11);
  const [tx, ty] = at(ARM - 6);
  const [mx, my] = at(ARM * 0.3);
  const upright = useTransform(spin, (v) => -v);

  useEffect(() => {
    let stopped = false;
    let spinning: { stop: () => void } | null = null;
    const target = armAngle(spot.track);
    const moving = Math.abs(target - theta.get()) > 1e-6;
    setPhase(moving ? "seek" : "spin");
    const seek = animate(theta, target, { duration: reduce || !moving ? 0 : 0.5, ease: "easeInOut" });
    seek.then(() => {
      if (stopped) return;
      setPhase("spin");
      const now = spin.get();
      const delta = (((headAngle(spot.track) - sectorAngle(spot.sector, spot.sectorsPerTrack) - now) % 360) + 360) % 360;
      const turn = animate(spin, now + delta, { duration: reduce ? 0 : (delta / 360) * 1.6, ease: "linear" });
      spinning = turn;
      turn.then(() => !stopped && setPhase("here"));
    });
    return () => {
      stopped = true;
      seek.stop();
      spinning?.stop();
    };
  }, [request, spot.track, spot.sector, spot.sectorsPerTrack, reduce, theta, spin]);

  const before = FIRST_LBA[spot.track]!;
  return (
    <div className="bk-drive">
      <div className="bk-drive-title">HDD</div>
      <svg viewBox="0 0 300 250" role="img" aria-label={t({ en: `HDD platter. LBA ${lba} is track ${spot.track}, sector ${spot.sector}.`, ja: `HDDのプラッタ。LBA ${lba}はトラック${spot.track}、セクタ${spot.sector}です。`, fr: `Plateau de disque dur. Le LBA ${lba} est sur la piste ${spot.track}, secteur ${spot.sector}.` })}>
        <motion.g style={{ rotate: spin }}>
          <circle cx={C.x} cy={C.y} r={R_OUT + 4} fill="#1e293b" stroke="#475569" />
          {TRACKS.map((n, track) =>
            Array.from({ length: n }, (_, s) => {
              const a = sectorAngle(s, n);
              const half = 180 / n - 1.2;
              const r0 = R_OUT - BAND * (track + 1) + 1;
              const r1 = R_OUT - BAND * track - 1;
              const me = track === spot.track && s === spot.sector;
              const fill = me && phase === "here" ? "var(--accent)" : track % 2 ? "#334155" : "#3b4a63";
              const label = FIRST_LBA[track]! + s;
              const lx = C.x + trackRadius(track) * Math.cos(rad(a));
              const ly = C.y + trackRadius(track) * Math.sin(rad(a));
              return (
                <g key={`${track}-${s}`}>
                  <path d={wedge(r0, r1, a - half, a + half)} fill={fill} stroke={me ? "var(--warn)" : "none"} strokeWidth={me ? 2 : 0} />
                  <motion.text x={lx} y={ly + 3} textAnchor="middle" fontSize={8.5} fill={me && phase === "here" ? "var(--on-accent)" : "#cbd5e1"} fontFamily="var(--mono)" style={{ rotate: upright }}>
                    {label}
                  </motion.text>
                </g>
              );
            }),
          )}
          {phase === "here" &&
            (() => {
              const a = sectorAngle(spot.sector, spot.sectorsPerTrack);
              const half = 180 / spot.sectorsPerTrack - 1.2;
              return (
                <motion.path
                  key={request}
                  d={wedge(R_OUT - BAND * (spot.track + 1) + 1, R_OUT - BAND * spot.track - 1, a - half, a + half)}
                  fill="#fff"
                  initial={{ opacity: 0.85 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.9 }}
                />
              );
            })()}
          <circle cx={C.x} cy={C.y} r={R_IN - 4} fill="#64748b" />
          <circle cx={C.x} cy={C.y} r={8} fill="#94a3b8" />
        </motion.g>
        <circle cx={PIVOT.x} cy={PIVOT.y} r={13} fill="#64748b" />
        <motion.line x1={PIVOT.x} y1={PIVOT.y} x2={sx} y2={sy} stroke="#cbd5e1" strokeWidth={5} strokeLinecap="round" />
        <motion.line x1={sx} y1={sy} x2={tx} y2={ty} stroke="var(--warn)" strokeWidth={2} />
        <motion.circle cx={sx} cy={sy} r={4} fill="var(--warn)" />
        <circle cx={PIVOT.x} cy={PIVOT.y} r={5} fill="#cbd5e1" />
        <motion.text x={mx} y={my} dy={-9} textAnchor="middle" fontSize={11} fill="var(--warn)">
          {t({ en: "head", ja: "ヘッド", fr: "tête" })}
        </motion.text>
      </svg>
      <p className="bk-drive-note mono">
        {t({ en: `track ${spot.track}, sector ${spot.sector}`, ja: `トラック${spot.track}、セクタ${spot.sector}`, fr: `piste ${spot.track}, secteur ${spot.sector}` })}
      </p>
      <p className="bk-drive-say">
        {t({
          en: `The drive calculates it. Tracks before track ${spot.track} hold ${before} blocks, and ${lba} − ${before} = ${spot.sector}.`,
          ja: `計算で決まります。トラック${spot.track}より外側のトラックに${before}ブロックあるので、${lba} − ${before} = ${spot.sector}です。`,
          fr: `Le disque le calcule. Les pistes avant la piste ${spot.track} contiennent ${before} blocs, et ${lba} − ${before} = ${spot.sector}.`,
        })}
      </p>
      <p className="bk-drive-status" aria-live="polite">
        {t(HDD_TEXT[phase](spot.track, spot.sector))}
      </p>
    </div>
  );
}

const CHIP_W = 136;
const CHIP_H = 104;
const chipOrigin = (chip: number) => ({ x: 8 + (chip % 2) * (CHIP_W + 12), y: 6 + Math.floor(chip / 2) * (CHIP_H + 10) });
const pageBox = (a: PageAddress) => {
  const o = chipOrigin(a.chip);
  return { x: o.x + 8 + a.page * 31, y: o.y + 24 + a.block * 26, w: 28, h: 22 };
};

function SsdView({ lba, ssd, moved }: { lba: number; ssd: typeof START_SSD; moved: PageAddress | null }) {
  const t = useT();
  const here = ssdLocate(TOY_SSD, ssd, lba)!;
  const rows = Array.from({ length: 5 }, (_, i) => Math.max(0, Math.min(BLOCKS - 5, lba - 2)) + i);
  return (
    <div className="bk-drive">
      <div className="bk-drive-title">SSD</div>
      <table className="bk-map">
        <thead>
          <tr>
            <th>LBA</th>
            <th>
              <T en="chip" ja="チップ" fr="puce" />
            </th>
            <th>
              <T en="block" ja="ブロック" fr="bloc" />
            </th>
            <th>
              <T en="page" ja="ページ" fr="page" />
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const a = ssdLocate(TOY_SSD, ssd, row)!;
            return (
              <tr key={row} className={row === lba ? "on" : undefined}>
                <td>{row}</td>
                {[a.chip, a.block, a.page].map((v, i) => (
                  <motion.td key={`${i}-${row}-${a.chip}-${a.block}-${a.page}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                    {v}
                  </motion.td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <svg viewBox="0 0 296 234" role="img" aria-label={t({ en: `Four flash chips. LBA ${lba} is on chip ${here.chip}, block ${here.block}, page ${here.page}.`, ja: `4枚のフラッシュチップ。LBA ${lba}はチップ${here.chip}、ブロック${here.block}、ページ${here.page}にあります。`, fr: `Quatre puces flash. Le LBA ${lba} est sur la puce ${here.chip}, bloc ${here.block}, page ${here.page}.` })}>
        {[0, 1, 2, 3].map((chip) => {
          const o = chipOrigin(chip);
          return (
            <g key={chip}>
              <rect x={o.x} y={o.y} width={CHIP_W} height={CHIP_H} rx={8} fill="#111827" stroke={chip === here.chip ? "var(--accent)" : "#334155"} strokeWidth={chip === here.chip ? 2 : 1} />
              <text x={o.x + 8} y={o.y + 16} fontSize={11} fill="var(--muted)">
                {t({ en: `chip ${chip}`, ja: `チップ${chip}`, fr: `puce ${chip}` })}
              </text>
            </g>
          );
        })}
        {ssd.pages.map((p, slot) => {
          const a = slotAddress(TOY_SSD, slot);
          const b = pageBox(a);
          const me = p.kind === "valid" && p.lba === lba;
          const fill = me ? "var(--accent)" : p.kind === "valid" ? "#1e3a5f" : p.kind === "invalid" ? "#3f3f46" : "#0f172a";
          return (
            <g key={slot}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={3} fill={fill} stroke={p.kind === "free" ? "#334155" : "none"} strokeDasharray={p.kind === "free" ? "3 2" : undefined} />
              {p.kind !== "free" && (
                <text x={b.x + b.w / 2} y={b.y + 15} textAnchor="middle" fontSize={10} fontFamily="var(--mono)" fill={me ? "var(--on-accent)" : p.kind === "invalid" ? "#71717a" : "#cbd5e1"} textDecoration={p.kind === "invalid" ? "line-through" : undefined}>
                  {p.lba}
                </text>
              )}
            </g>
          );
        })}
        {moved && (
          <motion.rect
            key={`${moved.chip}-${moved.block}-${moved.page}`}
            {...(({ x, y, w, h }) => ({ x: x - 2, y: y - 2, width: w + 4, height: h + 4 }))(pageBox(moved))}
            rx={4}
            fill="none"
            stroke="var(--bad)"
            strokeWidth={2}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0.35 }}
            transition={{ duration: 1.2 }}
          />
        )}
      </svg>
      <p className="bk-drive-note mono">
        {t({ en: `chip ${here.chip}, block ${here.block}, page ${here.page}`, ja: `チップ${here.chip}、ブロック${here.block}、ページ${here.page}`, fr: `puce ${here.chip}, bloc ${here.block}, page ${here.page}` })}
      </p>
      <p className="bk-drive-say">
        <T en="The drive looks it up in its mapping table. Each row of 4 pages is one block, and gray pages hold old copies." ja="対応表で調べます。4ページの横の列が1つのブロックで、灰色のページは古いコピーです。" fr="Le disque le cherche dans sa table de correspondance. Chaque rangée de 4 pages est un bloc, et les pages grises contiennent d’anciennes copies." />
      </p>
      <p className="bk-drive-status" aria-live="polite">
        {t({ en: `Found it in one lookup, with nothing to move or wait for. ${freePages(ssd)} pages are still free.`, ja: `対応表を1回調べるだけで見つかり、動かすものも待つものもありません。空きページは残り${freePages(ssd)}個です。`, fr: `Trouvé en une seule recherche, sans rien déplacer ni attendre. Il reste ${freePages(ssd)} pages libres.` })}
      </p>
    </div>
  );
}

export function LbaResolver() {
  const t = useT();
  const [lba, setLba] = useState(17);
  const [request, setRequest] = useState(0);
  const [ssd, setSsd] = useState(START_SSD);
  const [moved, setMoved] = useState<PageAddress | null>(null);
  const [said, setSaid] = useState<Bi | null>(null);

  const pick = (n: number) => {
    setLba(n);
    setMoved(null);
    setSaid(null);
    setRequest((r) => r + 1);
  };
  const rewrite = () => {
    const w = ssdWrite(TOY_SSD, ssd, lba);
    if (!w) return;
    setSsd(w.next);
    setMoved(w.from);
    setRequest((r) => r + 1);
    setSaid({
      en: `The operating system wrote LBA ${lba} again. The HDD wrote over the same sector. The SSD wrote to a free page on chip ${w.to.chip} and marked the old page invalid. The address stayed ${lba}.`,
      ja: `OSがLBA ${lba}にもう一度書き込みました。HDDは同じセクタに上書きしました。SSDはチップ${w.to.chip}の空きページに書き、古いページを無効にしました。アドレスは${lba}のままです。`,
      fr: `Le système d’exploitation a de nouveau écrit le LBA ${lba}. Le disque dur a écrit par-dessus le même secteur. Le SSD a écrit dans une page libre de la puce ${w.to.chip} et a marqué l’ancienne page comme invalide. L’adresse est restée ${lba}.`,
    });
  };
  const full = freePages(ssd) === 0;

  return (
    <>
      <div className="bk-strip-label">
        <T en="What the operating system sees: blocks numbered 0 to 39" ja="OSから見えるもの。0から39まで番号のついたブロック" fr="Ce que voit le système d’exploitation : des blocs numérotés de 0 à 39" />
      </div>
      <div className="bk-lbas" role="group" aria-label={t({ en: "Logical block addresses", ja: "論理ブロックアドレス", fr: "Adresses de blocs logiques" })}>
        {Array.from({ length: BLOCKS }, (_, n) => (
          <button key={n} type="button" className={n === lba ? "bk-lba on" : "bk-lba"} onClick={() => pick(n)} aria-pressed={n === lba}>
            {n}
          </button>
        ))}
      </div>
      <div className="bk-drives">
        <HddView lba={lba} request={request} />
        <SsdView lba={lba} ssd={ssd} moved={moved} />
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={rewrite} disabled={full}>
          {t({ en: `Write LBA ${lba} again`, ja: `LBA ${lba}にもう一度書く`, fr: `Réécrire le LBA ${lba}` })}
        </button>
        <button type="button" className="btn" onClick={() => (setSsd(START_SSD), setMoved(null), setSaid(null))}>
          <T en="Reset the SSD" ja="SSDを元に戻す" fr="Réinitialiser le SSD" />
        </button>
      </div>
      <p className="bk-caption" aria-live="polite">
        {full ? (
          <T
            en="No free pages are left. A real SSD would now run garbage collection to erase a block full of old copies."
            ja="空きページがなくなりました。本物のSSDなら、ここでガベージコレクションを動かし、古いコピーでいっぱいのブロックを消去します。"
            fr="Il ne reste aucune page libre. Un vrai SSD lancerait maintenant le ramasse-miettes pour effacer un bloc plein d’anciennes copies."
          />
        ) : (
          said && t(said)
        )}
      </p>
    </>
  );
}
