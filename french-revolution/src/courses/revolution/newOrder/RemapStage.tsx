import { useId, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { GeoMap, Label, Tinted, useGeo } from "../../../components/GeoMap";
import { Stage } from "../../../components/ui";
import { FRANCE } from "../../../geo/views";
import { DEPARTMENTS_1790, PROVINCES, type Department1790Id, type NameSource, type ProvinceId } from "./france1790";
import { committeeGrid, departmentsOf, nameCounts, provinceHue, shadeOf, DEPARTMENT_IDS, NAME_SOURCES, PHASES, type Phase } from "./remap";
import { useFrance1790 } from "./useFrance1790";

type Selection = { kind: "province"; id: ProvinceId } | { kind: "department"; id: Department1790Id } | null;
type ColorBy = "province" | "name";

const PHASE_INFO: Record<Phase, { when: Bi; label: Bi; count: Bi; text: Bi }> = {
  provinces: {
    when: { en: "1789", ja: "1789年" },
    label: { en: "Provinces", ja: "州" },
    count: { en: "33 provinces", ja: "33の州" },
    text: {
      en: "The kingdom as the king inherited it. Each province joined at a different time, on its own terms, and kept its own courts, taxes, and customs. Lists of provinces differ; this map uses 33.",
      ja: "国王が受けついだままの王国です。州はそれぞれちがう時期に、それぞれの条件で王国に加わり、独自の裁判所や税、慣習を持ちつづけていました。州の数え方は資料によってちがい、この地図では33としています。",
    },
  },
  grid: {
    when: { en: "September 1789", ja: "1789年9月" },
    label: { en: "The committee's plan", ja: "委員会の案" },
    count: { en: "80 squares and Paris", ja: "80の正方形とパリ" },
    text: {
      en: "On 29 September 1789 the constitution committee proposed squares 18 leagues, about 80 km, on a side. Every department would have been the same size, whatever rivers, hills, or old borders lay in the way.",
      ja: "1789年9月29日、憲法委員会は、1辺18リュー（約80km）の正方形で国を区切る案を出しました。川や丘や古い境がどこにあっても、すべての県を同じ大きさにする案です。",
    },
  },
  departments: {
    when: { en: "February 1790", ja: "1790年2月" },
    label: { en: "Departments", ja: "県" },
    count: { en: "83 departments", ja: "83の県" },
    text: {
      en: "The map the Assembly passed: 83 departments, fixed on 15 January 1790, with borders settled on 26 February. Deputies bent the squares to follow rivers, hills, and old province borders, but kept the departments roughly the same size.",
      ja: "議会が決めた地図です。1790年1月15日に数を83と決め、2月26日に境を定めました。議員たちは正方形を曲げて川や丘、古い州の境に合わせましたが、県の大きさはほぼそろえました。",
    },
  },
};

const NAMED: Record<NameSource, { label: Bi; tone: string }> = {
  river: { label: { en: "a river", ja: "川" }, tone: "var(--electron)" },
  mountain: { label: { en: "mountains or hills", ja: "山や丘" }, tone: "var(--warn)" },
  sea: { label: { en: "the sea or a coast", ja: "海や海岸" }, tone: "var(--accent)" },
  other: { label: { en: "something else", ja: "そのほか" }, tone: "var(--accent-2)" },
};

const OTHER_NAMES: Partial<Record<Department1790Id, Bi>> = {
  corse: { en: "the island of Corsica", ja: "コルシカ島" },
  landes: { en: "the sandy heaths along the coast", ja: "海岸ぞいの砂の荒れ地" },
  nord: { en: "its place at the northern tip of France", ja: "フランスの北のはしという位置" },
  paris: { en: "the city", ja: "都市の名前" },
};

const COUNTS = nameCounts();

const provinceFill = (p: ProvinceId, light = 0.5): CSSProperties => ({ "--h": provinceHue(p), "--l": `${42 + light * 22}%` }) as CSSProperties;

/** The old provinces turn into the committee's squares and then into the 83 departments. Click any shape to see where it came from. */
export function Remap() {
  const t = useT();
  const [phase, setPhase] = useState<Phase>("provinces");
  const [colorBy, setColorBy] = useState<ColorBy>("province");
  const [selected, setSelected] = useState<Selection>(null);
  const info = PHASE_INFO[phase];

  const go = (p: Phase) => {
    setPhase(p);
    if (p !== "departments" && selected?.kind === "department") setSelected({ kind: "province", id: DEPARTMENTS_1790[selected.id].province });
  };

  return (
    <Stage
      title={{ en: "From provinces to departments", ja: "州から県へ" }}
      hint={{ en: "Step through the three maps, then click a province or a department to see where it came from.", ja: "3つの地図を順に切りかえ、州や県をクリックして、どこから生まれたのかを見てみましょう。" }}
    >
      <div className="neword-phases" role="group" aria-label={t({ en: "Map", ja: "地図" })}>
        {PHASES.map((p) => (
          <button key={p} type="button" className={p === phase ? "neword-phase active" : "neword-phase"} aria-pressed={p === phase} onClick={() => go(p)}>
            <span className="neword-phase-when">{t(PHASE_INFO[p].when)}</span>
            <span>{t(PHASE_INFO[p].label)}</span>
          </button>
        ))}
      </div>
      <div className="neword-remap-wrap">
        <div className="neword-remap">
          <div className="neword-remap-map">
            <GeoMap
              view={FRANCE}
              label={{ en: "Map of France in 1789 and 1790", ja: "1789年と1790年のフランスの地図" }}
              layers={["borders", "kingdom1789"]}
              credit={{
                en: "Provinces and 1790 departments are drawn on today's department and arrondissement lines (OpenStreetMap), so their edges are approximate.",
                ja: "州と1790年の県は、現在の県と郡の境（OpenStreetMap）を使って描いているので、境はおおよそです。",
              }}
            >
              <Shapes phase={phase} colorBy={colorBy} selected={selected} onSelect={setSelected} />
            </GeoMap>
          </div>
          <div className="neword-remap-panel">
            <motion.div key={phase} className="neword-count" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              {t(info.count)}
            </motion.div>
            <p className="neword-phase-text">{t(info.text)}</p>
            {phase === "departments" && (
              <div className="neword-colorby" role="group" aria-label={t({ en: "Color the departments by", ja: "県の色分け" })}>
                <button type="button" className={colorBy === "province" ? "active" : ""} aria-pressed={colorBy === "province"} onClick={() => setColorBy("province")}>
                  <T en="Old province" ja="もとの州" />
                </button>
                <button type="button" className={colorBy === "name" ? "active" : ""} aria-pressed={colorBy === "name"} onClick={() => setColorBy("name")}>
                  <T en="What the name means" ja="名前の由来" />
                </button>
              </div>
            )}
            {phase === "departments" && colorBy === "name" && (
              <ul className="neword-legend">
                {NAME_SOURCES.map((n) => (
                  <li key={n}>
                    <i style={{ background: NAMED[n].tone }} />
                    <span>{t(NAMED[n].label)}</span>
                    <b>{COUNTS[n]}</b>
                  </li>
                ))}
              </ul>
            )}
            <Picker phase={phase} selected={selected} onSelect={setSelected} />
            <Card selected={selected} />
          </div>
        </div>
      </div>
    </Stage>
  );
}

function Shapes({ phase, colorBy, selected, onSelect }: { phase: Phase; colorBy: ColorBy; selected: Selection; onSelect: (s: Selection) => void }) {
  const map = useFrance1790();
  const geo = useGeo();
  const clip = `neword-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  if (!map) return null;
  const { px } = geo;
  const kingdom = geo.data.kingdom1789?.d ?? "";
  const grid = committeeGrid(geo, [2.35, 48.86], 80);
  const showDepartments = phase === "departments";
  const fillOf = (d: Department1790Id): CSSProperties => {
    const dep = DEPARTMENTS_1790[d];
    return colorBy === "name" ? { fill: `color-mix(in srgb, ${NAMED[dep.named].tone} 58%, var(--geo-land))` } : provinceFill(dep.province, shadeOf(d));
  };
  const pick = selected?.kind === "province" ? map.provinces.find((p) => p.id === selected.id) : selected ? map.departments.find((d) => d.id === selected.id) : undefined;
  const name = selected && (selected.kind === "province" ? PROVINCES[selected.id].name : DEPARTMENTS_1790[selected.id].name);

  return (
    <g className={`neword-shapes ${phase}`}>
      <defs>
        <clipPath id={clip}>
          <path d={kingdom} />
        </clipPath>
      </defs>
      {showDepartments
        ? map.departments.map((d) => (
            <path key={d.id} className="neword-fill" d={d.d} style={fillOf(d.id)} onClick={() => onSelect({ kind: "department", id: d.id })} />
          ))
        : map.provinces.map((p) => (
            <path key={p.id} className="neword-fill" d={p.d} style={provinceFill(p.id)} onClick={() => onSelect({ kind: "province", id: p.id })} />
          ))}
      {phase === "grid" && (
        <Tinted tone="bad">
          <motion.path
            className="neword-grid"
            d={grid.d}
            clipPath={`url(#${clip})`}
            strokeWidth={1.6 * px}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          />
        </Tinted>
      )}
      {showDepartments && (
        <Tinted tone="text" className="neword-edges">
          {map.departments.map((d, i) => (
            <motion.path
              key={d.id}
              d={d.d}
              strokeWidth={0.8 * px}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.022, duration: 0.7, ease: "easeOut" }}
            />
          ))}
        </Tinted>
      )}
      <Tinted tone="text" className="neword-provinces">
        {map.provinces.map((p) => (
          <motion.path
            key={p.id}
            d={p.d}
            strokeWidth={1.4 * px}
            initial={false}
            animate={{ opacity: showDepartments ? 0 : phase === "grid" ? 0.45 : 0.9 }}
            transition={{ duration: 1.2, delay: showDepartments ? 1.6 : 0 }}
          />
        ))}
      </Tinted>
      {pick && name && (
        <>
          <Tinted tone="accent" className="neword-selected">
            <path d={pick.d} strokeWidth={3 * px} />
          </Tinted>
          <Label at={pick.at} text={name} size={13} weight={700} />
        </>
      )}
    </g>
  );
}

/** A list of every shape on the current map, for keyboards and for departments too small to tap. */
function Picker({ phase, selected, onSelect }: { phase: Phase; selected: Selection; onSelect: (s: Selection) => void }) {
  const t = useT();
  const departments = phase === "departments";
  const value = selected && (selected.kind === "department") === departments ? selected.id : "";
  const ids = departments ? [...DEPARTMENT_IDS].sort((a, b) => t(DEPARTMENTS_1790[a].name).localeCompare(t(DEPARTMENTS_1790[b].name))) : (Object.keys(PROVINCES) as ProvinceId[]);
  return (
    <label className="neword-picker">
      <span>{departments ? t({ en: "Department", ja: "県" }) : t({ en: "Province", ja: "州" })}</span>
      <select
        value={value}
        onChange={(e) => {
          const id = e.target.value;
          if (!id) return onSelect(null);
          onSelect(departments ? { kind: "department", id: id as Department1790Id } : { kind: "province", id: id as ProvinceId });
        }}
      >
        <option value="">{t({ en: "Choose…", ja: "選んでください" })}</option>
        {ids.map((id) => (
          <option key={id} value={id}>
            {departments ? t(DEPARTMENTS_1790[id as Department1790Id].name) : t(PROVINCES[id as ProvinceId].name)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Card({ selected }: { selected: Selection }) {
  const t = useT();
  if (!selected) return null;
  if (selected.kind === "province") {
    const parts = departmentsOf(selected.id);
    return (
      <div className="neword-card">
        <h4>{t(PROVINCES[selected.id].name)}</h4>
        <p>
          <T en={`Became ${parts.length === 1 ? "one department" : `${parts.length} departments`}:`} ja={`${parts.length}つの県になりました：`} />
        </p>
        <ul>
          {parts.map((d) => (
            <li key={d}>
              <i style={provinceFill(selected.id, shadeOf(d))} className="neword-chip" />
              {t(DEPARTMENTS_1790[d].name)}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const dep = DEPARTMENTS_1790[selected.id];
  const named = OTHER_NAMES[selected.id] ?? NAMED[dep.named].label;
  return (
    <div className="neword-card">
      <h4>
        <T en={dep.name.en} ja={`${dep.name.ja}県`} />
      </h4>
      <dl>
        <dt>
          <T en="Carved mostly from" ja="おもに分かれてきた州" />
        </dt>
        <dd>{t(PROVINCES[dep.province].name)}</dd>
        <dt>
          <T en="Named after" ja="名前の由来" />
        </dt>
        <dd>{t(named)}</dd>
      </dl>
    </div>
  );
}
