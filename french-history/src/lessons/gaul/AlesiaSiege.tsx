import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { SIEGE, lineKm, type Layer, type SiegeStepId } from "./alesia";

const W = 660;
const H = 420;
const C = { x: 370, y: 215 } as const;
const ring = (rx: number, ry: number) =>
  `M ${C.x - rx} ${C.y} A ${rx} ${ry} 0 1 1 ${C.x + rx} ${C.y} A ${rx} ${ry} 0 1 1 ${C.x - rx} ${C.y}`;
const INNER = { rx: 190, ry: 120 } as const;
const OUTER = { rx: 245, ry: 165 } as const;
const CAMPS = [[214, 112], [370, 72], [588, 215], [370, 358], [152, 215]] as const;
const WEAK_CAMP = CAMPS[0];
const CAESAR_POST = CAMPS[4];

const STEP_TEXT: Record<SiegeStepId, { title: Bi; body: Bi }> = {
  arrive: {
    title: { en: "Vercingetorix retreats to Alesia", ja: "ウェルキンゲトリクス、アレシアへ退く" },
    body: {
      en: "After losing a cavalry battle, Vercingetorix leads his army to Alesia, a hill town with a river on each side. Caesar says 80,000 men camped on the hill. Caesar decides not to storm it. He will starve it instead.",
      ja: "騎兵の戦いに負けたウェルキンゲトリクスは、軍をアレシアへ連れていきます。両側を川に守られた丘の上の町です。カエサルによると、8万人が丘の上に陣を張りました。カエサルは攻めこまず、食料がつきるのを待つことにします。",
    },
  },
  cavalry: {
    title: { en: "The cavalry rides for help", ja: "騎兵が助けを呼びに行く" },
    body: {
      en: "Before the Romans can close the ring, Vercingetorix sends his horsemen out at night. Their orders are to ride home and bring back every man who can fight. He has food for about 30 days.",
      ja: "ローマ軍が囲みを閉じる前に、ウェルキンゲトリクスは夜のうちに騎兵を外へ出します。故郷へ戻り、戦える者を全員連れてこいという命令です。食料は30日分ほどしかありません。",
    },
  },
  inner: {
    title: { en: "The inner line", ja: "内側の包囲線" },
    body: {
      en: `Caesar's soldiers dig ditches and build a wall with towers all the way around the hill, 11 Roman miles, about ${lineKm("inner")} km. In front of it they hide sharpened stakes in pits. The soldiers nicknamed these pits "lilies".`,
      ja: `カエサルの兵士は丘をぐるりと囲んで堀を掘り、塔のある壁を築きます。長さは11ローマ・マイル、約${lineKm("inner")} kmです。壁の前には、とがった杭を立てた落とし穴をかくしました。兵士たちはこの穴を「ユリの花」と呼びました。`,
    },
  },
  outer: {
    title: { en: "The outer line", ja: "外側の包囲線" },
    body: {
      en: `Caesar knows an army is coming to help. He builds a second ring facing outward, 14 Roman miles, about ${lineKm("outer")} km long. His legions now sit between two walls.`,
      ja: `カエサルは、救援の軍が来ることを知っています。そこで外向きの2つ目の囲みを築きます。長さは14ローマ・マイル、約${lineKm("outer")} kmです。こうして軍団は2つの壁の間に入りました。`,
    },
  },
  relief: {
    title: { en: "The relief army arrives", ja: "救援軍の到着" },
    body: {
      en: "Caesar counts the relief army at 250,000 foot soldiers and 8,000 horsemen. Most historians think the real army was much smaller, and that Caesar raised the number to make his win look greater. Inside Alesia, the food has run out.",
      ja: "カエサルは救援軍を歩兵25万人、騎兵8000人と数えています。多くの歴史家は、実際の軍はずっと少なく、カエサルが勝利を大きく見せるために数を増やしたと考えています。アレシアの中では、食料がつきていました。",
    },
  },
  attack: {
    title: { en: "The last battle", ja: "最後の戦い" },
    body: {
      en: "After two failed attacks, 60,000 picked men under Vercassivellaunus march around in the night. They attack the camp on the north-west hill, which the Roman lines could not fully take in. Vercingetorix attacks from inside at the same time. Caesar's cavalry rides out and strikes the attackers from behind.",
      ja: "2回の攻撃が失敗したあと、ウェルカッシウェラウヌスが率いる選び抜かれた6万人が夜のうちに回りこみます。彼らは北西の丘にある陣地を攻めました。この丘は大きすぎて、ローマの包囲線の中に入れきれていませんでした。同時にウェルキンゲトリクスも内側から攻めます。カエサルの騎兵は壁の外へ出て、攻めてきた軍を背後から襲いました。",
    },
  },
  surrender: {
    title: { en: "Surrender", ja: "降伏" },
    body: {
      en: "The relief army breaks up and goes home. The next day Vercingetorix surrenders, and the Gauls hand over their weapons. Caesar tells it in one short sentence. Plutarch, writing more than 150 years later, has Vercingetorix ride out in his finest armor. He was taken to Rome, shown in Caesar's triumph in 46 BC, and then put to death.",
      ja: "救援軍はばらばらになって引き上げます。次の日、ウェルキンゲトリクスは降伏し、ガリア人は武器を差し出しました。カエサルはこれを短い1文で書いているだけです。150年以上あとに書いたプルタルコスは、ウェルキンゲトリクスが最高のよろいを着て馬で出てきたと描いています。彼はローマへ連れていかれ、紀元前46年のカエサルの凱旋式で見せものにされたあと、処刑されました。",
    },
  },
};

const draw = { initial: { pathLength: 0 }, animate: { pathLength: 1 }, exit: { opacity: 0 } } as const;
const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } as const;

function Arrow({ d, tone, delay = 0 }: { d: string; tone: "gaul" | "rome"; delay?: number }) {
  return (
    <motion.path
      d={d}
      markerEnd={`url(#ga-head-${tone})`}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
      transition={{ duration: 2.4, delay, repeat: Infinity, times: [0, 0.7, 1] }}
    />
  );
}

function Troops({ x, y, n, spread }: { x: number; y: number; n: number; spread: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const a = k * 2.4;
        const r = spread * Math.sqrt((k + 0.5) / n);
        return <circle key={k} cx={x + r * Math.cos(a)} cy={y + r * Math.sin(a) * 0.6} r={3.2} />;
      })}
    </>
  );
}

export function AlesiaSiege() {
  const t = useT();
  const [i, setI] = useState(0);
  const step = SIEGE[i]!;
  const has = (l: Layer) => step.shows.includes(l);
  const text = STEP_TEXT[step.id];

  return (
    <div>
      <div className="ga-pills ga-steps" role="tablist">
        {SIEGE.map((s, k) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={k === i ? "ga-pill active" : "ga-pill"}
            onClick={() => setI(k)}
            aria-label={t(STEP_TEXT[s.id].title)}
          >
            {k + 1}
          </button>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="ga-siege"
        role="img"
        aria-label={t({ en: "Plan of the siege of Alesia", ja: "アレシア包囲戦の見取り図" })}
      >
        <defs>
          {(["gaul", "rome"] as const).map((tone) => (
            <marker key={tone} id={`ga-head-${tone}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" className={`ga-head ${tone}`} />
            </marker>
          ))}
        </defs>
        <rect width={W} height={H} className="ga-ground" />
        <g className="ga-hill">
          <ellipse cx={150} cy={70} rx={85} ry={38} />
          <ellipse cx={370} cy={40} rx={120} ry={30} />
          <ellipse cx={625} cy={215} rx={40} ry={90} />
          <ellipse cx={370} cy={398} rx={130} ry={30} />
          <ellipse cx={60} cy={370} rx={70} ry={40} />
        </g>
        <g className="ga-water">
          <path d="M 660 150 C 560 140, 470 168, 370 158 S 170 150, 110 170" />
          <path d="M 660 285 C 560 292, 470 262, 370 272 S 170 280, 110 262" />
          <path d="M 105 0 C 115 120, 100 300, 115 420" />
        </g>
        <text x={150} y={26} textAnchor="middle" className="ga-siege-label">
          {t({ en: "Mont Réa", ja: "レア山" })}
        </text>
        <text x={138} y={330} textAnchor="middle" className="ga-siege-label dim">
          {t({ en: "plain", ja: "平地" })}
        </text>
        <ellipse cx={C.x} cy={C.y} rx={92} ry={40} className="ga-plateau" />
        <text x={C.x} y={C.y + 5} textAnchor="middle" className="ga-siege-label strong">
          {t({ en: "Alesia", ja: "アレシア" })}
        </text>

        <AnimatePresence>
          {has("town") && !has("surrender") && (
            <motion.g key="gauls" className="ga-gauls" {...fade}>
              <Troops x={490} y={218} n={26} spread={26} />
            </motion.g>
          )}
          {has("surrender") && (
            <motion.g key="gauls-few" className="ga-gauls" {...fade} transition={{ duration: 1.2 }}>
              <Troops x={490} y={218} n={8} spread={16} />
            </motion.g>
          )}
          {has("cavalry") && (
            <motion.g key="cavalry" className="ga-arrows gaul" {...fade}>
              <Arrow tone="gaul" d={`M ${C.x - 60} ${C.y - 20} Q 220 120, 30 120`} />
              <Arrow tone="gaul" d={`M ${C.x + 60} ${C.y - 25} Q 520 90, 640 60`} delay={0.4} />
              <Arrow tone="gaul" d={`M ${C.x + 40} ${C.y + 30} Q 520 330, 640 360`} delay={0.8} />
              <Arrow tone="gaul" d={`M ${C.x - 40} ${C.y + 30} Q 240 330, 120 410`} delay={1.2} />
            </motion.g>
          )}
          {has("inner") && (
            <g key="inner" className="ga-wall inner">
              <motion.path d={ring(INNER.rx, INNER.ry)} {...draw} transition={{ duration: 2 }} />
            </g>
          )}
          {has("outer") && (
            <g key="outer" className="ga-wall outer">
              <motion.path d={ring(OUTER.rx, OUTER.ry)} {...draw} transition={{ duration: 2.4 }} />
            </g>
          )}
          {has("inner") && (
            <motion.g key="camps" className="ga-camps" {...fade} transition={{ delay: 0.8 }}>
              {CAMPS.map(([x, y]) => (
                <rect key={`${x}-${y}`} x={x - 9} y={y - 7} width={18} height={14} rx={2} />
              ))}
            </motion.g>
          )}
          {has("relief") && (
            <motion.g
              key="relief"
              className="ga-gauls relief"
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ duration: 1.4 }}
            >
              <Troops x={62} y={368} n={34} spread={44} />
              <text x={62} y={322} textAnchor="middle" className="ga-siege-label">
                {t({ en: "relief army", ja: "救援軍" })}
              </text>
            </motion.g>
          )}
          {has("attack") && (
            <motion.g key="attack" {...fade}>
              <g className="ga-arrows gaul">
                <Arrow tone="gaul" d="M 40 330 Q 0 190, 120 92 L 196 108" />
                <Arrow tone="gaul" d="M 100 345 L 168 300" delay={0.6} />
                <Arrow tone="gaul" d={`M ${C.x - 70} ${C.y - 18} L ${WEAK_CAMP[0] + 30} ${WEAK_CAMP[1] + 22}`} delay={0.3} />
              </g>
              <g className="ga-arrows rome">
                <Arrow tone="rome" d="M 330 400 Q 20 420, 40 210 Q 50 120, 90 70" delay={1} />
              </g>
              <g className="ga-weak">
                <motion.circle
                  cx={WEAK_CAMP[0]}
                  cy={WEAK_CAMP[1]}
                  r={16}
                  animate={{ scale: [1, 1.6, 1], opacity: [0.9, 0.2, 0.9] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  style={{ transformOrigin: `${WEAK_CAMP[0]}px ${WEAK_CAMP[1]}px` }}
                />
              </g>
            </motion.g>
          )}
          {has("surrender") && (
            <motion.g key="surrender" className="ga-weak gold" {...fade} transition={{ delay: 0.6 }}>
              <text x={CAESAR_POST[0]} y={CAESAR_POST[1] - 26} textAnchor="middle" className="ga-siege-label">
                {t({ en: "Caesar", ja: "カエサル" })}
              </text>
              <motion.circle
                cx={CAESAR_POST[0]}
                cy={CAESAR_POST[1]}
                r={18}
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                style={{ transformOrigin: `${CAESAR_POST[0]}px ${CAESAR_POST[1]}px` }}
              />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
      <div className="ga-siege-legend">
        <span>
          <i className="ga-swatch inner" /> <T en={`Inner line, ${lineKm("inner")} km`} ja={`内側の線（約${lineKm("inner")} km）`} />
        </span>
        <span>
          <i className="ga-swatch outer" /> <T en={`Outer line, ${lineKm("outer")} km`} ja={`外側の線（約${lineKm("outer")} km）`} />
        </span>
        <span>
          <i className="ga-swatch camp" /> <T en="Roman camp" ja="ローマ軍の陣地" />
        </span>
        <span>
          <i className="ga-swatch gaul" /> <T en="Gauls" ja="ガリア軍" />
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          className="ga-step-text"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
        >
          <div className="ga-card-title">
            {i + 1}. {t(text.title)}
          </div>
          <p>{t(text.body)}</p>
        </motion.div>
      </AnimatePresence>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setI(i - 1)} disabled={i === 0}>
          <T en="← Back" ja="← 戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setI(i + 1)} disabled={i === SIEGE.length - 1}>
          <T en="Next step →" ja="次のステップ →" />
        </button>
      </div>
    </div>
  );
}
