import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { Stage } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import type { Point } from "../gates/svg";
import { MEMORY, emptyCache, ramValue, readCache, type Cache, type CacheAccess } from "./logic";

const SLOTS = 4;
const ADDRESSES = Array.from({ length: 16 }, (_, a) => a);
const LOOP = [4, 5, 6, 7, 4, 5, 6, 7];

const CPU: Point = { x: 64, y: 125 };
const slotBox = (i: number) => ({ x: 204, y: 56 + i * 43, w: 142, h: 36 });
const cellBox = (a: number) => ({ x: 452 + (a % 4) * 62, y: 56 + Math.floor(a / 4) * 43, w: 56, h: 36 });
const center = (b: { x: number; y: number; w: number; h: number }): Point => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

type Flash = { kind: "hit" | "miss" | "ram"; slot: number; address: number };
type Report = { address: number; access: CacheAccess };
type Stats = { hits: number; misses: number; cycles: number };
const NO_STATS: Stats = { hits: 0, misses: 0, cycles: 0 };

const SLOT_TINT: Record<Flash["kind"], string> = { hit: "var(--good)", miss: "var(--bad)", ram: "var(--bad)" };

function describe({ address, access }: Report): Bi {
  if (access.hit)
    return {
      en: `Address ${address}: HIT! L1 had a copy, so the load took ${access.cycles} cycles.`,
      ja: `アドレス ${address}：ヒット！L1にコピーがあったので、${access.cycles}サイクルで読み込めました。`,
      fr: `Adresse ${address} : SUCCÈS ! L1 en avait une copie, donc la lecture a pris ${access.cycles} cycles.`,
    };
  const { evicted } = access;
  return {
    en: `Address ${address}: MISS. It wasn't in L1, so the CPU waited ${access.cycles} cycles for RAM. A copy is now in the cache.${
      evicted === null ? "" : ` The copy replaced address ${evicted}, which was used longest ago.`
    }`,
    ja: `アドレス ${address}：ミス。L1になかったので、CPUはRAMを${access.cycles}サイクル待ちました。これでキャッシュにコピーが入りました。${
      evicted === null ? "" : `このコピーは、いちばん長く使われていなかったアドレス ${evicted} と入れ替わりました。`
    }`,
    fr: `Adresse ${address} : DÉFAUT. Elle n’était pas dans L1, donc le processeur a attendu la RAM pendant ${access.cycles} cycles. Une copie est maintenant dans le cache.${
      evicted === null ? "" : ` Cette copie a remplacé l’adresse ${evicted}, celle qui avait servi il y a le plus longtemps.`
    }`,
  };
}

export function CacheDemo() {
  const t = useT();
  const [scope, animate] = useAnimate<SVGSVGElement>();
  const packet = useRef<SVGGElement>(null);
  const reduce = useReducedMotion();
  const [cache, setCache] = useState<Cache>(() => emptyCache(SLOTS));
  const cacheRef = useRef(cache);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const alive = useRef(true);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [cargo, setCargo] = useState<string | null>(null);
  const [got, setGot] = useState<number | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [stats, setStats] = useState<Stats>(NO_STATS);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const commit = (next: Cache) => {
    cacheRef.current = next;
    setCache(next);
  };

  const fly = async (to: Point, seconds: number) => {
    if (packet.current) await animate(packet.current, { x: to.x, y: to.y }, { duration: reduce ? 0 : seconds, ease: "easeInOut" });
  };

  async function fetchOne(address: number) {
    const { cache: next, access } = readCache(cacheRef.current, address);
    const slot = center(slotBox(access.slot));
    setCargo(`#${address}`);
    if (packet.current) await animate(packet.current, { x: CPU.x, y: CPU.y }, { duration: 0 });
    await fly(slot, 0.45);
    setFlash({ kind: access.hit ? "hit" : "miss", slot: access.slot, address });
    if (!access.hit) {
      await fly(center(cellBox(address)), 1.1);
      setFlash({ kind: "ram", slot: access.slot, address });
      setCargo(String(ramValue(address)));
      await fly(slot, 1.1);
    }
    commit(next);
    setCargo(String(ramValue(address)));
    await fly(CPU, 0.45);
    setCargo(null);
    setFlash(null);
    setGot(ramValue(address));
    setReport({ address, access });
    setStats((s) => ({
      hits: s.hits + Number(access.hit),
      misses: s.misses + Number(!access.hit),
      cycles: s.cycles + access.cycles,
    }));
  }

  async function run(addresses: readonly number[]) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    for (const a of addresses) {
      if (!alive.current) return;
      await fetchOne(a);
    }
    busyRef.current = false;
    setBusy(false);
  }

  const reset = () => {
    commit(emptyCache(SLOTS));
    setStats(NO_STATS);
    setReport(null);
    setGot(null);
  };

  const onKey = (a: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      void run([a]);
    }
  };

  const loads = stats.hits + stats.misses;
  const cached = new Set(cache.lines.flatMap((l) => (l ? [l.address] : [])));

  return (
    <Stage
      title={{ en: "Cache hit vs. cache miss", ja: "キャッシュヒットとキャッシュミス", fr: "Succès de cache ou défaut de cache" }}
      hint={{
        en: "Click any RAM box to load it. Click the same one again and watch it come from the cache.",
        ja: "RAMのマスをクリックすると、その値を読み込みます。同じマスをもう一度クリックすると、今度はキャッシュから届くようすが見られます。",
        fr: "Cliquez sur une case de la RAM pour la lire. Cliquez de nouveau sur la même et regardez-la arriver du cache.",
      }}
    >
      <svg
        ref={scope}
        viewBox="0 0 720 250"
        width={720}
        role="group"
        aria-label={t({
          en: "CPU, L1 cache with 4 slots, and RAM with 16 addresses",
          ja: "CPU、4つの枠があるL1キャッシュ、16個のアドレスがあるRAM",
          fr: "Processeur, cache L1 à 4 emplacements et RAM à 16 adresses",
        })}
      >
        <path d={`M112 ${CPU.y} H190`} strokeWidth={4} style={{ stroke: "var(--line)" }} />
        <path d={`M360 ${CPU.y} H440`} strokeWidth={4} style={{ stroke: "var(--line)" }} />
        <text x={151} y={CPU.y - 10} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
          {t({ en: `${MEMORY.l1.cycles} cycles`, ja: `${MEMORY.l1.cycles}サイクル`, fr: `${MEMORY.l1.cycles} cycles` })}
        </text>
        <text x={400} y={CPU.y - 10} textAnchor="middle" fontSize={11} style={{ fill: "var(--muted)" }}>
          {t({ en: `+${MEMORY.ram.cycles} cycles`, ja: `+${MEMORY.ram.cycles}サイクル`, fr: `+${MEMORY.ram.cycles} cycles` })}
        </text>

        <rect x={16} y={85} width={96} height={80} rx={12} strokeWidth={3} style={{ fill: "var(--panel-2)", stroke: "var(--accent-2)" }} />
        <text x={CPU.x} y={115} textAnchor="middle" fontSize={18} fontWeight={800} style={{ fill: "var(--text)" }}>
          CPU
        </text>
        <text x={CPU.x} y={145} textAnchor="middle" fontSize={13} style={{ fill: "var(--accent)", fontFamily: "var(--mono)" }}>
          {got === null ? t({ en: "waiting", ja: "待機中", fr: "en attente" }) : t({ en: `got ${got}`, ja: `${got} を取得`, fr: `reçu ${got}` })}
        </text>

        <rect x={190} y={20} width={170} height={215} rx={12} strokeWidth={2} style={{ fill: "var(--panel-2)", stroke: "var(--line)" }} />
        <text x={275} y={42} textAnchor="middle" fontSize={14} fontWeight={800} style={{ fill: "var(--accent-2)" }}>
          {t({ en: "L1 cache", ja: "L1キャッシュ", fr: "Cache L1" })}
        </text>
        {cache.lines.map((line, i) => {
          const b = slotBox(i);
          const lit = flash?.slot === i ? SLOT_TINT[flash.kind] : null;
          return (
            <g key={i}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={8}
                strokeWidth={2}
                style={{
                  fill: lit ? `color-mix(in srgb, ${lit} 28%, var(--panel))` : "var(--panel)",
                  stroke: lit ?? "var(--line)",
                  transition: "fill .2s, stroke .2s",
                }}
              />
              <AnimatePresence initial={false}>
                <motion.text
                  key={line?.address ?? "empty"}
                  x={b.x + b.w / 2}
                  y={b.y + b.h / 2 + 5}
                  textAnchor="middle"
                  fontSize={14}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ fill: line ? "var(--text)" : "var(--muted)", fontFamily: "var(--mono)" }}
                >
                  {line ? `#${line.address} → ${ramValue(line.address)}` : t({ en: "empty", ja: "空き", fr: "vide" })}
                </motion.text>
              </AnimatePresence>
            </g>
          );
        })}
        {flash && flash.kind !== "ram" && (
          <text
            x={275}
            y={232}
            textAnchor="middle"
            fontSize={13}
            fontWeight={800}
            style={{ fill: flash.kind === "hit" ? "var(--good)" : "var(--bad)" }}
          >
            {flash.kind === "hit" ? t({ en: "HIT ✓", ja: "ヒット ✓", fr: "SUCCÈS ✓" }) : t({ en: "MISS ✗", ja: "ミス ✗", fr: "DÉFAUT ✗" })}
          </text>
        )}

        <rect x={440} y={20} width={264} height={215} rx={12} strokeWidth={2} style={{ fill: "var(--panel-2)", stroke: "var(--line)" }} />
        <text x={572} y={42} textAnchor="middle" fontSize={14} fontWeight={800} style={{ fill: "var(--electron)" }}>
          RAM
        </text>
        {ADDRESSES.map((a) => {
          const b = cellBox(a);
          const reading = flash?.kind === "ram" && flash.address === a;
          return (
            <g
              key={a}
              role="button"
              tabIndex={busy ? -1 : 0}
              aria-label={t({ en: `Load address ${a}`, ja: `アドレス ${a} を読み込む`, fr: `Lire l’adresse ${a}` })}
              aria-disabled={busy}
              onClick={() => void run([a])}
              onKeyDown={onKey(a)}
              style={{ cursor: busy ? "wait" : "pointer", outline: "none" }}
            >
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={6}
                strokeWidth={2}
                style={{
                  fill: reading ? "color-mix(in srgb, var(--electron) 35%, var(--panel))" : "var(--panel)",
                  stroke: reading ? "var(--electron)" : cached.has(a) ? "var(--accent)" : "var(--line)",
                  transition: "fill .2s, stroke .2s",
                }}
              />
              <text x={b.x + 5} y={b.y + 12} fontSize={9} style={{ fill: "var(--muted)", fontFamily: "var(--mono)" }}>
                #{a}
              </text>
              <text x={b.x + b.w / 2 + 4} y={b.y + 25} textAnchor="middle" fontSize={14} fontWeight={700} style={{ fill: "var(--text)", fontFamily: "var(--mono)" }}>
                {ramValue(a)}
              </text>
            </g>
          );
        })}

        <g ref={packet} style={{ opacity: cargo === null ? 0 : 1, pointerEvents: "none", transition: "opacity .2s" }}>
          <circle r={16} style={{ fill: "var(--electron)", filter: "drop-shadow(0 0 8px var(--electron))" }} />
          <text y={4} textAnchor="middle" fontSize={11} fontWeight={800} style={{ fill: "var(--bg)", fontFamily: "var(--mono)" }}>
            {cargo}
          </text>
        </g>
      </svg>
      <p aria-live="polite" style={{ minHeight: "3.2em", margin: "10px 0 0" }}>
        {t(
          report
            ? describe(report)
            : {
                en: "The cache starts empty. Pick an address in RAM for the CPU to load.",
                ja: "最初、キャッシュは空です。CPUに読み込ませたいアドレスをRAMから選びましょう。",
                fr: "Le cache est vide au départ. Choisissez dans la RAM une adresse que le processeur va lire.",
              },
        )}
      </p>
      <div className="controls">
        <button className="btn primary" onClick={() => void run(LOOP)} disabled={busy}>
          {t({ en: "🔁 Run a loop: load #4–#7 twice", ja: "🔁 ループを実行：#4〜#7 を2回読み込む", fr: "🔁 Lancer une boucle : lire #4–#7 deux fois" })}
        </button>
        <button className="btn" onClick={reset} disabled={busy}>
          {t({ en: "Empty the cache", ja: "キャッシュを空にする", fr: "Vider le cache" })}
        </button>
        {loads > 0 && (
          <span style={{ fontFamily: "var(--mono)", fontSize: ".92rem" }}>
            <T
              en={
                <>
                  <span style={{ color: "var(--good)" }}>
                    {stats.hits} {stats.hits === 1 ? "hit" : "hits"}
                  </span>{" "}
                  ·{" "}
                  <span style={{ color: "var(--bad)" }}>
                    {stats.misses} {stats.misses === 1 ? "miss" : "misses"}
                  </span>{" "}
                  · {stats.cycles} cycles{" "}
                  <span style={{ color: "var(--muted)" }}>(without a cache: {loads * MEMORY.ram.cycles})</span>
                </>
              }
              ja={
                <>
                  <span style={{ color: "var(--good)" }}>ヒット {stats.hits}</span> ·{" "}
                  <span style={{ color: "var(--bad)" }}>ミス {stats.misses}</span> · {stats.cycles}サイクル
                  <span style={{ color: "var(--muted)" }}>（キャッシュなしなら {loads * MEMORY.ram.cycles}）</span>
                </>
              }
              fr={
                <>
                  <span style={{ color: "var(--good)" }}>{stats.hits} succès</span>{" "}
                  ·{" "}
                  <span style={{ color: "var(--bad)" }}>
                    {stats.misses} {stats.misses > 1 ? "défauts" : "défaut"}
                  </span>{" "}
                  · {stats.cycles} cycles{" "}
                  <span style={{ color: "var(--muted)" }}>(sans cache : {loads * MEMORY.ram.cycles})</span>
                </>
              }
            />
          </span>
        )}
      </div>
    </Stage>
  );
}
