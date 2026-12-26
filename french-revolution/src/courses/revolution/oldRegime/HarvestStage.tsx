import { useState, type CSSProperties } from "react";
import { useNarrow } from "./useNarrow";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { DUTIES, PERSONS, SHEAVES, split, TAXES, TITHE_ONE_IN, TITHE_REGIONS, type Duty, type Person, type Tax, type TitheRegion } from "./harvest";

const REGION: Record<TitheRegion, Bi> = {
  lorraine: { en: "Lorraine", ja: "ロレーヌ" },
  southwest: { en: "The southwest", ja: "南西部" },
  normandy: { en: "Normandy", ja: "ノルマンディー" },
  berry: { en: "Berry", ja: "ベリー" },
  nivernais: { en: "Nivernais", ja: "ニヴェルネ" },
  flanders: { en: "Maritime Flanders", ja: "沿岸フランドル" },
};

const PERSON: Record<Person, Bi> = {
  peasant: { en: "A peasant in Anjou", ja: "アンジューの農民" },
  breton: { en: "A peasant in Brittany", ja: "ブルターニュの農民" },
  noble: { en: "A noble in Anjou", ja: "アンジューの貴族" },
  priest: { en: "A parish priest", ja: "教区の司祭" },
};

const TAX: Record<Tax, Bi> = {
  taille: { en: "Taille", ja: "タイユ" },
  gabelle: { en: "Gabelle (salt tax)", ja: "ガベル（塩税）" },
  newer: { en: "Capitation and vingtième", ja: "カピタシオンとヴァンティエーム" },
};

const DUTY: Record<Duty, Bi> = {
  pays: { en: "Pays", ja: "払う" },
  light: { en: "Pays little", ja: "少しだけ払う" },
  exempt: { en: "Exempt", ja: "免除" },
  other: { en: "Pays another way", ja: "別の形で払う" },
};

const WHY: Record<Person, Record<Tax, Bi>> = {
  peasant: {
    taille: { en: "The biggest direct tax, assessed on commoners.", ja: "平民にかけられた、いちばん大きな直接税です。" },
    gabelle: { en: "Must buy salt from the king's stores at about 61 livres a quintal, about 49 kg, the dearest in France.", ja: "国王の塩倉から、1キンタル（約49kg）約61リーヴルというフランスでいちばん高い値段で塩を買わなければなりません。" },
    newer: { en: "Pays these too.", ja: "これも払います。" },
  },
  breton: {
    taille: { en: "Pays the direct taxes voted by Brittany's own estates, such as a hearth tax, the fouage.", ja: "ブルターニュ独自の議会が決めた直接税を払います。たとえば、かまどごとにかかるフアージュという税です。" },
    gabelle: { en: "Brittany never had the gabelle, so salt was sold freely there at 2 to 9 livres a quintal.", ja: "ブルターニュにはガベルがなかったので、塩は自由に売られ、1キンタル2〜9リーヴルでした。" },
    newer: { en: "Pays these.", ja: "これは払います。" },
  },
  noble: {
    taille: { en: "Exempt by law, because he is noble.", ja: "貴族なので、法律で免除されています。" },
    gabelle: { en: "Buys his salt in Anjou, like everyone there.", ja: "アンジューのほかの人々と同じように、塩を買います。" },
    newer: { en: "Pays them, but is often assessed lightly.", ja: "払いますが、軽く見積もられることがよくあります。" },
  },
  priest: {
    taille: { en: "Exempt by law, because he is clergy.", ja: "聖職者なので、法律で免除されています。" },
    gabelle: { en: "Buys his salt like his parishioners.", ja: "教区の人々と同じように塩を買います。" },
    newer: {
      en: "The clergy bought itself out of the capitation in 1710 and of the vingtième in 1751. Its assembly gave the king a grant, the don gratuit, instead.",
      ja: "聖職者は1710年にカピタシオンを、1751年にヴァンティエームを免除されました。そのかわり聖職者の会議が、ドン・グラテュイ（無償の献金）を国王に納めました。",
    },
  },
};

const COLS = 15;
const STEP = 18;

/** The drawing: the field on the left and the two bins on the right, or the bins under the field on a narrow screen. */
type Layout = { width: number; height: number; bins: { church: Bin; lord: Bin } };
type Bin = { x: number; y: number; w: number; h: number; cols: number };

const WIDE: Layout = {
  width: 490,
  height: 196,
  bins: { church: { x: 316, y: 20, w: 170, h: 66, cols: 9 }, lord: { x: 316, y: 106, w: 170, h: 66, cols: 9 } },
};
const NARROW: Layout = {
  width: 280,
  height: 278,
  bins: { church: { x: 0, y: 200, w: 136, h: 74, cols: 7 }, lord: { x: 144, y: 200, w: 136, h: 74, cols: 7 } },
};

type Spot = { x: number; y: number; to: "family" | "church" | "lord" };

/** Where each sheaf ends up: the last ones in the field go to the Church and the lord, the rest stay with the family. */
function spots(layout: Layout, tithe: number, champart: number, harvested: boolean): Spot[] {
  return Array.from({ length: SHEAVES }, (_, i) => {
    const field = { x: (i % COLS) * STEP + 4, y: Math.floor(i / COLS) * STEP + 28 };
    const fromEnd = SHEAVES - 1 - i;
    if (!harvested || fromEnd >= tithe + champart) return { ...field, to: "family" };
    const church = fromEnd < tithe;
    const n = church ? fromEnd : fromEnd - tithe;
    const bin = church ? layout.bins.church : layout.bins.lord;
    return { x: bin.x + (n % bin.cols) * STEP + 8, y: bin.y + 6 + Math.floor(n / bin.cols) * STEP, to: church ? "church" : "lord" };
  });
}

export function HarvestStage() {
  const t = useT();
  const [region, setRegion] = useState<TitheRegion>("berry");
  const [champart, setChampart] = useState(true);
  const [harvested, setHarvested] = useState(false);
  const [person, setPerson] = useState<Person>("peasant");
  const [wrap, narrow] = useNarrow(520);
  const layout = narrow ? NARROW : WIDE;
  const { church, lord } = layout.bins;
  const s = split(region, champart);
  const places = spots(layout, s.tithe, s.champart, harvested);

  return (
    <Stage
      title={{ en: "Who takes a share of the harvest?", ja: "収穫の分け前を取るのはだれ？" }}
      hint={{ en: "Pick a region and bring in the harvest. Then switch between the people to see who owed the king's taxes.", ja: "地方を選んで収穫してみましょう。そのあと人物を切りかえて、国王の税をだれが払ったのかを見てみましょう。" }}
    >
      <div className="oldr-harvest-controls">
        <label className="oldr-select">
          <span>
            <T en="Where the farm is" ja="農地のある地方" />
          </span>
          <select value={region} onChange={(e) => setRegion(e.target.value as TitheRegion)}>
            {TITHE_REGIONS.map((r) => (
              <option key={r} value={r}>
                {t({ en: `${REGION[r].en}: tithe 1 sheaf in ${TITHE_ONE_IN[r]}`, ja: `${REGION[r].ja}：十分の一税は${TITHE_ONE_IN[r]}束に1束` })}
              </option>
            ))}
          </select>
        </label>
        <label className="oldr-check">
          <input type="checkbox" checked={champart} onChange={(e) => setChampart(e.target.checked)} />
          <T en="The land owes the lord a champart (1 sheaf in 8)" ja="この土地は領主にシャンパール（8束に1束）を納める" />
        </label>
        <button type="button" className="btn primary" onClick={() => setHarvested((h) => !h)}>
          {harvested ? <T en="Put the sheaves back" ja="束を畑にもどす" /> : <T en="Bring in the harvest" ja="収穫する" />}
        </button>
      </div>

      <div ref={wrap}>
        <svg className="oldr-harvest" viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label={t({ en: `Harvest of ${SHEAVES} sheaves: ${s.tithe} to the tithe, ${s.champart} to the lord, ${s.left} left`, ja: `${SHEAVES}束の収穫：十分の一税${s.tithe}束、領主${s.champart}束、残り${s.left}束` })}>
          <text className="oldr-harvest-head" x={4} y={14}>
            {t({ en: `The family's field: ${harvested ? s.left : SHEAVES} sheaves`, ja: `家族の畑：${harvested ? s.left : SHEAVES}束` })}
          </text>
          <text className="oldr-harvest-head" x={church.x + 4} y={church.y - 6}>
            {t({ en: `The Church: ${harvested ? s.tithe : 0}`, ja: `教会：${harvested ? s.tithe : 0}束` })}
          </text>
          <text className="oldr-harvest-head" x={lord.x + 4} y={lord.y - 6}>
            {t({ en: `The lord: ${harvested ? s.champart : 0}`, ja: `領主：${harvested ? s.champart : 0}束` })}
          </text>
          <rect className="oldr-bin" x={church.x} y={church.y} width={church.w} height={church.h} rx={8} />
          <rect className="oldr-bin" x={lord.x} y={lord.y} width={lord.w} height={lord.h} rx={8} />
          {places.map((p, i) => (
            <g key={i} className={`oldr-sheaf to-${p.to}`} style={{ transform: `translate(${p.x}px, ${p.y}px)`, transitionDelay: `${(SHEAVES - i) * 12}ms` } as CSSProperties}>
              <path d="M5 0 L9 14 L1 14 Z" />
              <line x1={1.5} y1={7} x2={8.5} y2={7} />
            </g>
          ))}
        </svg>
      </div>

      <p className="oldr-note">
        <T
          en="Tithe rates from Gagnol (1911). The champart average is from d'Annoville and de Leeuw (2008). Not all land owed a champart, and dues varied from one manor to the next."
          ja="十分の一税の割合はガニョル（1911年）、シャンパールの平均はダノヴィルとド・レーウ（2008年）によります。すべての土地がシャンパールを納めたわけではなく、地代は領地ごとにちがいました。"
        />
      </p>

      <h4 className="oldr-subhead">
        <T en="Then the king's taxes, paid in money" ja="さらに国王の税を、お金で払う" />
      </h4>
      <p className="oldr-note">
        <T
          en="A livre was the unit of money, worth 20 sous. An unskilled worker in Paris earned about 20 to 30 sous a day."
          ja="リーヴルはお金の単位で、1リーヴルは20スーです。パリで特別な技術をもたない労働者は、1日に20〜30スーほど稼ぎました。"
        />
      </p>
      <div className="oldr-seg" role="group" aria-label={t({ en: "Person", ja: "人物" })}>
        {PERSONS.map((p) => (
          <button key={p} type="button" className={p === person ? "active" : ""} aria-pressed={p === person} onClick={() => setPerson(p)}>
            {t(PERSON[p])}
          </button>
        ))}
      </div>
      <ul className="oldr-taxes">
        {TAXES.map((tax, i) => {
          const duty = DUTIES[person][tax];
          return (
            <motion.li key={`${person}-${tax}`} className={`oldr-tax ${duty}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <span className="oldr-tax-name">{t(TAX[tax])}</span>
              <span className="oldr-duty">{t(DUTY[duty])}</span>
              <span className="oldr-tax-why">{t(WHY[person][tax])}</span>
            </motion.li>
          );
        })}
      </ul>
    </Stage>
  );
}
