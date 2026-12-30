import { T, useT, type Bi } from "../../../i18n";

/** Chen and Stratton, December 2026: the change in each measure after firms adopted coding agents, in percent. */
const GAINS: readonly { id: string; name: Bi; percent: number }[] = [
  { id: "lines", name: { en: "Lines of code", ja: "コードの行数" }, percent: 44.0 },
  { id: "commits", name: { en: "Saved changes (commits)", ja: "保存した変更（コミット）" }, percent: 36.0 },
  { id: "opened", name: { en: "Pull requests opened", ja: "出したプルリクエスト" }, percent: 35.7 },
  { id: "merged", name: { en: "Pull requests merged", ja: "マージされたプルリクエスト" }, percent: 26.0 },
  { id: "resolved", name: { en: "Tasks finished", ja: "完了した課題" }, percent: 13.7 },
];

const SCALE = 50;

export function Gains() {
  const t = useT();
  return (
    <figure className="cmp-gains">
      <div className="cmp-gains-title">
        <T en="Growth after firms adopted coding agents" ja="会社がコーディングエージェントを導入したあとの増加率" />
      </div>
      <dl>
        {GAINS.map((g) => (
          <div key={g.id}>
            <dt>{t(g.name)}</dt>
            <dd>
              <span className="cmp-bar" style={{ width: `${(g.percent / SCALE) * 100}%` }} />
              <span className="cmp-bar-n">+{g.percent.toFixed(1)}%</span>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption>
        <T
          en="Measured by Chen and Stratton at 655 firms, version of December 16, 2026. The last bar is borderline significant, so the true effect may be close to zero."
          ja="ChenとStrattonが655社で測った結果です（2026年12月16日版）。いちばん下の棒は統計的にぎりぎり有意な値なので、本当の効果はゼロに近いかもしれません。"
        />
      </figcaption>
    </figure>
  );
}
