import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { percentText } from "../shared/format";
import {
  DEPLOYMENTS,
  INCIDENTS,
  PLACEMENT,
  REGIONS,
  SERVER_AVAILABILITY,
  STRUCK_REGION,
  STRUCK_ZONE,
  ZONE_LETTERS,
  hits,
  isUp,
  promised,
  survivors,
  type DeploymentId,
  type Incident,
  type ZoneId,
} from "./zones";

const ZONE = { w: 40, h: 50, gap: 5 };
const REGION_PAD = 6;
const REGION_W = REGION_PAD * 2 + ZONE.w * 3 + ZONE.gap * 2;
const REGION_GAP = 10;
const TOP = 22;

const zoneX = (z: ZoneId) => {
  const r = REGIONS.indexOf(z[0] as (typeof REGIONS)[number]);
  const i = ZONE_LETTERS.indexOf(z[1] as (typeof ZONE_LETTERS)[number]);
  return r * (REGION_W + REGION_GAP) + REGION_PAD + i * (ZONE.w + ZONE.gap);
};

const NAME: Record<DeploymentId, Bi> = {
  "one-zone": { en: "One zone", ja: "1つのゾーン" },
  "multi-zone": { en: "Three zones", ja: "3つのゾーン" },
  "multi-region": { en: "Two regions", ja: "2つのリージョン" },
};

const INCIDENT_TEXT: Record<Incident, Bi> = {
  none: { en: "All normal", ja: "異常なし" },
  server: { en: "One server fails", ja: "サーバーが1台故障" },
  zone: { en: `Zone ${STRUCK_ZONE} loses power`, ja: `ゾーン${STRUCK_ZONE}が停電` },
  region: { en: `Region ${STRUCK_REGION} goes down`, ja: `リージョン${STRUCK_REGION}全体が停止` },
  update: { en: "A bad update reaches every server", ja: "不具合のある更新が全サーバーに届く" },
};

const CAPTION: Record<Incident, Bi> = {
  none: {
    en: "Each deployment runs three copies of the same service. Pick an event to see which deployments stay up.",
    ja: "どの配置も、同じサービスのコピーを3つ動かしています。出来事を選んで、どの配置が動き続けるかを見てみましょう。",
  },
  server: {
    en: "The first server in each deployment stops. Two copies are left, so every deployment stays up. The formula assumes this kind of failure, where one copy fails alone.",
    ja: "どの配置でも、1台目のサーバーが止まりました。コピーが2つ残っているので、どの配置も動き続けます。公式が前提にしているのは、このようにコピーが1つずつばらばらに故障する場合です。",
  },
  zone: {
    en: `Zone ${STRUCK_ZONE} loses power. The one-zone deployment had all three copies there, so all three stopped at once. The others still have copies in other zones.`,
    ja: `ゾーン${STRUCK_ZONE}が停電しました。「1つのゾーン」の配置は3つのコピーをすべてそこに置いていたので、3つが同時に止まりました。ほかの2つの配置には、別のゾーンにコピーが残っています。`,
  },
  region: {
    en: `All of region ${STRUCK_REGION} goes down. Only the two-region deployment has a copy somewhere else, in zone 2a.`,
    ja: `リージョン${STRUCK_REGION}全体が止まりました。このリージョンの外にもコピーを置いていたのは「2つのリージョン」の配置だけで、そのコピーはゾーン2aにあります。`,
  },
  update: {
    en: "The same bad update reaches every server at once, wherever it runs. Spreading copies out does not help against this. Lesson 9 shows what does.",
    ja: "不具合のある同じ更新が、場所に関係なく全サーバーに同時に届きました。コピーを分散しても、これは防げません。防ぐ方法はレッスン9で見ます。",
  },
};

function Panel({ d, incident }: { d: DeploymentId; incident: Incident }) {
  const t = useT();
  const up = isUp(d, incident);
  const left = survivors(d, incident);
  const width = REGION_W * 2 + REGION_GAP;
  return (
    <div className={up ? "rp-panel up" : "rp-panel down"}>
      <div className="rp-panel-head">
        <strong>{t(NAME[d])}</strong>
        <motion.span key={String(up)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className={up ? "rp-badge up" : "rp-badge down"}>
          {up ? t({ en: "Up", ja: "稼働中" }) : t({ en: "Down", ja: "停止中" })}
        </motion.span>
        <span className="rp-panel-foot">{t({ en: `${left} of 3 copies running`, ja: `稼働中のコピー ${left}/3` })}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${TOP + ZONE.h + 12}`} className="rp-map" aria-hidden>
        {REGIONS.map((r, ri) => {
          const struck = incident === "region" && r === STRUCK_REGION;
          return (
            <g key={r}>
              <rect
                x={ri * (REGION_W + REGION_GAP)}
                y={2}
                width={REGION_W}
                height={TOP + ZONE.h + 6}
                rx={8}
                className={struck ? "rp-region struck" : "rp-region"}
              />
              <text x={ri * (REGION_W + REGION_GAP) + REGION_W / 2} y={15} textAnchor="middle" className="rp-region-label">
                {t({ en: `Region ${r}`, ja: `リージョン${r}` })}
              </text>
              {ZONE_LETTERS.map((l) => {
                const z = `${r}${l}` as ZoneId;
                const dark = (incident === "zone" && z === STRUCK_ZONE) || (incident === "region" && r === STRUCK_REGION);
                return (
                  <g key={z}>
                    <rect x={zoneX(z)} y={TOP} width={ZONE.w} height={ZONE.h} rx={5} className={dark ? "rp-zone dark" : "rp-zone"} />
                    <text x={zoneX(z) + ZONE.w / 2} y={TOP + 13} textAnchor="middle" className="rp-zone-label">
                      {z}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
        {PLACEMENT[d].map((z, i) => {
          const slot = PLACEMENT[d].slice(0, i).filter((y) => y === z).length;
          const cx = zoneX(z) + 8 + slot * 12;
          const cy = TOP + 33;
          const dead = hits(incident, z, i);
          return (
            <g key={i} className={dead ? "rp-dot dead" : "rp-dot"}>
              <motion.circle cx={cx} cy={cy} r={5} initial={false} animate={{ scale: dead ? 0.8 : 1 }} />
              {dead && <path d={`M${cx - 5} ${cy - 5}l10 10M${cx + 5} ${cy - 5}l-10 10`} className="rp-dot-x" />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ZoneMap() {
  const t = useT();
  const [incident, setIncident] = useState<Incident>("none");
  const a = percentText(SERVER_AVAILABILITY);
  return (
    <>
      <div className="rp-pills" role="radiogroup" aria-label={t({ en: "Event", ja: "出来事" })}>
        {INCIDENTS.map((i) => (
          <button key={i} type="button" role="radio" aria-checked={i === incident} className={i === incident ? "rp-pill on" : "rp-pill"} onClick={() => setIncident(i)}>
            {t(INCIDENT_TEXT[i])}
          </button>
        ))}
      </div>
      <div className="rp-panels">
        {DEPLOYMENTS.map((d) => (
          <Panel key={d} d={d} incident={incident} />
        ))}
      </div>
      <p className="rp-formula">
        <T
          en={
            <>
              Lesson 6's formula, with each copy {a} available: 1 − (1 − 0.99)³ = <strong>{percentText(promised("one-zone"))}</strong> for all three
              deployments. It counts copies. It does not know where they are.
            </>
          }
          ja={
            <>
              レッスン6の公式で、各コピーの可用性を{a}とすると、1 − (1 − 0.99)³ = <strong>{percentText(promised("one-zone"))}</strong>
              になり、3つの配置すべてで同じ値です。公式はコピーの数を数えるだけで、置き場所は見ていません。
            </>
          }
        />
      </p>
      <p className="rp-caption" aria-live="polite">
        {t(CAPTION[incident])}
      </p>
    </>
  );
}
