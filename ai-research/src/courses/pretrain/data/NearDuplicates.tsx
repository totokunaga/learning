import { useMemo, useState } from "react";
import { T, useLang, useT } from "../../../i18n";
import { Plot, Readout, Stats, percent, plural, toneColor } from "../../../components/viz";
import { SPECS } from "./crawl";
import { BANDS, bandsCaught, catchChance, HASHES, hashSeeds, jaccard, matches, ROWS, shingles, signature } from "./minhash";
import { PAGES } from "./pages";
import { PRESETS } from "./variants";


export function NearDuplicates() {
  const t = useT();
  const lang = useLang();
  const spec = SPECS[lang];
  const [pick, setPick] = useState<string>("words");
  const [own, setOwn] = useState<string | null>(null);
  const [seed, setSeed] = useState(1);
  const a = PAGES[0]!.text[lang];
  const b = own ?? PRESETS.find((p) => p.id === pick)!.text[lang];

  const { j, same, caught, sizes } = useMemo(() => {
    const [sa, sb] = [shingles(spec.units(a), spec.shingle), shingles(spec.units(b), spec.shingle)];
    const seeds = hashSeeds(seed);
    const same = matches(signature(sa, seeds), signature(sb, seeds));
    let shared = 0;
    for (const s of sa) if (sb.has(s)) shared++;
    return { j: jaccard(sa, sb), same, caught: bandsCaught(same), sizes: { a: sa.size, b: sb.size, shared } };
  }, [a, b, seed, spec]);
  const agree = same.filter(Boolean).length;
  const hit = caught.some(Boolean);
  const unit = t({ en: `${spec.shingle} words in a row`, ja: `${spec.shingle}文字の並び` });

  return (
    <div>
      <div className="viz-choice" role="radiogroup" aria-label={t({ en: "Second page", ja: "2つ目のページ" })}>
        <span className="viz-choice-label">
          <T en="Page B" ja="ページB" />
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={own === null && pick === p.id}
            className={own === null && pick === p.id ? "viz-pill on" : "viz-pill"}
            onClick={() => {
              setPick(p.id);
              setOwn(null);
            }}
          >
            {t(p.name)}
          </button>
        ))}
      </div>
      <div className="dc-pair">
        <div>
          <div className="dc-label">
            <T en="Page A, ocean-notes.example" ja="ページA（ocean-notes.example）" />
          </div>
          <p className="dc-fixed">{a}</p>
        </div>
        <label>
          <span className="dc-label">
            <T en="Page B. You can edit it." ja="ページB（書き換えられます）" />
          </span>
          <textarea className="dc-edit" value={b} rows={8} onChange={(e) => setOwn(e.target.value)} />
        </label>
      </div>
      <Stats
        items={[
          { name: { en: "Shingles in A, B, both", ja: "A、B、共通のシングル数" }, value: `${sizes.a}, ${sizes.b}, ${sizes.shared}` },
          { name: { en: "True Jaccard similarity", ja: "本当のJaccard係数" }, value: j.toFixed(2) },
          { name: { en: `Hashes that agree, of ${HASHES}`, ja: `${HASHES}個中、一致したハッシュ` }, value: `${agree} (${(agree / HASHES).toFixed(2)})` },
        ]}
      />
      <div className="dc-hash">
        <div>
          <div className="dc-label">
            <T en={`${BANDS} bands of ${ROWS} hashes. A full band means "duplicate".`} ja={`${ROWS}個ずつ${BANDS}組のハッシュ。1組でもすべて一致すれば「重複」です。`} />
          </div>
          <div className="dc-bands" role="img" aria-label={t({ en: `${agree} of ${HASHES} hashes agree, ${caught.filter(Boolean).length} full ${plural(caught.filter(Boolean).length, "band")}`, ja: `${HASHES}個中${agree}個が一致、すべて一致した組は${caught.filter(Boolean).length}組` })}>
            {caught.map((full, band) => (
              <div key={band} className={full ? "dc-band full" : "dc-band"}>
                {same.slice(band * ROWS, (band + 1) * ROWS).map((m, i) => (
                  <span key={i} className={m ? "dc-cell on" : "dc-cell"} />
                ))}
                <small>{full ? t({ en: "caught", ja: "検出" }) : ""}</small>
              </div>
            ))}
          </div>
          <div className="dc-key">
            <span>
              <i className="dc-cell on" /> <T en="same smallest hash" ja="最小ハッシュが一致" />
            </span>
            <span>
              <i className="dc-cell" /> <T en="different" ja="不一致" />
            </span>
          </div>
          <div className="controls">
            <button type="button" className="btn" onClick={() => setSeed(seed + 1)}>
              <T en="Draw new hash functions" ja="ハッシュ関数を引き直す" />
            </button>
          </div>
        </div>
        <Plot
          x={[0, 1]}
          y={[0, 1]}
          height={240}
          xLabel={{ en: "True Jaccard similarity", ja: "本当のJaccard係数" }}
          yLabel={{ en: "Chance of being caught", ja: "検出される確率" }}
          label={{ en: "The chance that a pair is caught, against its similarity", ja: "ペアが検出される確率と、類似度の関係" }}
          yFormat={percent}
          series={[{ id: "chance", name: { en: "chance of being caught", ja: "検出される確率" }, tone: 1, y: (x) => catchChance(x) }]}
        >
          {(f) => (
            <>
              <line className="viz-grid" x1={f.x(0.75)} x2={f.x(0.75)} y1={f.top} y2={f.bottom} strokeDasharray="4 4" />
              <text className="viz-tick" x={f.x(0.75) - 4} y={f.top + 12} textAnchor="end">
                0.75
              </text>
              <circle cx={f.x(j)} cy={f.y(catchChance(j))} r={7} style={{ fill: toneColor(2) }} />
              <text className="viz-tick" x={Math.min(f.x(j) + 11, f.right - 30)} y={Math.max(f.y(catchChance(j)) - 9, f.top + 26)} fontWeight={700}>
                A, B
              </text>
            </>
          )}
        </Plot>
      </div>
      <Readout>
        <T
          en={`A and B share ${percent(j)} of their shingles (groups of ${unit}). ${agree} of the ${HASHES} hash functions picked the same smallest shingle, an estimate of ${(agree / HASHES).toFixed(2)}. `}
          ja={`AとBは、シングル（${unit}）の${percent(j)}を共有しています。${HASHES}個のハッシュ関数のうち${agree}個が同じ最小のシングルを選んだので、推定値は${(agree / HASHES).toFixed(2)}です。`}
        />
        {hit ? (
          <T en="At least one band agrees in all 8 places, so the pipeline drops B as a copy of A. " ja="少なくとも1組で8個すべてが一致したので、パイプラインはBをAの写しとして削除します。" />
        ) : (
          <T en="No band agrees in all 8 places, so B stays in the data. " ja="8個すべてが一致した組がないので、Bはデータに残ります。" />
        )}
        <T
          en={`A pair this similar is caught ${percent(catchChance(j))} of the time.`}
          ja={`この類似度のペアが検出される確率は${percent(catchChance(j))}です。`}
        />
      </Readout>
    </div>
  );
}
