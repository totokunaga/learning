import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { GeoMap, Label, Tinted, useGeo } from "../../../components/GeoMap";
import { Stage } from "../../../components/ui";
import { FRANCE } from "../../../geo/views";
import { FRONT_TONE } from "./Besieged";
import { GREER_GROUPS, GREER_REGIONS, GREER_TOTAL, PARIS_TRIBUNAL, daysIn, perWeek, percentOf, radiusFor, squares, type Group } from "./greer";
import { REVOLTS } from "./revolts";

type View = "where" | "when" | "who";

const VIEWS: readonly { id: View; name: Bi }[] = [
  { id: "where", name: { en: "Where", ja: "どこで" } },
  { id: "when", name: { en: "When, in Paris", ja: "いつ（パリ）" } },
  { id: "who", name: { en: "Who", ja: "だれが" } },
];

const LARGEST = Math.max(...GREER_REGIONS.map((r) => r.deaths));
const n = (v: number) => v.toLocaleString("en-US");

function Bubbles({ picked, fronts }: { picked: string | null; fronts: boolean }) {
  const { data, project, px } = useGeo();
  return (
    <g>
      {fronts &&
        REVOLTS.map((r) => (
          <Tinted key={r.id} tone={FRONT_TONE[r.front]}>
            {r.depts.map((code) => {
              const dept = data.departments.find((d) => d.code === code);
              return dept ? <motion.path key={code} className="ter-sent-front" d={dept.d} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} /> : null;
            })}
          </Tinted>
        ))}
      <Tinted tone="bad">
        {GREER_REGIONS.map((r, i) => {
          const [x, y] = project(r.at);
          const radius = Math.max(2.5 * px, radiusFor(r.deaths, LARGEST, 92));
          return (
            <motion.circle
              key={r.id}
              className={picked === r.id ? "ter-bubble on" : picked ? "ter-bubble dim" : "ter-bubble"}
              cx={x}
              cy={y}
              initial={{ r: 0 }}
              animate={{ r: radius }}
              transition={{ type: "spring", stiffness: 90, damping: 16, delay: i * 0.06 }}
              strokeWidth={1.5 * px}
            />
          );
        })}
      </Tinted>
      {GREER_REGIONS.map((r) => {
        const radius = radiusFor(r.deaths, LARGEST, 92);
        const inside = radius > 26 * px;
        return <Label key={r.id} at={r.at} text={{ en: n(r.deaths), ja: n(r.deaths) }} size={inside ? 13 : 11} weight={700} anchor={inside ? "middle" : "start"} dx={inside ? 0 : radius / px + 4} />;
      })}
    </g>
  );
}

function Where() {
  const t = useT();
  const [picked, setPicked] = useState<string | null>(null);
  const [fronts, setFronts] = useState(false);
  return (
    <div className="ter-where">
      <div className="ter-map">
        <GeoMap
          view={FRANCE}
          label={{ en: "Map of France with a circle for each of Greer's regions", ja: "グリアの地域ごとに円を置いたフランスの地図" }}
          layers={["borders"]}
          credit={{
            en: "Each circle sits at the rough middle of a region, and its area shows the death sentences there",
            ja: "円は地域のおおよその中心に置き、その面積で死刑判決の数を示しています",
          }}
        >
          <Bubbles picked={picked} fronts={fronts} />
        </GeoMap>
        <label className="ter-check">
          <input type="checkbox" checked={fronts} onChange={(e) => setFronts(e.target.checked)} />
          <T en="Show the revolts and invasions of 1793 and 1794" ja="1793〜1794年の反乱と侵攻を重ねる" />
        </label>
      </div>
      <ul className="ter-regions">
        {GREER_REGIONS.map((r) => (
          <li key={r.id}>
            <button type="button" className={picked === r.id ? "ter-region on" : "ter-region"} onClick={() => setPicked(picked === r.id ? null : r.id)} aria-pressed={picked === r.id}>
              <span className="ter-region-name">
                {t(r.name)}
                <small>{t({ en: `${r.departments} dept${r.departments > 1 ? "s" : ""}.`, ja: `${r.departments}県` })}</small>
              </span>
              <span className="ter-region-bar" aria-hidden>
                <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: r.deaths / LARGEST }} transition={{ duration: 0.6 }} />
              </span>
              <span className="ter-region-n">
                {n(r.deaths)} <small>{percentOf(r.deaths) < 1 ? "<1" : percentOf(r.deaths)}%</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const W = 600;
const H = 210;
const BASE = H - 34;
const TOP = 30;

function When() {
  const t = useT();
  const total = PARIS_TRIBUNAL.reduce((s, p) => s + daysIn(p), 0);
  const peak = Math.max(...PARIS_TRIBUNAL.map(perWeek));
  let x = 0;
  const bars = PARIS_TRIBUNAL.map((p) => {
    const w = (daysIn(p) / total) * W;
    const h = (perWeek(p) / peak) * (BASE - TOP);
    const bar = { p, x, w, h };
    x += w;
    return bar;
  });
  const after = bars[1]!;
  return (
    <div className="ter-when">
      <svg viewBox={`-4 0 ${W + 8} ${H}`} role="img" aria-label={t({ en: "Chart of death sentences per week in Paris", ja: "パリでの1週間あたりの死刑判決の図" })}>
        <line className="ter-axis" x1={0} x2={W} y1={BASE} y2={BASE} />
        {bars.map(({ p, x, w, h }, i) => (
          <g key={p.id}>
            <Tinted tone={p.id === "after" ? "bad" : "warn"}>
              <motion.rect className="ter-rate" x={x} width={Math.max(0, w - 2)} initial={{ y: BASE, height: 0 }} animate={{ y: BASE - h, height: h }} transition={{ duration: 0.8, delay: i * 0.5 }} />
            </Tinted>
          </g>
        ))}
        <text className="ter-rate-n" x={bars[0]!.w / 2} y={BASE - bars[0]!.h - 10} textAnchor="middle">
          {t({ en: `${n(bars[0]!.p.deaths)} in ${daysIn(bars[0]!.p)} days`, ja: `${daysIn(bars[0]!.p)}日間で${n(bars[0]!.p.deaths)}人` })}
        </text>
        <text className="ter-rate-n" x={after.x - 8} y={TOP + 14} textAnchor="end">
          {t({ en: `${n(after.p.deaths)} in ${daysIn(after.p)} days`, ja: `${daysIn(after.p)}日間で${n(after.p.deaths)}人` })}
        </text>
        <line className="ter-mark" x1={after.x} x2={after.x} y1={TOP - 14} y2={BASE + 6} />
        <text className="ter-tick" x={0} y={BASE + 20}>
          {t({ en: "6 Apr 1793", ja: "1793年4月6日" })}
        </text>
        <text className="ter-tick" x={after.x} y={BASE + 20} textAnchor="middle">
          {t({ en: "10 Jun 1794", ja: "1794年6月10日" })}
        </text>
        <text className="ter-tick strong" x={after.x - 6} y={TOP - 18} textAnchor="end">
          {t({ en: "Law of 22 Prairial", ja: "プレリアル22日法" })}
        </text>
      </svg>
      <dl className="ter-rates">
        {bars.map(({ p }) => (
          <div key={p.id} className={p.id}>
            <dt>{p.id === "before" ? t({ en: "Before the law of 22 Prairial", ja: "プレリアル22日法の前" }) : t({ en: "After it, until 9 Thermidor", ja: "その後、テルミドール9日まで" })}</dt>
            <dd>{t({ en: `about ${Math.round(perWeek(p) / 10) * 10} a week`, ja: `1週間に約${Math.round(perWeek(p) / 10) * 10}人` })}</dd>
          </div>
        ))}
      </dl>
      <p className="ter-note">
        <T
          en="Time runs left to right and the height is the weekly rate, so each block's area is the number of people sentenced. The tall block is slightly larger than the long one."
          ja="左から右へ時間が進み、高さは1週間あたりの数です。だからブロックの面積が、死刑を言いわたされた人の数になります。高いブロックのほうが、長いブロックより少しだけ大きいのです。"
        />
      </p>
    </div>
  );
}

const GROUP_NAME: Record<Group["id"], Bi> = {
  peasants: { en: "Peasants", ja: "農民" },
  workers: { en: "Artisans and workers", ja: "職人と労働者" },
  others: { en: "Other commoners", ja: "そのほかの平民" },
  clergy: { en: "Clergy", ja: "聖職者" },
  nobles: { en: "Nobles", ja: "貴族" },
};

function Who() {
  const t = useT();
  const grid = squares(GREER_GROUPS, 200);
  return (
    <div className="ter-who">
      <div className="ter-grid" role="img" aria-label={t({ en: "200 squares, each half a percent of those sentenced", ja: "200個の四角。1つが死刑判決を受けた人の0.5%" })}>
        {grid.map((g, i) => (
          <motion.i key={i} className={`ter-sq ${g}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.004 }} />
        ))}
      </div>
      <ul className="ter-groups">
        {GREER_GROUPS.map((g) => (
          <li key={g.id}>
            <i className={`ter-sq ${g.id}`} aria-hidden />
            <span>{t(GROUP_NAME[g.id])}</span>
            <strong>{g.percent}%</strong>
          </li>
        ))}
      </ul>
      <p className="ter-note">
        <T
          en="Peasants, artisans, workers, and the middle classes together make up the 85 percent who came from the Third Estate. Nobles and clergy were a far larger share of the dead than of the population, but most of the people sentenced were commoners."
          ja="農民、職人、労働者、中流の人々を合わせると85%、つまり第三身分です。貴族と聖職者が死者にしめる割合は、人口にしめる割合よりずっと大きかったのですが、死刑を言いわたされた人の大部分は平民でした。"
        />
      </p>
    </div>
  );
}

/** Donald Greer's count of the Terror's death sentences: where they fell, how fast in Paris, and on whom. */
export function Sentences() {
  const t = useT();
  const [view, setView] = useState<View>("where");
  return (
    <Stage
      title={{ en: `Greer's count: ${n(GREER_TOTAL)} death sentences`, ja: `グリアの集計：${n(GREER_TOTAL)}件の死刑判決` }}
      hint={{
        en: "Turn on the revolts and compare them with the circles. Then look at when Paris sentenced most, and at who was sentenced.",
        ja: "反乱を重ねて、円とくらべてみてください。次に、パリでいつ死刑判決がいちばん多かったか、そしてだれが判決を受けたかを見てください。",
      }}
    >
      <div className="ter-sent">
        <div className="ter-tabs" role="tablist">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" role="tab" aria-selected={view === v.id} className={view === v.id ? "ter-tab on" : "ter-tab"} onClick={() => setView(v.id)}>
              {t(v.name)}
            </button>
          ))}
        </div>
        {view === "where" && <Where />}
        {view === "when" && <When />}
        {view === "who" && <Who />}
        <p className="ter-source">
          <T
            en="Sources: Donald Greer, The Incidence of the Terror (1935), for the regions and groups, March 1793 to August 1794. Antoine Boulant, Le Tribunal révolutionnaire (2018), for Paris."
            ja="出典：地域と身分はドナルド・グリア『恐怖政治の発生率』（1935年、1793年3月〜1794年8月）、パリはアントワーヌ・ブーラン『革命裁判所』（2018年）。"
          />
        </p>
      </div>
    </Stage>
  );
}
