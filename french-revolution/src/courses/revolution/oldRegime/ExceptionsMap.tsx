import { useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Arrow, GeoMap, Label, Pin, Tinted, useGeo } from "../../../components/GeoMap";
import { Stage } from "../../../components/ui";
import { arc, type LonLat } from "../../../geo/project";
import { FRANCE } from "../../../geo/views";
import { PROVINCES, type ProvinceId } from "../newOrder/france1790";
import { useFrance1790 } from "../newOrder/useFrance1790";
import { PROVINCE_FACTS, SALT_PRICE, SALT_ZONES, type Estates, type SaltZone } from "./exceptions";

type Layer = "salt" | "estates";

const ZONE: Record<SaltZone, { name: Bi; text: Bi }> = {
  grande: {
    name: { en: "Great gabelle", ja: "大ガベル地域" },
    text: { en: "The king sold all the salt, at the highest price, and every household had to buy a set amount.", ja: "塩はすべて国王が売り、値段はいちばん高く、どの家も決まった量を買わなければなりませんでした。" },
  },
  petite: {
    name: { en: "Small gabelle", ja: "小ガベル地域" },
    text: { en: "The king sold the salt, at about half the great-gabelle price.", ja: "塩は国王が売りましたが、値段は大ガベル地域のおよそ半分でした。" },
  },
  salines: {
    name: { en: "Salt-spring country", ja: "製塩所地域" },
    text: { en: "Supplied from the salt springs of Franche-Comté and Lorraine, at a lower price.", ja: "フランシュ＝コンテとロレーヌの塩泉から塩が届き、値段は低めでした。" },
  },
  quartBouillon: {
    name: { en: "Quart-bouillon", ja: "カール・ブイヨン地域" },
    text: { en: "Lower Normandy boiled its own salt from salty sand and paid the king a duty on it.", ja: "ノルマンディー南西部では、塩をふくんだ砂を煮て塩を作り、国王に税を納めました。" },
  },
  redimee: {
    name: { en: "Bought out", ja: "買いもどし地域" },
    text: { en: "These provinces paid the crown a lump sum under Henry II, in the 1500s, and were freed from the gabelle.", ja: "これらの州は1500年代、アンリ2世のときに国王にまとまったお金を払い、ガベルを免除されました。" },
  },
  franche: {
    name: { en: "Exempt", ja: "免除地域" },
    text: { en: "These provinces had never paid the gabelle.", ja: "これらの州は、ガベルを一度も払ったことがありませんでした。" },
  },
  unlisted: {
    name: { en: "No record", ja: "記録なし" },
    text: { en: "Neither Necker's lists nor the salt map of 1788 cover this province, so the map leaves it blank.", ja: "ネッケルの一覧にも1788年の塩税の地図にもこの州はのっていないので、地図では色をつけていません。" },
  },
};

const ESTATES: Record<Estates, { name: Bi; text: Bi }> = {
  yes: {
    name: { en: "Had its own estates", ja: "独自の議会があった" },
    text: { en: "An assembly of the province's clergy, nobles, and towns bargained with the king over taxes and raised them itself.", ja: "州の聖職者・貴族・都市の代表の集まりが、税について国王と交渉し、自分たちで集めました。" },
  },
  restored1788: {
    name: { en: "Estates restored in 1788", ja: "1788年に議会が復活" },
    text: { en: "Its estates had lapsed and came back in 1788, in the middle of the crisis.", ja: "議会はとだえていましたが、危機のさなかの1788年に復活しました。" },
  },
  no: {
    name: { en: "No estates", ja: "議会なし" },
    text: { en: "The king's officials set and collected the taxes without any assembly of the province.", ja: "州の議会はなく、国王の役人が税を決めて集めました。" },
  },
};

const NOTES: Partial<Record<ProvinceId, Bi>> = {
  normandy: { en: "Necker puts most of Normandy in the great gabelle and much of Lower Normandy in the quart-bouillon.", ja: "ネッケルは、ノルマンディーの大部分を大ガベル地域、ノルマンディー南西部の多くをカール・ブイヨン地域としています。" },
  burgundy: { en: "Bresse, Bugey, and the Mâconnais, in the east of this group, were small-gabelle country.", ja: "このまとまりの東側にあるブレス、ビュジェ、マコネは小ガベル地域でした。" },
  guyenne: { en: "Rouergue, in the east of this group, was small-gabelle country, and the Basque lands in the south were exempt.", ja: "このまとまりの東側のルエルグは小ガベル地域、南のバスク地方は免除地域でした。" },
  alsace: { en: "Necker counts only part of Alsace in the salt-spring country.", ja: "ネッケルが製塩所地域に入れているのは、アルザスの一部だけです。" },
  champagne: { en: "The Rethelois, in the north of this group, drew its salt from the salt springs.", ja: "このまとまりの北にあるルテロワは、塩泉の塩を使っていました。" },
  poitou: { en: "The coast next to the salt marshes was exempt.", ja: "塩田に面した海岸地方は免除地域でした。" },
  nivernais: { en: "Necker's lists leave out the Nivernais. The salt map of 1788 puts Nevers in the great gabelle.", ja: "ネッケルの一覧にはニヴェルネがありません。1788年の塩税の地図では、ヌヴェールは大ガベル地域に入っています。" },
  marche: { en: "Necker's lists leave out the Marche. The salt map of 1788 puts it among the bought-out provinces.", ja: "ネッケルの一覧にはマルシュがありません。1788年の塩税の地図では、買いもどし地域に入っています。" },
  aunis: { en: "The islands of Ré and Oléron and the land by the salt marshes were exempt.", ja: "レ島とオレロン島、塩田のまわりの土地は免除地域でした。" },
};

const LAVAL: LonLat = [-0.77, 48.07];
const ANGERS: LonLat = [-0.55, 47.47];
const ROUTES: readonly [LonLat, LonLat][] = [
  [[-1.21, 48.12], LAVAL],
  [[-1.18, 47.37], ANGERS],
];

/** How red a salt zone is drawn: its middle price as a share of the dearest, 61 livres. */
const saltK = (p: { low: number; high: number }) => Math.round(((p.low + p.high) / 2 / SALT_PRICE.grande.low) * 100);

const tone = (layer: Layer, id: ProvinceId): CSSProperties => {
  const f = PROVINCE_FACTS[id];
  if (layer === "estates") return { fill: f.estates === "yes" ? "var(--oldr-estates)" : f.estates === "restored1788" ? "var(--oldr-restored)" : "var(--oldr-none)" };
  if (f.salt === "unlisted") return { fill: "var(--oldr-none)" };
  const p = SALT_PRICE[f.salt];
  return { "--k": `${saltK(p)}%` } as CSSProperties;
};

/** The provinces colored by the price of salt or by whether they had their own estates. Click one for its exceptions. */
export function ExceptionsMap() {
  const t = useT();
  const [layer, setLayer] = useState<Layer>("salt");
  const [picked, setPicked] = useState<ProvinceId | null>(null);

  return (
    <Stage
      title={{ en: "A map full of exceptions", ja: "例外だらけの地図" }}
      hint={{ en: "Switch the map between the salt tax and the provincial estates, and click a province to see its exceptions.", ja: "地図を塩税と州の議会で切りかえ、州をクリックして、その州の例外を見てみましょう。" }}
    >
      <div className="oldr-seg" role="group" aria-label={t({ en: "What the map shows", ja: "地図に表すもの" })}>
        <button type="button" className={layer === "salt" ? "active" : ""} aria-pressed={layer === "salt"} onClick={() => setLayer("salt")}>
          <T en="Price of salt" ja="塩の値段" />
        </button>
        <button type="button" className={layer === "estates" ? "active" : ""} aria-pressed={layer === "estates"} onClick={() => setLayer("estates")}>
          <T en="Provincial estates" ja="州の議会" />
        </button>
      </div>
      <div className="oldr-map-wrap">
        <div className="oldr-map-grid">
          <div className="oldr-map">
            <GeoMap
              view={FRANCE}
              label={{ en: "Map of France's provinces in 1789", ja: "1789年のフランスの州の地図" }}
              layers={["borders", "kingdom1789"]}
              credit={{
                en: "Provinces are drawn as groups of the 1790 departments carved from them, so their edges are approximate. Salt zones after Necker (1784) and the salt map of 1788: the zone covering most of each province",
                ja: "州は、そこから分かれた1790年の県をまとめて描いているので、境はおおよそです。塩税の区分はネッケル（1784年）と1788年の塩税の地図により、各州の大部分にあてはまる区分を示しています",
              }}
            >
              <Provinces layer={layer} picked={picked} onPick={setPicked} />
            </GeoMap>
          </div>
          <div className="oldr-panel">
            {layer === "salt" ? <SaltLegend /> : <EstatesLegend />}
            <Card id={picked} layer={layer} />
          </div>
        </div>
      </div>
      {layer === "salt" && (
        <p className="oldr-smuggle">
          <T
            en={
              <>
                Salt cost 61 livres a quintal in Anjou and 2 to 9 livres just across the border in Brittany. Each year, Necker reported, about{" "}
                <strong>2,300 men, 1,800 women, and 6,600 children</strong> were arrested as salt smugglers, most of them around Laval and Angers on the Breton border, and more than 300 men a year went to the galleys for smuggling salt and tobacco.
              </>
            }
            ja={
              <>
                塩の値段は、アンジューでは1キンタル61リーヴル、境をこえたすぐ先のブルターニュでは2〜9リーヴルでした。ネッケルの報告では、毎年およそ<strong>男2300人、女1800人、子ども6600人</strong>
                が塩の密売人として捕まり、その多くはブルターニュとの境にあるラヴァルとアンジェのまわりでした。塩とたばこの密売で、毎年300人をこえる男がガレー船送りになりました。
              </>
            }
          />
        </p>
      )}
    </Stage>
  );
}

function Provinces({ layer, picked, onPick }: { layer: Layer; picked: ProvinceId | null; onPick: (p: ProvinceId) => void }) {
  const map = useFrance1790();
  const { px, project } = useGeo();
  const reduce = useReducedMotion();
  if (!map) return null;
  const sel = picked ? map.provinces.find((p) => p.id === picked) : undefined;
  return (
    <g className={`oldr-provinces ${layer}`}>
      {map.provinces.map((p) => (
        <path key={p.id} className={PROVINCE_FACTS[p.id].salt === "unlisted" && layer === "salt" ? "oldr-province unlisted" : "oldr-province"} d={p.d} style={tone(layer, p.id)} strokeWidth={1 * px} onClick={() => onPick(p.id)} />
      ))}
      {sel && (
        <Tinted tone="accent" className="oldr-picked">
          <path d={sel.d} strokeWidth={3 * px} />
        </Tinted>
      )}
      <Pin at={[2.12, 48.8]} tone="text" r={3.5} label={{ en: "Versailles", ja: "ヴェルサイユ" }} />
      {layer === "salt" && (
        <>
          {ROUTES.map(([from, to], i) => (
            <g key={i}>
              <Arrow from={from} to={to} tone="text" bend={0.25} width={1.6} />
              {!reduce && (
                <Tinted tone="warn">
                  <circle r={3.2 * px} className="oldr-smuggler">
                    <animateMotion dur={`${2.6 + i * 0.5}s`} repeatCount="indefinite" path={arc(project(from), project(to), 0.25, 13 * px).d} />
                  </circle>
                </Tinted>
              )}
            </g>
          ))}
          <Label at={LAVAL} text={{ en: "Laval", ja: "ラヴァル" }} size={11} anchor="start" dx={6} dy={-8} />
          <Label at={ANGERS} text={{ en: "Angers", ja: "アンジェ" }} size={11} anchor="start" dx={6} dy={8} />
        </>
      )}
      {sel && <Label at={sel.at} text={PROVINCES[sel.id].name} size={13} weight={700} />}
    </g>
  );
}

function SaltLegend() {
  const t = useT();
  return (
    <ul className="oldr-legend-list">
      {SALT_ZONES.map((z) => {
        const p = SALT_PRICE[z as Exclude<SaltZone, "unlisted">];
        const price = p.low === p.high ? `${p.low}` : `${p.low}–${p.high}`;
        return (
          <li key={z}>
            <i className="oldr-key salt" style={{ "--k": `${saltK(p)}%` } as CSSProperties} />
            <span>{t(ZONE[z].name)}</span>
            <b>{t({ en: `${price} livres`, ja: `${price}リーヴル` })}</b>
          </li>
        );
      })}
      <li className="oldr-legend-foot">
        <T en="Price of a quintal of salt, about 49 kg, in 1784" ja="塩1キンタル（約49kg）の値段（1784年）" />
      </li>
    </ul>
  );
}

function EstatesLegend() {
  const t = useT();
  return (
    <ul className="oldr-legend-list">
      {(["yes", "restored1788", "no"] as const).map((e) => (
        <li key={e}>
          <i className={`oldr-key estates-${e}`} />
          <span>{t(ESTATES[e].name)}</span>
        </li>
      ))}
    </ul>
  );
}

function Card({ id, layer }: { id: ProvinceId | null; layer: Layer }) {
  const t = useT();
  if (!id)
    return (
      <p className="oldr-card-empty">
        <T en="Click a province on the map." ja="地図の州をクリックしてください。" />
      </p>
    );
  const f = PROVINCE_FACTS[id];
  const zone = ZONE[f.salt];
  const p = f.salt === "unlisted" ? null : SALT_PRICE[f.salt];
  return (
    <motion.div key={id} className="oldr-card" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <h4>{t(PROVINCES[id].name)}</h4>
      {f.joined && <p className="oldr-joined">{t({ en: `Under the French crown since ${f.joined}`, ja: `${f.joined}年からフランス王の支配下` })}</p>}
      <dl>
        <dt className={layer === "salt" ? "on" : ""}>
          <T en="Salt tax" ja="塩税" />
        </dt>
        <dd>
          <strong>{t(zone.name)}</strong>
          {p && <span className="oldr-price">{t({ en: p.low === p.high ? `${p.low} livres a quintal` : `${p.low} to ${p.high} livres a quintal`, ja: p.low === p.high ? `1キンタル${p.low}リーヴル` : `1キンタル${p.low}〜${p.high}リーヴル` })}</span>}
          <span>{t(zone.text)}</span>
          {NOTES[id] && <span>{t(NOTES[id])}</span>}
        </dd>
        <dt className={layer === "estates" ? "on" : ""}>
          <T en="Taxes set by" ja="税を決めたのは" />
        </dt>
        <dd>
          <strong>{t(ESTATES[f.estates].name)}</strong>
          <span>{t(ESTATES[f.estates].text)}</span>
        </dd>
      </dl>
    </motion.div>
  );
}
