import { useMemo, useState } from "react";
import { T, type Bi } from "../../../i18n";
import { Bars, Readout, Slider, Stats } from "../../../components/viz";
import { range } from "../../../lib/math";
import { averages, randomAttention } from "./attend";

const SIZES = [2, 4, 16, 64, 256, 1024];
const KEYS = 6;

export function ScaleStage() {
  const [at, setAt] = useState(0);
  const [seed, setSeed] = useState(1);
  const d = SIZES[at]!;
  const now = useMemo(() => randomAttention(d, KEYS, seed), [d, seed]);
  const usual = useMemo(() => averages(d, KEYS), [d]);
  const bars = (p: readonly number[], tone: 1 | 2) => range(KEYS).map((i) => ({ id: String(i), name: { en: `key ${i + 1}`, ja: `キー${i + 1}` } satisfies Bi, value: p[i]!, tone }));

  return (
    <div>
      <Slider label={{ en: "d, the size of the queries and keys", ja: "d（クエリとキーの次元数）" }} value={at} min={0} max={SIZES.length - 1} step={1} format={(v) => String(SIZES[v])} onChange={setAt} />
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setSeed(seed + 1)}>
          <T en="Draw a new query and new keys" ja="クエリとキーを引き直す" />
        </button>
      </div>
      <div className="nl-two at-gap">
        <div>
          <p className="nl-cap">
            <T en="softmax of the raw scores" ja="そのままのスコアをソフトマックスに入れる" />
          </p>
          <Bars bars={bars(now.plain, 2)} max={1} format={(v) => v.toFixed(2)} />
        </div>
        <div>
          <p className="nl-cap">
            <T en="softmax of the scores divided by √d" ja="√dで割ってからソフトマックスに入れる" />
          </p>
          <Bars bars={bars(now.scaled, 1)} max={1} format={(v) => v.toFixed(2)} />
        </div>
      </div>
      <p className="nl-cap at-gap">
        <T en="Averages over 200 random draws" ja="ランダムに200回引いたときの平均" />
      </p>
      <Stats
        items={[
          { name: { en: "usual size of a raw score", ja: "割る前のスコアのふつうの大きさ" }, value: usual.spread.toFixed(1) },
          { name: { en: "largest weight, raw", ja: "いちばん大きい重み（割らない）" }, value: usual.top.plain.toFixed(2) },
          { name: { en: "largest weight, divided", ja: "いちばん大きい重み（割る）" }, value: usual.top.scaled.toFixed(2) },
          { name: { en: "room to learn, raw", ja: "学習の余地（割らない）" }, value: usual.free.plain.toFixed(2) },
          { name: { en: "room to learn, divided", ja: "学習の余地（割る）" }, value: usual.free.scaled.toFixed(2) },
        ]}
      />
      <Readout>
        {d <= 4 ? (
          <T en="With small vectors the two sides look alike. Make d larger." ja="ベクトルの次元が小さいうちは、左右はよく似ています。dを大きくしてみましょう。" />
        ) : d <= 64 ? (
          <T
            en={`The raw scores now have a usual size of ${usual.spread.toFixed(0)}, close to √${d} = ${Math.sqrt(d)}. Softmax turns such gaps into one winner, although all the keys are random.`}
            ja={`割る前のスコアのふつうの大きさは${usual.spread.toFixed(0)}で、√${d} = ${Math.sqrt(d)}に近くなりました。キーはすべてランダムなのに、これだけ差が開くと、ソフトマックスは1つだけを勝たせてしまいます。`}
          />
        ) : (
          <T
            en={`On the raw side one key takes ${Math.round(usual.top.plain * 100)}% on average, by pure luck. A small change of the scores hardly moves the weights now, so the room to learn is about ${Math.round(usual.free.scaled / usual.free.plain)} times smaller. Divided by √d, the weights behave the same for every d.`}
            ja={`割らないほうでは、ただの偶然で、1つのキーが平均${Math.round(usual.top.plain * 100)}%を取ってしまいます。スコアが少し変わっても重みはもうほとんど動かず、学習の余地は約${Math.round(usual.free.scaled / usual.free.plain)}分の1になりました。√dで割れば、dがいくつでも、重みの様子は変わりません。`}
          />
        )}
      </Readout>
    </div>
  );
}
