import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { MAX_COPIES, REQUIRED, START, TIERS, addSpare, health, instances, weakSpots, type Health, type Instance, type System, type TierId } from "./chaos";

const BOX = { w: 124, h: 30 };
const PITCH = 38;
const USERS = { x: 40, y: 130 };
const COLUMN: Record<TierId, { x: number; y: number }> = {
  lb: { x: 160, y: 130 },
  web: { x: 302, y: 130 },
  db: { x: 450, y: 70 },
  recs: { x: 450, y: 200 },
};
const MONKEY_HOME = { x: 30, y: 40 };

const NAME: Record<TierId, Bi> = {
  lb: { en: "Load balancer", ja: "ロードバランサ" },
  web: { en: "Web server", ja: "Webサーバー" },
  db: { en: "Database", ja: "データベース" },
  recs: { en: "Recommendations", ja: "おすすめ" },
};
const ADD: Record<TierId, Bi> = {
  lb: { en: "+ Load balancer", ja: "＋ロードバランサ" },
  web: { en: "+ Web server", ja: "＋Webサーバー" },
  db: { en: "+ Database replica", ja: "＋データベースのレプリカ" },
  recs: { en: "+ Recommendations", ja: "＋おすすめ" },
};
const COPY: Record<TierId, Bi> = {
  lb: { en: "load balancer", ja: "ロードバランサ" },
  web: { en: "web server", ja: "Webサーバー" },
  db: { en: "database server", ja: "データベースのサーバー" },
  recs: { en: "recommendations server", ja: "おすすめのサーバー" },
};
const HEALTH_TEXT: Record<Health, Bi> = {
  up: { en: "Site up", ja: "サイト稼働中" },
  degraded: { en: "Site up, no picks", ja: "サイト稼働中（おすすめなし）" },
  down: { en: "Site down", ja: "サイト停止中" },
};

const at = (s: System, i: Instance) => ({ x: COLUMN[i.tier].x, y: COLUMN[i.tier].y + (i.index - (s[i.tier] - 1) / 2) * PITCH });

type Attack = { readonly n: number; readonly victim: Instance; readonly result: Health };

function caption(a: Attack | null, s: System): Bi {
  const done: Bi =
    weakSpots(s).length === 0
      ? { en: " No single failure can take the site down now.", ja: "もう、1か所が故障しただけでサイトが止まることはありません。" }
      : { en: "", ja: "" };
  if (!a)
    return {
      en: "This small shop site has weak spots. Release the monkey to find them before a real outage does.",
      ja: "この小さなショップのサイトには弱点があります。本物の障害で弱点が見つかる前に、モンキーを放って探し出しましょう。",
    };
  const name = COPY[a.victim.tier];
  const text: Bi =
    a.result === "down"
      ? {
          en: `The monkey stopped the ${name.en}. It was the only one, so the whole site went down. That is a single point of failure. Add a spare there.`,
          ja: `モンキーが${name.ja}を止めました。1台しかなかったので、サイト全体が止まりました。これが単一障害点です。そこに予備を足しましょう。`,
        }
      : a.result === "degraded"
        ? {
            en: "The monkey stopped the recommendations service. The site stayed up and showed popular items instead, the fallback from lesson 8.",
            ja: "モンキーがおすすめサービスを止めました。サイトは動き続け、代わりに人気の商品を表示しました。レッスン8の代替処理です。",
          }
        : {
            en: `The monkey stopped one ${name.en}. Another copy took over, so users noticed nothing.`,
            ja: `モンキーが${name.ja}を1台止めました。別のコピーが引き継いだので、ユーザーは何も気づきませんでした。`,
          };
  return { en: text.en + done.en, ja: text.ja + done.ja };
}

export function ChaosGame() {
  const t = useT();
  const [system, setSystem] = useState<System>(START);
  const [attack, setAttack] = useState<Attack | null>(null);
  const [tally, setTally] = useState({ attacks: 0, outages: 0 });
  const dead = attack?.victim ?? null;
  const now = health(system, dead);

  const release = () => {
    const all = instances(system);
    const victim = all[Math.floor(Math.random() * all.length)]!;
    const result = health(system, victim);
    setAttack({ n: tally.attacks + 1, victim, result });
    setTally((c) => ({ attacks: c.attacks + 1, outages: c.outages + (result === "down" ? 1 : 0) }));
  };
  const spare = (tier: TierId) => {
    setSystem((s) => addSpare(s, tier));
    setAttack(null);
  };
  const monkey = dead ? at(system, dead) : MONKEY_HOME;

  return (
    <>
      <svg viewBox="0 0 540 270" className="pr-system" role="img" aria-label={t(caption(attack, system))}>
        <g className="pr-links">
          <line x1={USERS.x} y1={USERS.y} x2={COLUMN.lb.x} y2={COLUMN.lb.y} />
          <line x1={COLUMN.lb.x} y1={COLUMN.lb.y} x2={COLUMN.web.x} y2={COLUMN.web.y} />
          <line x1={COLUMN.web.x} y1={COLUMN.web.y} x2={COLUMN.db.x} y2={COLUMN.db.y} />
          <line x1={COLUMN.web.x} y1={COLUMN.web.y} x2={COLUMN.recs.x} y2={COLUMN.recs.y} className="optional" />
        </g>
        <text x={(COLUMN.web.x + COLUMN.recs.x) / 2 - 20} y={(COLUMN.web.y + COLUMN.recs.y) / 2 + 22} textAnchor="middle" className="pr-optional">
          {t({ en: "has a fallback", ja: "代替処理あり" })}
        </text>
        <g className={`pr-users ${now}`}>
          <circle cx={USERS.x} cy={USERS.y} r={28} />
          <text x={USERS.x} y={USERS.y + 7} textAnchor="middle" className="pr-users-icon">
            {now === "down" ? "😡" : "🙂"}
          </text>
        </g>
        {instances(system).map((i) => {
          const p = at(system, i);
          const isDead = dead?.tier === i.tier && dead.index === i.index;
          const weak = REQUIRED[i.tier] && system[i.tier] === 1;
          return (
            <g key={`${i.tier}-${i.index}`} className={isDead ? "pr-part dead" : weak && attack?.result === "down" && attack.victim.tier === i.tier ? "pr-part weak" : "pr-part"}>
              <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} style={{ originX: 0.5, originY: 0.5 }}>
                <rect x={p.x - BOX.w / 2} y={p.y - BOX.h / 2} width={BOX.w} height={BOX.h} rx={8} />
                <text x={p.x} y={p.y + 4} textAnchor="middle">
                  {t(NAME[i.tier])}
                </text>
                {isDead && <path d={`M${p.x - 12} ${p.y - 12}l24 24M${p.x + 12} ${p.y - 12}l-24 24`} className="pr-x" />}
              </motion.g>
            </g>
          );
        })}
        <motion.g
          initial={false}
          animate={{ x: monkey.x + (dead ? BOX.w / 2 - 14 : 0), y: monkey.y - (dead ? 14 : 0) }}
          transition={{ type: "spring", stiffness: 140, damping: 14 }}
        >
          <motion.text
            key={attack?.n ?? 0}
            className="pr-monkey"
            textAnchor="middle"
            initial={{ rotate: 0, scale: 1.4 }}
            animate={{ rotate: [0, -20, 20, 0], scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            🐒
          </motion.text>
        </motion.g>
      </svg>
      <div className="pr-status">
        <AnimatePresence mode="wait">
          <motion.span key={now} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className={`pr-badge ${now}`}>
            {t(HEALTH_TEXT[now])}
          </motion.span>
        </AnimatePresence>
        <span className="pr-count">
          <T en="Attacks" ja="攻撃の回数" /> <b>{tally.attacks}</b>
        </span>
        <span className="pr-count bad">
          <T en="Outages caused" ja="障害の回数" /> <b>{tally.outages}</b>
        </span>
        {weakSpots(system).length === 0 && (
          <span className="pr-badge up">
            <T en="No single point of failure left" ja="単一障害点はもうありません" />
          </span>
        )}
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={release}>
          🐒 <T en="Release the monkey" ja="モンキーを放つ" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setSystem(START);
            setAttack(null);
            setTally({ attacks: 0, outages: 0 });
          }}
        >
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <div className="pr-spares">
        <span className="pr-spares-label">
          <T en="Add a spare:" ja="予備を追加：" />
        </span>
        {TIERS.map((tier) => (
          <button key={tier} type="button" className="btn pr-spare" disabled={system[tier] >= MAX_COPIES} onClick={() => spare(tier)}>
            {t(ADD[tier])}
          </button>
        ))}
      </div>
      <p className="pr-caption" aria-live="polite">
        {t(caption(attack, system))}
      </p>
    </>
  );
}
