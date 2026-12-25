import { useState } from "react";
import { T } from "../../../i18n";
import { EventAtlas } from "../../../components/EventAtlas";
import { Stage } from "../../../components/ui";
import { EUROPE, MEDITERRANEAN } from "../../../geo/views";
import { EGYPT, ITALY } from "./campaignStops";

type Campaign = "italy" | "egypt";

export function Campaigns() {
  const [campaign, setCampaign] = useState<Campaign>("italy");
  return (
    <Stage
      title={{ en: "Bonaparte's campaigns, 1796–1799", ja: "ボナパルトの遠征（1796〜1799年）" }}
      hint={{ en: "Pick a campaign, then press play or step through it. Each card says why the fighting was there.", ja: "遠征を選び、再生するか1つずつ進めてみましょう。カードには、なぜそこで戦ったのかが書いてあります。" }}
    >
      <div className="th-toggle" role="radiogroup">
        <button type="button" role="radio" aria-checked={campaign === "italy"} className={campaign === "italy" ? "btn primary" : "btn"} onClick={() => setCampaign("italy")}>
          <T en="Italy, 1796–1797" ja="イタリア（1796〜1797年）" />
        </button>
        <button type="button" role="radio" aria-checked={campaign === "egypt"} className={campaign === "egypt" ? "btn primary" : "btn"} onClick={() => setCampaign("egypt")}>
          <T en="Egypt and Syria, 1798–1799" ja="エジプトとシリア（1798〜1799年）" />
        </button>
      </div>
      {campaign === "italy" ? (
        <EventAtlas key="italy" view={EUROPE} label={{ en: "Map of Bonaparte's Italian campaign", ja: "ボナパルトのイタリア遠征の地図" }} events={ITALY} />
      ) : (
        <EventAtlas key="egypt" view={MEDITERRANEAN} label={{ en: "Map of the expedition to Egypt and Syria", ja: "エジプト・シリア遠征の地図" }} events={EGYPT} />
      )}
    </Stage>
  );
}
