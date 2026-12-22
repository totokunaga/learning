import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { MAX_WRITES, NODES, apply, lostWrites, start, type Cluster, type Event, type Mode, type NodeId, type Op } from "./cluster";

const TICK_MS = 300;
const BOX = { w: 130, h: 84 };
const CLIENT = { w: 66, h: 52 };
const CENTER: Record<NodeId | "client", { x: number; y: number }> = {
  client: { x: 40, y: 150 },
  A: { x: 178, y: 150 },
  B: { x: 372, y: 56 },
  C: { x: 424, y: 244 },
};

/** An elbow from the client to the primary's left edge that never crosses another server. */
const clientLink = (n: NodeId) => {
  const { x, y } = CENTER[n];
  return `M${CENTER.client.x + CLIENT.w / 2} ${CENTER.client.y} H${CENTER.client.x + 52} V${y} H${x - BOX.w / 2}`;
};

const list = (ids: readonly number[]): Bi => ({ en: ids.map((i) => `#${i}`).join(", "), ja: ids.map((i) => `#${i}`).join("、") });

function caption(e: Event | null, primary: NodeId): Bi {
  switch (e?.kind) {
    case undefined:
      return {
        en: `Server ${primary} is the primary. It takes every write. Press Write data to save an order.`,
        ja: `サーバー${primary}がプライマリで、書き込みをすべて受けつけます。「書き込む」を押して、注文を1件保存してみましょう。`,
      };
    case "wrote":
      return e.mode === "async"
        ? {
            en: `Server ${primary} stored write #${e.write} and told the client "saved" right away. The copies are still on their way to the replicas.`,
            ja: `サーバー${primary}は書き込み #${e.write} を保存すると、すぐにクライアントへ「保存しました」と返しました。コピーはまだレプリカへ向かっている途中です。`,
          }
        : {
            en: `Server ${primary} stored write #${e.write} and sent the copies. The client waits until every replica confirms it has a copy.`,
            ja: `サーバー${primary}は書き込み #${e.write} を保存し、コピーを送りました。クライアントは、すべてのレプリカから「受け取った」という確認が届くまで待たされます。`,
          };
    case "saved":
      return {
        en: `Every running replica has write #${e.write}, so the client was told "saved". The far replica took the longest to confirm.`,
        ja: `動いているレプリカすべてに書き込み #${e.write} が届いたので、クライアントに「保存しました」と返しました。確認にいちばん時間がかかったのは、遠いレプリカです。`,
      };
    case "failover": {
      const head: Bi = {
        en: `Server ${e.crashed} crashed. No running replica had more writes than server ${e.promoted}, so it was promoted to primary.`,
        ja: `サーバー${e.crashed}が故障しました。動いているレプリカの中に、サーバー${e.promoted}より多くの書き込みを持つものはなかったので、サーバー${e.promoted}が新しいプライマリに昇格しました。`,
      };
      const lost: Bi =
        e.lost.length > 0
          ? {
              en:
                e.lost.length === 1
                  ? ` Lost: ${list(e.lost).en}. The client was told it was saved, but its copy never reached server ${e.promoted}.`
                  : ` Lost: ${list(e.lost).en}. The client was told these were saved, but their copies never reached server ${e.promoted}.`,
              ja: `失われた書き込み：${list(e.lost).ja}。クライアントには「保存しました」と返していたのに、コピーがサーバー${e.promoted}に届いていませんでした。`,
            }
          : { en: ' No write marked "saved" was lost.', ja: "「保存しました」と返した書き込みは、1つも失われていません。" };
      const failed: Bi =
        e.failed.length > 0
          ? {
              en: ` ${list(e.failed).en} had not been confirmed yet, so the client got an error and can try again.`,
              ja: `${list(e.failed).ja} はまだレプリカの確認がそろっていなかったので、クライアントにはエラーが返りました。クライアントは送り直せます。`,
            }
          : { en: "", ja: "" };
      return { en: head.en + lost.en + failed.en, ja: head.ja + lost.ja + failed.ja };
    }
    case "rejoined":
      return e.discarded.length > 0
        ? {
            en: `Server ${e.node} came back as a replica. It threw away ${list(e.discarded).en}, which the primary never got, and is copying the writes it missed.`,
            ja: `サーバー${e.node}がレプリカとして復帰しました。いまのプライマリが持っていない ${list(e.discarded).ja} を捨て、止まっていたあいだの書き込みをコピーしています。`,
          }
        : {
            en: `Server ${e.node} came back as a replica and is copying the writes it missed.`,
            ja: `サーバー${e.node}がレプリカとして復帰し、止まっていたあいだの書き込みをコピーしています。`,
          };
  }
}

const ROLE = {
  primary: { en: "Primary", ja: "プライマリ" },
  replica: { en: "Replica", ja: "レプリカ" },
  down: { en: "Down", ja: "停止中" },
} satisfies Record<string, Bi>;

const MODE_TEXT: Record<Mode, Bi> = {
  async: { en: "Async: reply right away", ja: "非同期：すぐに返事" },
  sync: { en: "Sync: wait for every copy", ja: "同期：全コピーを待つ" },
};

type Status = "saved" | "waiting" | "failed" | "lost";
const STATUS_TEXT: Record<Status, Bi> = {
  saved: { en: "saved", ja: "保存済み" },
  waiting: { en: "waiting", ja: "返事待ち" },
  failed: { en: "error, retry", ja: "エラー・再試行可" },
  lost: { en: "lost", ja: "消失" },
};

function ServerBox({ id, c }: { id: NodeId; c: Cluster }) {
  const t = useT();
  const s = c.servers[id];
  const role = !s.up ? "down" : c.primary === id ? "primary" : "replica";
  const { x, y } = CENTER[id];
  const left = x - BOX.w / 2;
  const top = y - BOX.h / 2;
  return (
    <motion.g
      animate={s.up ? { x: 0, opacity: 1 } : { x: [0, -6, 6, -4, 4, 0], opacity: 0.55 }}
      transition={{ duration: 0.45 }}
      className={`rp-server ${role}`}
    >
      <rect x={left} y={top} width={BOX.w} height={BOX.h} rx={12} className="rp-server-box" />
      <text x={left + 10} y={top + 20} className="rp-server-name">
        {t({ en: `Server ${id}`, ja: `サーバー${id}` })}
      </text>
      <motion.g key={role} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ originX: 0, originY: 0.5 }}>
        <text x={left + 10} y={top + 36} className={`rp-role ${role}`}>
          {t(ROLE[role])}
        </text>
      </motion.g>
      {Array.from({ length: MAX_WRITES }, (_, i) => {
        const w = s.log[i];
        const sx = left + 7 + i * 15;
        return (
          <g key={i}>
            <rect x={sx} y={top + 46} width={12} height={28} rx={3} className={w === undefined ? "rp-slot" : "rp-slot full"} />
            {w !== undefined && (
              <text x={sx + 6} y={top + 64} textAnchor="middle" className="rp-slot-num">
                {w}
              </text>
            )}
          </g>
        );
      })}
      {!s.up && (
        <path d={`M${x - 22} ${y - 22}l44 44M${x + 22} ${y - 22}l-44 44`} className="rp-cross" />
      )}
    </motion.g>
  );
}

export function ReplicaSet() {
  const t = useT();
  const [c, setC] = useState(() => start("async"));
  const act = (op: Op) => setC((s) => apply(s, op));
  useTicker(c.packets.length > 0, TICK_MS, () => act({ kind: "tick" }));

  const lost = new Set(lostWrites(c));
  const down = NODES.find((n) => !c.servers[n].up);
  const upCount = NODES.filter((n) => c.servers[n].up).length;
  const status = (w: Cluster["writes"][number]): Status => (lost.has(w.id) ? "lost" : w.status);

  return (
    <>
      <div className="rp-pills" role="radiogroup" aria-label={t({ en: "How the primary copies", ja: "プライマリのコピー方式" })}>
        {(["async", "sync"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={m === c.mode}
            className={m === c.mode ? "rp-pill on" : "rp-pill"}
            onClick={() => setC(start(m))}
          >
            {t(MODE_TEXT[m])}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 500 300" className="rp-svg" role="img" aria-label={t(caption(c.last, c.primary))}>
        <g className="rp-links">
          <line x1={CENTER.A.x} y1={CENTER.A.y} x2={CENTER.B.x} y2={CENTER.B.y} />
          <line x1={CENTER.A.x} y1={CENTER.A.y} x2={CENTER.C.x} y2={CENTER.C.y} />
          <line x1={CENTER.B.x} y1={CENTER.B.y} x2={CENTER.C.x} y2={CENTER.C.y} />
        </g>
        <text x={(CENTER.A.x + CENTER.B.x) / 2 - 14} y={(CENTER.A.y + CENTER.B.y) / 2 - 6} textAnchor="middle" className="rp-link-label">
          {t({ en: "near", ja: "近い" })}
        </text>
        <text x={(CENTER.A.x + CENTER.C.x) / 2 - 4} y={(CENTER.A.y + CENTER.C.y) / 2 + 22} textAnchor="middle" className="rp-link-label">
          {t({ en: "far", ja: "遠い" })}
        </text>
        <motion.path
          initial={false}
          animate={{ d: clientLink(c.primary) }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
          className="rp-client-link"
        />
        <rect x={CENTER.client.x - CLIENT.w / 2} y={CENTER.client.y - CLIENT.h / 2} width={CLIENT.w} height={CLIENT.h} rx={10} className="rp-client" />
        <text x={CENTER.client.x} y={CENTER.client.y + 5} textAnchor="middle" className="rp-client-label">
          {t({ en: "Client", ja: "クライアント" })}
        </text>
        {NODES.map((n) => (
          <ServerBox key={n} id={n} c={c} />
        ))}
        <AnimatePresence custom={c.now}>
          {c.packets.map((p) => {
            const from = CENTER[p.from];
            const to = CENTER[p.to];
            const f = (c.now - p.sentAt) / (p.arrivesAt - p.sentAt);
            const at = { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f };
            const gone = (now: number) => (now >= p.arrivesAt ? { x: to.x, y: to.y, opacity: 0 } : { scale: 1.8, opacity: 0 });
            return (
              <g key={p.id} className={`rp-packet ${p.kind}`}>
                <motion.g
                  custom={c.now}
                  variants={{ gone }}
                  initial={{ x: from.x, y: from.y, opacity: 0 }}
                  animate={{ ...at, opacity: 1 }}
                  exit="gone"
                  transition={{ duration: TICK_MS / 1000, ease: "linear" }}
                >
                  <circle r={p.kind === "copy" ? 10 : 7} />
                  <text y={4} textAnchor="middle">
                    {p.kind === "copy" ? p.write : "✓"}
                  </text>
                </motion.g>
              </g>
            );
          })}
        </AnimatePresence>
      </svg>

      <div className="rp-writes" aria-label={t({ en: "What the client was told", ja: "クライアントが受け取った返事" })}>
        <span className="rp-writes-label">
          <T en="What the client was told:" ja="クライアントへの返事：" />
        </span>
        {c.writes.length === 0 && (
          <span className="rp-writes-empty">
            <T en="nothing yet" ja="まだありません" />
          </span>
        )}
        <AnimatePresence initial={false}>
          {c.writes.map((w) => (
            <motion.span key={w.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`rp-write ${status(w)}`}>
              #{w.id} {t(STATUS_TEXT[status(w)])}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <div className="controls">
        <button type="button" className="btn primary" disabled={c.writes.length >= MAX_WRITES} onClick={() => act({ kind: "write" })}>
          <T en="Write data" ja="書き込む" />
        </button>
        <button type="button" className="btn rp-danger" disabled={upCount < 2} onClick={() => act({ kind: "crash" })}>
          <T en={`Crash the primary (${c.primary})`} ja={`プライマリ（${c.primary}）を故障させる`} />
        </button>
        <button type="button" className="btn" disabled={!down} onClick={() => act({ kind: "restart" })}>
          {down ? <T en={`Restart server ${down}`} ja={`サーバー${down}を再起動`} /> : <T en="Restart" ja="再起動" />}
        </button>
        <button type="button" className="btn" onClick={() => setC(start(c.mode))}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <p className="rp-caption" aria-live="polite">
        {t(caption(c.last, c.primary))}
      </p>
    </>
  );
}
