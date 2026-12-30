import { useMemo, useRef, useState } from "react";
import { mean, range, rng } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Readout, Stats } from "../../../components/viz";
import { NEW_PICTURES, name, oneOfEach, score, trainContrast, type Compare, type Ignore, type Weights } from "./contrast";
import { Pixels, SHAPE_NAME, SHAPE_SIGN } from "./Picture";

const TRAINED: Readonly<Record<Ignore, Bi>> = {
  light: { en: "New backgrounds", ja: "背景が違うペア" },
  shape: { en: "New shapes", ja: "形が違うペア" },
};
const BY: Readonly<Record<Compare, Bi>> = {
  pixels: { en: "Compare raw pixels", ja: "画素をそのまま比べる" },
  representation: { en: "Compare learned representations", ja: "学習した表現を比べる" },
};

function Grid({ by, labeled, w, onToggle }: { by: Compare; labeled: readonly number[]; w: Weights; onToggle: (i: number) => void }) {
  const t = useT();
  const names = name(labeled, by, w);
  return (
    <div>
      <div className="ssl-head">{t(BY[by])}</div>
      <div className="ssl-grid">
        {NEW_PICTURES.map((p, i) => {
          const given = labeled.includes(i);
          const guess = names[i]!;
          const wrong = !given && guess !== null && guess !== p.shape;
          return (
            <button
              key={i}
              type="button"
              className={given ? "ssl-tile given" : wrong ? "ssl-tile wrong" : "ssl-tile"}
              aria-pressed={given}
              aria-label={t({ en: `Label this ${SHAPE_NAME[p.shape].en}`, ja: `この${SHAPE_NAME[p.shape].ja}にラベルをつける` })}
              onClick={() => onToggle(i)}
            >
              <svg width={34} height={34} viewBox="-17 -17 34 34" aria-hidden>
                <Pixels picture={p} size={32} />
              </svg>
              <span>
                {guess === null ? "–" : SHAPE_SIGN[guess]}
                {given ? " 🏷️" : wrong ? " ✗" : guess && " ✓"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FewLabels() {
  const rand = useRef(rng(5));
  const [ignore, setIgnore] = useState<Ignore>("light");
  const [labeled, setLabeled] = useState<readonly number[]>([1, 7, 8, 14]);
  const w = useMemo(() => trainContrast(ignore).at(-1)!.w, [ignore]);
  /** The same 300 random picks for both columns. */
  const typical = useMemo(() => {
    const draw = rng(1);
    const picks = range(300).map(() => oneOfEach(draw));
    return { pixels: mean(picks.map((p) => score(p, "pixels", w))), representation: mean(picks.map((p) => score(p, "representation", w))) };
  }, [w]);

  const left = NEW_PICTURES.length - labeled.length;
  const right = { pixels: score(labeled, "pixels", w), representation: score(labeled, "representation", w) };
  const toggle = (i: number) => setLabeled(labeled.includes(i) ? labeled.filter((j) => j !== i) : [...labeled, i]);

  return (
    <div>
      <Choice label={{ en: "Pairs used in training", ja: "学習に使ったペア" }} options={TRAINED} value={ignore} onChange={setIgnore} />
      <div className="ssl-pair ssl-grids">
        <Grid by="pixels" labeled={labeled} w={w} onToggle={toggle} />
        <Grid by="representation" labeled={labeled} w={w} onToggle={toggle} />
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setLabeled(oneOfEach(rand.current))}>
          <T en="Label one of each shape at random" ja="形ごとに1枚、ランダムにラベルをつける" />
        </button>
        <button type="button" className="btn" disabled={labeled.length === 0} onClick={() => setLabeled([])}>
          <T en="Remove all labels" ja="ラベルをすべて外す" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Labels you gave", ja: "つけたラベル" }, value: labeled.length },
          { name: { en: "Right, from raw pixels", ja: "正解（画素をそのまま比べる）" }, value: `${right.pixels} / ${left}` },
          { name: { en: "Right, from representations", ja: "正解（学習した表現を比べる）" }, value: `${right.representation} / ${left}` },
        ]}
      />
      <Readout>
        {labeled.length === 0 ? (
          <T en="With no labels, the model cannot name anything. Click a picture to label it." ja="ラベルが1つもないので、モデルはどの画像にも名前をつけられません。画像をクリックして、ラベルをつけましょう。" />
        ) : (
          <T
            en={`Each picture without a label takes the name of the closest labeled picture. Over 300 random picks of one label per shape, raw pixels get ${typical.pixels.toFixed(1)} of 12 right on average, and these representations get ${typical.representation.toFixed(1)}.`}
            ja={`ラベルのない画像には、いちばん近いラベルつきの画像と同じ名前をつけています。形ごとに1枚ずつランダムに選ぶことを300回試すと、12枚のうちの正解は、画素の比較で平均${typical.pixels.toFixed(1)}枚、この表現の比較で平均${typical.representation.toFixed(1)}枚です。`}
          />
        )}
        {ignore === "shape" && labeled.length > 0 && (
          <T
            en=" This representation threw the shape away, so it is worse than having none."
            ja="この表現は形の情報を捨てているため、使わないほうがよい結果になります。"
          />
        )}
      </Readout>
    </div>
  );
}
