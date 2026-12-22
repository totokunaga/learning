import { useState } from "react";
import { T, useT, type Bi } from "../../i18n";
import { useTicker } from "../../components/ui";
import { NET, NETWORKS, nextHop, route, START_TTL, hopsTo, type Hop, type LinkKey, type NodeId } from "./network";
import { NetworkSvg, NODE_NAME, NODE_REF, PacketMark } from "./NetworkSvg";
import { TRIP } from "../shared/trip";

const FIRST: readonly Hop[] = [{ at: "phone", ttl: START_TTL }];
const isRouter = (id: NodeId) => NET.nodes.find((n) => n.id === id)!.router;
/** A node's English name at the start of a sentence. */
const refAtStart = (id: NodeId) => NODE_REF[id].en.charAt(0).toUpperCase() + NODE_REF[id].en.slice(1);

export function RouterHops() {
  const t = useT();
  const [broken, setBroken] = useState<ReadonlySet<LinkKey>>(new Set());
  const [trail, setTrail] = useState<readonly Hop[]>(FIRST);
  const [picked, setPicked] = useState<NodeId | null>(null);
  const [playing, setPlaying] = useState(false);

  const here = trail.at(-1)!;
  const ahead = route(NET, here.at, "server", broken, here.ttl);
  const fate = ahead.hops.length > 1 ? "moving" : ahead.fate;
  const table = picked ?? (isRouter(here.at) ? here.at : "home");

  const step = () => {
    const next = ahead.hops[1];
    if (!next) return setPlaying(false);
    setTrail([...trail, next]);
    if (ahead.hops.length === 2) setPlaying(false);
  };
  useTicker(playing, 900, step);

  const toggle = (k: LinkKey) => {
    const next = new Set(broken);
    if (!next.delete(k)) next.add(k);
    setBroken(next);
  };
  const reset = () => {
    setTrail(FIRST);
    setPlaying(false);
  };

  const status: Bi =
    fate === "delivered"
      ? { en: `Delivered. The packet reached ${TRIP.serverIp} with TTL ${here.ttl} left.`, ja: `パケットが ${TRIP.serverIp} に届きました。残りのTTLは${here.ttl}です。` }
      : fate === "noRoute"
        ? {
            en: `${refAtStart(here.at)} has no route to ${TRIP.serverIp}. It drops the packet and sends back a "destination unreachable" message.`,
            ja: `${NODE_NAME[here.at].ja}には ${TRIP.serverIp} への経路がありません。パケットを捨てて、「宛先に届けられない」というメッセージを送り返します。`,
          }
        : fate === "expired"
          ? {
              en: `The TTL ran out at ${NODE_REF[here.at].en}. The router drops the packet and sends back a "time exceeded" message.`,
              ja: `${NODE_NAME[here.at].ja}でTTLが0になりました。パケットを捨てて、「時間切れ」というメッセージを送り返します。`,
            }
        : trail.length === 1
          ? { en: `The phone hands the packet to its home router. The TTL starts at ${START_TTL}.`, ja: `スマホは、パケットを家のルーターにわたします。TTLは${START_TTL}から始まります。` }
          : {
              en: `${refAtStart(here.at)} looks up ${TRIP.serverIp}, lowers the TTL to ${here.ttl - 1}, and sends the packet to ${NODE_REF[ahead.hops[1]!.at].en}.`,
              ja: `${NODE_NAME[here.at].ja}は ${TRIP.serverIp} を表で調べ、TTLを${here.ttl - 1}に下げて、パケットを${NODE_NAME[ahead.hops[1]!.at].ja}に送ります。`,
            };

  return (
    <div className="rt-hops">
      <NetworkSvg
        broken={broken}
        onToggle={toggle}
        done={trail.map((h) => h.at)}
        planned={ahead.hops.map((h) => h.at)}
        selected={table}
        onSelect={setPicked}
        label={t(status)}
      >
        {(l) => {
          const p = l.packet(here.at);
          return <PacketMark x={p.x} y={p.y} text={`TTL ${here.ttl}`} kind={fate === "noRoute" ? "dead" : "packet"} />;
        }}
      </NetworkSvg>

      <div className="controls rt-controls">
        <button type="button" className="btn primary" disabled={fate !== "moving"} onClick={() => setPlaying(!playing)}>
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="Play" ja="再生" />}
        </button>
        <button type="button" className="btn" disabled={fate !== "moving" || playing} onClick={step}>
          <T en="Step" ja="1ホップ進む" />
        </button>
        <button type="button" className="btn" disabled={trail.length === 1} onClick={reset}>
          <T en="Reset" ja="最初から" />
        </button>
        <button type="button" className="btn" disabled={broken.size === 0} onClick={() => setBroken(new Set())}>
          <T en="Repair all links" ja="線をすべて直す" />
        </button>
      </div>
      <p className={fate === "noRoute" ? "rt-status bad" : fate === "delivered" ? "rt-status good" : "rt-status"} aria-live="polite">
        {t(status)}
      </p>

      <div className="rt-table">
        <div className="rt-table-title">
          {t({ en: `Routing table of ${NODE_REF[table].en}`, ja: `${NODE_NAME[table].ja}の経路表` })}
        </div>
        <div className="rt-row head">
          <span>
            <T en="Destination" ja="宛先" />
          </span>
          <span>
            <T en="Next hop" ja="次の行き先" />
          </span>
          <span>
            <T en="Hops" ja="ホップ数" />
          </span>
        </div>
        {NETWORKS.map((net) => {
          const via = nextHop(NET, table, net.at, broken);
          const hops = hopsTo(NET, net.at, broken).get(table);
          return (
            <div key={net.prefix} className={via ? "rt-row" : "rt-row none"}>
              <span className="mono">{net.prefix}</span>
              <span>{via ? t(NODE_NAME[via]) : t({ en: "No route", ja: "経路なし" })}</span>
              <span className="mono">{hops ?? "-"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
