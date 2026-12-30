import { useMemo, useState } from "react";
import { T, useLang } from "../../../i18n";
import { Plot, Readout, Slider, Stats, percent, toneColor } from "../../../components/viz";
import { BOOK, pieces } from "../shared/corpus";
import { chance, countNGrams, perplexityOf } from "./ngram";

const ORDERS = [1, 2, 3, 4, 5, 6];
/** The model reads this share of the book and is tested on the rest. */
const READ = 0.85;
const CEILING = 1000;
const show = (v: number) => (v === Infinity ? "∞" : v < 10 ? v.toFixed(1) : String(Math.round(v)));

export function NewPages() {
  const lang = useLang();
  const [n, setN] = useState(4);
  const [smooth, setSmooth] = useState(false);
  const [tried, setTried] = useState<readonly string[]>([]);
  const { old, fresh } = useMemo(() => {
    const all = pieces[lang](BOOK[lang]);
    const cut = Math.floor(all.length * READ);
    return { old: all.slice(0, cut), fresh: all.slice(cut) };
  }, [lang]);
  /** Counted once for the longest order. Shorter orders read the same tables. */
  const full = useMemo(() => countNGrams(old, 6), [old]);
  const scores = useMemo(() => ORDERS.map((order) => ({ order, old: perplexityOf({ ...full, order }, old, smooth), fresh: perplexityOf({ ...full, order }, fresh, smooth) })), [full, old, fresh, smooth]);
  const now = scores[n - 1]!;
  const seen = scores.filter((s) => s.order === n || tried.includes(`${smooth}${s.order}`));
  const best = scores.reduce((a, b) => (b.fresh < a.fresh ? b : a));
  const all = seen.length === ORDERS.length;
  const visit = (order: number, s: boolean) => setTried([...new Set([...tried, `${smooth}${n}`, `${s}${order}`])]);

  const [from, to] = lang === "en" ? [4, 31] : [1, 30];
  const model = { ...full, order: n };
  const page = fresh.slice(from, to).map((word, i) => ({ word, p: chance(model, fresh.slice(Math.max(0, from + i - 6), from + i), word, smooth) }));
  const zeros = page.filter((w) => w.p === 0).length;

  return (
    <div>
      <Slider
        label={{ en: "n, the length of the word groups", ja: "n（単語のまとまりの長さ）" }}
        value={n}
        min={1}
        max={6}
        step={1}
        onChange={(v) => {
          visit(v, smooth);
          setN(v);
        }}
      />
      <label className="lm-check">
        <input
          type="checkbox"
          checked={smooth}
          onChange={(e) => {
            visit(n, e.target.checked);
            setSmooth(e.target.checked);
          }}
        />
        <T en="Smoothing: also ask the shorter contexts" ja="平滑化：短い文脈の答えも混ぜる" />
      </label>
      <p className="nl-cap">
        <T en="A page the model has not read, with the probability it gave each word" ja="モデルがまだ読んでいないページと、それぞれの単語に与えた確率" />
      </p>
      <div className="lm-page">
        {page.map((w, i) => (
          <span key={i} className={w.p === 0 ? "lm-score zero" : "lm-score"}>
            <b>{w.word}</b>
            <span className="lm-meter" aria-hidden>
              <span style={{ width: `${Math.max(w.p > 0 ? 4 : 0, Math.sqrt(w.p) * 100)}%` }} />
            </span>
            <small>{w.p === 0 ? "0" : w.p < 0.001 ? "<0.1%" : percent(w.p, w.p < 0.1 ? 1 : 0)}</small>
          </span>
        ))}
      </div>
      <div className="nl-two lm-gap">
        <div>
          <Plot
            x={[0.6, 6.4]}
            y={[1, CEILING]}
            yScale="log"
            height={250}
            maxWidth={460}
            xLabel={{ en: "n", ja: "n" }}
            yLabel={{ en: "perplexity", ja: "パープレキシティ" }}
            label={{ en: "Perplexity on the pages it has read and on new pages, for each n you tried", ja: "読んだページと新しいページのパープレキシティ（試したnごと）" }}
            xFormat={(v) => (Number.isInteger(v) ? String(v) : "")}
          >
            {(f) =>
              seen.flatMap((s) =>
                (["old", "fresh"] as const).map((k) => {
                  const inf = s[k] === Infinity;
                  const y = f.y(inf ? CEILING * 0.8 : Math.max(1, s[k]));
                  return (
                    <g key={`${s.order}${k}`} style={{ fill: toneColor(k === "old" ? 1 : 2), stroke: s.order === n ? "var(--text)" : "none" }} strokeWidth={2}>
                      {inf ? (
                        <text x={f.x(s.order)} y={y + 6} textAnchor="middle" fontSize={20} fontWeight={800} style={{ fill: toneColor(2), stroke: "none" }}>
                          ∞
                        </text>
                      ) : k === "old" ? (
                        <circle cx={f.x(s.order)} cy={y} r={6.5} />
                      ) : (
                        <rect x={f.x(s.order) - 6} y={y - 6} width={12} height={12} rx={2} />
                      )}
                    </g>
                  );
                }),
              )
            }
          </Plot>
          <div className="nl-key">
            <span>
              <svg width={14} height={14} style={{ fill: toneColor(1) }} aria-hidden>
                <circle cx={7} cy={7} r={6} />
              </svg>
              <T en="pages it has read" ja="読んだページ" />
            </span>
            <span>
              <svg width={14} height={14} style={{ fill: toneColor(2) }} aria-hidden>
                <rect x={1} y={1} width={12} height={12} rx={2} />
              </svg>
              <T en="new pages" ja="新しいページ" />
            </span>
          </div>
        </div>
        <Stats
          items={[
            { name: { en: "perplexity, pages it has read", ja: "パープレキシティ（読んだページ）" }, value: show(now.old) },
            { name: { en: "perplexity, new pages", ja: "パープレキシティ（新しいページ）" }, value: show(now.fresh) },
          ]}
        />
      </div>
      <Readout>
        {!smooth ? (
          <T
            en={`${zeros} of these ${page.length} words got a probability of 0, because the part of the book it read never had them after this context. One 0 makes the whole text impossible, so the perplexity is infinite. Turn on smoothing.`}
            ja={`この${page.length}語のうち${zeros}語の確率が0になりました。これまでに読んだ部分に、この並びがなかったからです。0が1つでもあると、文章全体の確率も0になり、パープレキシティは無限大になります。平滑化を使ってみましょう。`}
          />
        ) : all ? (
          <T
            en={`The best n for new pages is ${best.order}. With a larger n the model knows its own pages almost by heart, ${show(scores[5]!.old)}, but gets worse on new ones. That is overfitting. On new pages it is as unsure as if it chose among ${show(best.fresh)} equally likely words.`}
            ja={`新しいページでいちばん成績がよいのは、n = ${best.order}でした。nを大きくすると、読んだページはほぼ丸暗記できます（${show(scores[5]!.old)}）。しかし、新しいページでは悪くなります。これが過学習です。モデルは新しいページで、${show(best.fresh)}語の中から同じ確率で1つを選ぶのと同じくらい迷っています。`}
          />
        ) : (
          <T
            en={`No more zeros. On new pages, the model is as unsure as if it chose among ${show(now.fresh)} equally likely words. Try every n and find the lowest square.`}
            ja={`0がなくなりました。モデルは新しいページで、${show(now.fresh)}語の中から同じ確率で1つを選ぶのと同じくらい迷っています。すべてのnを試して、いちばん低い四角を見つけましょう。`}
          />
        )}
      </Readout>
    </div>
  );
}
