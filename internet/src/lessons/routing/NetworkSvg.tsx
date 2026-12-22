import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useT, type Bi } from "../../i18n";
import { linkKey, NET, type LinkKey, type NodeId } from "./network";

export const NODE_NAME: Record<NodeId, Bi> = {
  phone: { en: "Phone", ja: "スマホ" },
  home: { en: "Home router", ja: "家のルーター" },
  ispA: { en: "Provider 1", ja: "プロバイダ1" },
  ispB: { en: "Provider 2", ja: "プロバイダ2" },
  ispC: { en: "Provider 3", ja: "プロバイダ3" },
  ix: { en: "Exchange", ja: "相互接続点" },
  bbN: { en: "Backbone 1", ja: "基幹網1" },
  bbS: { en: "Backbone 2", ja: "基幹網2" },
  dc: { en: "Data center", ja: "データセンター" },
  server: { en: "Server", ja: "サーバー" },
  dns: { en: "DNS resolver", ja: "DNSリゾルバー" },
};

/** Each node's name inside a sentence. English needs "the" before the names that are not numbered. */
export const NODE_REF: Record<NodeId, Bi> = {
  phone: { en: "the phone", ja: NODE_NAME.phone.ja },
  home: { en: "the home router", ja: NODE_NAME.home.ja },
  ispA: { en: "Provider 1", ja: NODE_NAME.ispA.ja },
  ispB: { en: "Provider 2", ja: NODE_NAME.ispB.ja },
  ispC: { en: "Provider 3", ja: NODE_NAME.ispC.ja },
  ix: { en: "the exchange", ja: NODE_NAME.ix.ja },
  bbN: { en: "Backbone 1", ja: NODE_NAME.bbN.ja },
  bbS: { en: "Backbone 2", ja: NODE_NAME.bbS.ja },
  dc: { en: "the data center", ja: NODE_NAME.dc.ja },
  server: { en: "the server", ja: NODE_NAME.server.ja },
  dns: { en: "the DNS resolver", ja: NODE_NAME.dns.ja },
};

/** Links to a phone or server cannot be broken in the demo. */
export const BREAKABLE = new Set(NET.links.filter((l) => NET.nodes.find((n) => n.id === l.a)!.router && NET.nodes.find((n) => n.id === l.b)!.router).map(linkKey));

function useNarrow() {
  const query = "(max-width: 600px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return narrow;
}

export type Layout = {
  pos: (id: NodeId) => { x: number; y: number };
  /** Where a packet sits relative to its node, so it covers no label. */
  packet: (id: NodeId) => { x: number; y: number };
  width: number;
  height: number;
};

/** Wide screens draw the network left to right. Narrow screens turn it to run top to bottom. */
function layout(narrow: boolean): Layout {
  const at = new Map(NET.nodes.map((n) => [n.id, n]));
  const pos = narrow ? (id: NodeId) => ({ x: at.get(id)!.y - 20, y: at.get(id)!.x * 0.8 }) : (id: NodeId) => ({ x: at.get(id)!.x, y: at.get(id)!.y });
  const packet = (id: NodeId) => {
    const p = pos(id);
    return narrow ? { x: p.x + 46, y: p.y + 28 } : p;
  };
  return narrow ? { pos, packet, width: 320, height: 616 } : { pos, packet, width: 770, height: 332 };
}

export function NetworkSvg({
  broken,
  onToggle,
  done = [],
  planned = [],
  selected,
  onSelect,
  badges,
  children,
  label,
}: {
  broken: ReadonlySet<LinkKey>;
  onToggle?: (k: LinkKey) => void;
  /** Nodes the packet has passed, in order. */
  done?: readonly NodeId[];
  /** Nodes the packet will pass next, in order. */
  planned?: readonly NodeId[];
  selected?: NodeId | null;
  onSelect?: (id: NodeId) => void;
  badges?: ReadonlyMap<NodeId, string>;
  children?: (l: Layout) => ReactNode;
  label: string;
}) {
  const t = useT();
  const l = layout(useNarrow());
  const onPath = (path: readonly NodeId[], a: NodeId, b: NodeId) =>
    path.some((n, k) => k > 0 && ((path[k - 1] === a && n === b) || (path[k - 1] === b && n === a)));

  return (
    <svg viewBox={`0 0 ${l.width} ${l.height}`} className="rt-net" role="img" aria-label={label}>
      {NET.links.map((link) => {
        const k = linkKey(link);
        const a = l.pos(link.a);
        const b = l.pos(link.b);
        const isBroken = broken.has(k);
        const cls = isBroken ? "rt-link broken" : onPath(done, link.a, link.b) ? "rt-link done" : onPath(planned, link.a, link.b) ? "rt-link planned" : "rt-link";
        const canBreak = onToggle && BREAKABLE.has(k);
        return (
          <g key={k} className={cls}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            {isBroken && (
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 6} textAnchor="middle" className="rt-cut">
                ✕
              </text>
            )}
            {canBreak && (
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className="rt-hit"
                role="button"
                tabIndex={0}
                aria-label={t({
                  en: `${isBroken ? "Repair" : "Break"} the link from ${NODE_REF[link.a].en} to ${NODE_REF[link.b].en}`,
                  ja: `${NODE_NAME[link.a].ja}と${NODE_NAME[link.b].ja}の間の線を${isBroken ? "直す" : "切る"}`,
                })}
                onClick={() => onToggle(k)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onToggle(k)}
              />
            )}
          </g>
        );
      })}
      {NET.nodes.map((n) => {
        const p = l.pos(n.id);
        const cls = `rt-node${n.router ? " router" : " host"}${selected === n.id ? " picked" : ""}${done.includes(n.id) ? " done" : ""}`;
        return (
          <g
            key={n.id}
            className={cls}
            onClick={onSelect && n.router ? () => onSelect(n.id) : undefined}
            role={onSelect && n.router ? "button" : undefined}
            tabIndex={onSelect && n.router ? 0 : undefined}
            onKeyDown={onSelect && n.router ? (e) => (e.key === "Enter" || e.key === " ") && onSelect(n.id) : undefined}
          >
            {n.router ? <circle cx={p.x} cy={p.y} r={16} /> : <rect x={p.x - 11} y={p.y - 15} width={22} height={30} rx={5} />}
            {n.router && <path d={`M${p.x - 7},${p.y - 3}h14l-4,-4M${p.x + 7},${p.y + 3}h-14l4,4`} className="rt-arrows" />}
            <text x={p.x} y={p.y + 32} textAnchor="middle" className="rt-node-label">
              {t(NODE_NAME[n.id])}
            </text>
            {badges?.has(n.id) && (
              <g className="rt-badge">
                <circle cx={p.x + 15} cy={p.y - 15} r={10} />
                <text x={p.x + 15} y={p.y - 11} textAnchor="middle">
                  {badges.get(n.id)}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {children?.(l)}
    </svg>
  );
}

/** The packet as a small envelope with its TTL written on it. */
export function PacketMark({ x, y, text, kind = "packet" }: { x: number; y: number; text: string; kind?: "packet" | "reply" | "dead" }) {
  return (
    <motion.g initial={false} animate={{ x, y }} transition={{ type: "spring", stiffness: 120, damping: 18 }} className={`rt-packet ${kind}`}>
      <rect x={-22} y={-38} width={44} height={20} rx={5} />
      <text x={0} y={-24} textAnchor="middle">
        {text}
      </text>
    </motion.g>
  );
}
