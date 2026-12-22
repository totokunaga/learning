import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { downAt, singlePointsOfFailure } from "../outages/cascade";
import { CascadeGraph, WAVE_S, useNarrow, type GraphNode } from "../outages/CascadeGraph";
import { PARTS, SITE, TWIN, type SitePart } from "./site";

const NAME: Record<SitePart, { icon: string; label: Bi }> = {
  site: { icon: "👥", label: { en: "Your users", ja: "ユーザー" } },
  dns: { icon: "🌐", label: { en: "DNS", ja: "DNS" } },
  lb: { icon: "⚖️", label: { en: "Load balancer", ja: "ロードバランサ" } },
  "web-a": { icon: "🖥️", label: { en: "Web server A", ja: "Webサーバー A" } },
  "web-b": { icon: "🖥️", label: { en: "Web server B", ja: "Webサーバー B" } },
  db: { icon: "🗄️", label: { en: "Database", ja: "データベース" } },
  power: { icon: "⚡", label: { en: "Power", ja: "電源" } },
};

/** How a caption names each part in the middle of a sentence. */
const IN_TEXT: Record<SitePart, Bi> = {
  site: { en: "your users", ja: "ユーザー" },
  dns: { en: "DNS", ja: "DNS" },
  lb: { en: "the load balancer", ja: "ロードバランサ" },
  "web-a": { en: "web server A", ja: "Webサーバー A" },
  "web-b": { en: "web server B", ja: "Webサーバー B" },
  db: { en: "the database", ja: "データベース" },
  power: { en: "the power supply", ja: "電源" },
};

const SPOFS = singlePointsOfFailure(SITE, "site");

type Layout = {
  width: number;
  height: number;
  building: { x: number; y: number; w: number; h: number };
  at: Record<SitePart, { x: number; y: number }>;
};

const WIDE: Layout = {
  width: 720,
  height: 330,
  building: { x: 170, y: 110, w: 540, h: 210 },
  at: {
    site: { x: 75, y: 160 },
    dns: { x: 265, y: 50 },
    lb: { x: 265, y: 210 },
    "web-a": { x: 435, y: 160 },
    "web-b": { x: 435, y: 265 },
    db: { x: 615, y: 160 },
    power: { x: 615, y: 265 },
  },
};

const TALL: Layout = {
  width: 360,
  height: 590,
  building: { x: 8, y: 190, w: 344, h: 392 },
  at: {
    site: { x: 180, y: 40 },
    dns: { x: 80, y: 128 },
    lb: { x: 180, y: 250 },
    "web-a": { x: 95, y: 350 },
    "web-b": { x: 265, y: 350 },
    db: { x: 180, y: 445 },
    power: { x: 180, y: 535 },
  },
};

function caption(broken: ReadonlySet<SitePart>, siteDown: boolean): Bi {
  const parts = [...broken];
  if (parts.length === 0)
    return {
      en: "Your site is up. Break one part at a time and watch whether the users can still reach it.",
      ja: "サイトは動いています。部品を1つずつ壊して、ユーザーがまだサイトを使えるか確かめてみましょう。",
    };
  const [part] = parts;
  if (parts.length === 1 && part) {
    const name = IN_TEXT[part];
    const twin = TWIN[part];
    if (siteDown || !twin)
      return {
        en: `Breaking ${name.en} alone took the whole site down, so it is a single point of failure.`,
        ja: `${name.ja}が壊れただけで、サイト全体が止まりました。${name.ja}は単一障害点です。`,
      };
    return {
      en: `The site survived without ${name.en}, because ${IN_TEXT[twin].en} does the same job.`,
      ja: `${name.ja}が壊れても、サイトは動き続けました。${IN_TEXT[twin].ja}が同じ仕事をするからです。`,
    };
  }
  if (parts.length === 2 && broken.has("web-a") && broken.has("web-b"))
    return {
      en: "Both web servers are down, so nothing is left to answer requests. A spare helps only if it does not fail at the same time.",
      ja: "Webサーバーが2台とも止まったので、リクエストに答えるサーバーが残っていません。予備が役に立つのは、同時に故障しないときだけです。",
    };
  return siteDown
    ? { en: `With ${parts.length} parts broken, the site is down.`, ja: `部品が${parts.length}個壊れて、サイトは止まっています。` }
    : { en: `With ${parts.length} parts broken, the site is still up.`, ja: `部品が${parts.length}個壊れても、サイトはまだ動いています。` };
}

export function SinglePoints() {
  const t = useT();
  const narrow = useNarrow();
  const [broken, setBroken] = useState<ReadonlySet<SitePart>>(new Set());
  const [found, setFound] = useState<ReadonlySet<SitePart>>(new Set());
  const layout = narrow ? TALL : WIDE;
  const siteDown = downAt(SITE, broken).has("site");

  const toggle = (id: SitePart) => {
    const next = new Set(broken);
    if (!next.delete(id)) next.add(id);
    setBroken(next);
    if (next.size === 1 && downAt(SITE, next).has("site")) setFound(new Set([...found, id]));
  };

  const nodes: GraphNode<SitePart>[] = (["site", ...PARTS] as const).map((id) => ({
    id,
    ...layout.at[id],
    ...NAME[id],
    w: id === "site" ? 120 : narrow ? 124 : 128,
    target: id === "site",
    silent: id === "power",
  }));
  const b = layout.building;
  const wave = downAt(SITE, broken).get("site");

  return (
    <>
      <CascadeGraph
        graph={SITE}
        nodes={nodes}
        width={layout.width}
        height={layout.height}
        broken={broken}
        onToggle={toggle}
        label={{ en: "A small website and the parts it needs", ja: "小さなウェブサイトと、それに必要な部品" }}
        backdrop={
          <g className={broken.has("power") ? "fl-building dark" : "fl-building"}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={16} />
            <text x={b.x + 14} y={b.y + 20} fontSize={12}>
              {t({ en: "One data center", ja: "1つのデータセンター" })}
            </text>
          </g>
        }
      />
      <div className="fl-status">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={siteDown ? "down" : "up"}
            className={siteDown ? "fl-badge down" : "fl-badge up"}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: siteDown ? (wave ?? 0) * WAVE_S : 0 }}
          >
            {siteDown ? <T en="✕ Site down" ja="✕ サイト停止中" /> : <T en="✓ Site up" ja="✓ サイト稼働中" />}
          </motion.span>
        </AnimatePresence>
        <span className="fl-found">
          <T
            en={`Single points of failure found: ${found.size} of ${SPOFS.length}`}
            ja={`見つけた単一障害点：${SPOFS.length}個のうち${found.size}個`}
          />
        </span>
        {SPOFS.filter((p) => found.has(p)).map((p) => (
          <motion.span key={p} className="fl-chip" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            {NAME[p].icon} {t(NAME[p].label)}
          </motion.span>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setBroken(new Set())} disabled={broken.size === 0}>
          <T en="Fix everything" ja="すべて直す" />
        </button>
      </div>
      <p className="fl-caption" aria-live="polite">
        {t(caption(broken, siteDown))}
      </p>
    </>
  );
}
