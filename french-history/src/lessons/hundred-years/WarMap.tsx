import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { project } from "../../components/geo";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { svgPath } from "../medieval-map/geometry";
import { KingdomMap } from "../medieval-map/KingdomMap";
import { REGIONS, type RegionId } from "../medieval-map/regions";
import { BRITAIN, HOLDER } from "./holders";
import { BATTLES, battlesBy, holderAt, SNAPSHOTS, tally, type Battle, type Holder } from "./war";

const BRITAIN_PATH = svgPath([BRITAIN.map(project)]);
const ENGLAND_LABEL = project([-1.6, 51.25]);

const WEAPON: Record<Battle["weapon"], Bi> = {
  longbow: { en: "Longbows", ja: "長弓" },
  cannon: { en: "Cannon", ja: "大砲" },
  leader: { en: "Leadership and surprise", ja: "指揮と奇襲" },
};

const WINNER: Record<Battle["winner"], Bi> = {
  england: { en: "English victory", ja: "イングランドの勝利" },
  france: { en: "French victory", ja: "フランスの勝利" },
};

function Swords() {
  return (
    <g className="hy-swords">
      <circle r={7} />
      <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" />
    </g>
  );
}

export function WarMap() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<Battle["id"] | null>(null);
  const [region, setRegion] = useState<RegionId | null>(null);
  const snapshot = SNAPSHOTS[index]!;
  const battles = battlesBy(snapshot);
  const battle = BATTLES.find((b) => b.id === picked && battles.includes(b)) ?? battles.at(-1);
  const counts = tally(snapshot);
  const holders = (Object.keys(HOLDER) as Holder[]).filter((h) => counts[h] > 0);

  const go = (i: number) => {
    setIndex(i);
    setPicked(null);
  };
  useTicker(playing, 2600, () => {
    if (index === SNAPSHOTS.length - 1) setPlaying(false);
    else go(index + 1);
  });

  return (
    <div className="hy-war">
      <div className="hy-war-map">
        <KingdomMap
          label={{ en: "Map of who held France", ja: "フランスを支配していた勢力の地図" }}
          fill={(id) => HOLDER[holderAt(snapshot, id)].color}
          selected={region}
          onPick={(id) => setRegion(id === region ? null : id)}
        >
          <path className="hy-england" d={BRITAIN_PATH} />
          <text className="hy-england-label" x={ENGLAND_LABEL[0]} y={ENGLAND_LABEL[1]} textAnchor="middle">
            {t({ en: "England", ja: "イングランド" })}
          </text>
          <AnimatePresence>
            {/* The picked marker draws last, so it sits on top where Crécy and Agincourt overlap. */}
            {[...battles].sort((a, b) => Number(a.id === battle?.id) - Number(b.id === battle?.id)).map((b) => {
              const [x, y] = project(b.at);
              return (
                <g
                  key={b.id}
                  transform={`translate(${x} ${y})`}
                  className={b.id === battle?.id ? "hy-battle active" : "hy-battle"}
                  style={{ color: HOLDER[b.winner].color }}
                  onClick={() => setPicked(b.id)}
                >
                  <title>{t(b.name)}</title>
                  <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", bounce: 0.5 }}>
                    <Swords />
                  </motion.g>
                </g>
              );
            })}
          </AnimatePresence>
        </KingdomMap>
        <ul className="hy-legend">
          {holders.map((h) => (
            <li key={h}>
              <span className="hy-swatch" style={{ background: HOLDER[h].color }} />
              {t(HOLDER[h].name)}
            </li>
          ))}
        </ul>
        {region && (
          <p className="hy-region-note">
            <T
              en={<><strong>{t(REGIONS[region].name)}</strong>: held by the {t(HOLDER[holderAt(snapshot, region)].name)}</>}
              ja={<><strong>{t(REGIONS[region].name)}</strong>：{t(HOLDER[holderAt(snapshot, region)].name)}の支配地</>}
            />
          </p>
        )}
      </div>

      <div className="hy-war-side">
        <div className="hy-steps">
          <input
            type="range"
            min={0}
            max={SNAPSHOTS.length - 1}
            value={index}
            onChange={(e) => go(Number(e.target.value))}
            aria-label={t({ en: "Year", ja: "年" })}
            aria-valuetext={String(snapshot.when[0])}
          />
          <div className="hy-step-years" aria-hidden>
            {SNAPSHOTS.map((s, i) => (
              <button key={s.when[0]} type="button" className={i === index ? "active" : ""} onClick={() => go(i)}>
                {s.when[0]}
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            className="hy-snapshot"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <h3>{t(snapshot.title)}</h3>
            <p>{t(snapshot.text)}</p>
          </motion.div>
        </AnimatePresence>
        {battle ? (
          <div className="hy-battle-card" style={{ borderColor: HOLDER[battle.winner].color }}>
            <div className="hy-battle-head">
              <strong>{t(battle.name)}</strong>
              <span>{t(battle.date)}</span>
            </div>
            <div className="hy-chips">
              <span className="hy-chip" style={{ color: HOLDER[battle.winner].color }}>
                {t(WINNER[battle.winner])}
              </span>
              <span className="hy-chip">{t(WEAPON[battle.weapon])}</span>
            </div>
            <p className="hy-leaders">{t(battle.leaders)}</p>
            <p>{t(battle.why)}</p>
          </div>
        ) : (
          <p className="hy-muted">
            <T en="No battles yet. Move to a later year." ja="まだ戦いはありません。先の年へ進んでみましょう。" />
          </p>
        )}
        {battles.length > 1 && (
          <div className="hy-battle-list">
            {battles.map((b) => (
              <button
                key={b.id}
                type="button"
                className={b.id === battle?.id ? "hy-pill active" : "hy-pill"}
                onClick={() => setPicked(b.id)}
              >
                {t(b.name)}
              </button>
            ))}
          </div>
        )}
        <div className="controls">
          <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}>
            <T en="Earlier" ja="前へ" />
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (index === SNAPSHOTS.length - 1) go(0);
              setPlaying(!playing);
            }}
          >
            {playing ? <T en="Pause" ja="一時停止" /> : <T en="Play the war" ja="戦争を再生" />}
          </button>
          <button type="button" className="btn" disabled={index === SNAPSHOTS.length - 1} onClick={() => go(index + 1)}>
            <T en="Later" ja="次へ" />
          </button>
        </div>
      </div>
    </div>
  );
}
