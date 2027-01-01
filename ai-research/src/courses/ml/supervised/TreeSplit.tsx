import { useState, type ReactNode } from "react";
import { clamp } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, plural, toneColor, twoDecimals, type Frame } from "../../../components/viz";
import { Mark, MarkLegend } from "../shared/marks";
import { DATASETS, DOMAIN, type Flower, type Label } from "./classifier";
import { ask, best, guess, leaves, mistakes, seed, sides, tally, worst, wrong, type Axis, type Box, type Leaf, type Node, type Question } from "./tree";
import "./Lesson.css";

const KIND = {
  0: { shape: "circle", tone: 1, name: { en: "Versicolor", ja: "Versicolor" } },
  1: { shape: "triangle", tone: 2, name: { en: "Virginica", ja: "Virginica" } },
} as const satisfies Record<Label, unknown>;

type DataId = "island" | "iris";
const DATA: Readonly<Record<DataId, Bi>> = {
  island: { en: "Made-up island", ja: "架空の島" },
  iris: { en: "100 real flowers", ja: "本物の花100本" },
};
const AXES: Readonly<Record<"0" | "1", Bi>> = {
  "0": { en: "Petal length", ja: "花びらの長さ" },
  "1": { en: "Petal width", ja: "花びらの幅" },
};
const BOX: Box = [DOMAIN.x, DOMAIN.y];
const letter = (i: number) => String.fromCharCode(65 + i);
const cm = (v: number) => `${twoDecimals(v)} cm`;
const middle = (leaf: Leaf, axis: Axis) => (leaf.box[axis][0] + leaf.box[axis][1]) / 2;

/** "Is the petal length below 4.41 cm?" */
const asked = (q: Question): Bi => ({
  en: `${AXES[String(q.axis) as "0" | "1"].en} below ${cm(q.at)}?`,
  ja: `${AXES[String(q.axis) as "0" | "1"].ja}は${cm(q.at)}未満か？`,
});

/** The questions as an outline, with each leaf named by its letter. */
function Outline({ node, names, data }: { node: Node; names: ReadonlyMap<string, string>; data: readonly Flower[] }): ReactNode {
  const t = useT();
  if (node.kind === "leaf") {
    const [a, b] = tally(node.rows, data);
    const g = guess(node.rows, data);
    return (
      <span className={g === null ? "sup-leaf" : `sup-leaf tone-${KIND[g].tone}`}>
        {t({
          en: `${names.get(node.id)}: ${g === null ? "a tie" : KIND[g].name.en} (${a} versicolor, ${b} virginica)`,
          ja: `${names.get(node.id)}：${g === null ? "同数" : KIND[g].name.ja}（versicolor ${a}本、virginica ${b}本）`,
        })}
      </span>
    );
  }
  return (
    <>
      <span className="sup-q">{t(asked(node.q))}</span>
      <ul>
        <li>
          <b>{t({ en: "yes", ja: "はい" })}</b> <Outline node={node.yes} names={names} data={data} />
        </li>
        <li>
          <b>{t({ en: "no", ja: "いいえ" })}</b> <Outline node={node.no} names={names} data={data} />
        </li>
      </ul>
    </>
  );
}

function Regions({ f, tree, data, pick, onPick, names }: { f: Frame; tree: Node; data: readonly Flower[]; pick: string; onPick: (id: string) => void; names: ReadonlyMap<string, string> }) {
  const t = useT();
  return (
    <>
      {leaves(tree).map((l) => {
        const [x0, x1] = [f.x(l.box[0][0]), f.x(l.box[0][1])];
        const [y0, y1] = [f.y(l.box[1][1]), f.y(l.box[1][0])];
        const g = guess(l.rows, data);
        const [a, b] = tally(l.rows, data);
        const on = l.id === pick;
        const fits = x1 - x0 > 22 && y1 - y0 > 20;
        return (
          <g key={l.id}>
            <rect
              className="sup-region"
              x={x0}
              y={y0}
              width={x1 - x0}
              height={y1 - y0}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={t({ en: `Region ${names.get(l.id)}: ${a} versicolor, ${b} virginica`, ja: `領域${names.get(l.id)}：versicolor ${a}本、virginica ${b}本` })}
              onClick={() => onPick(l.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onPick(l.id);
                }
              }}
              style={{ fill: g === null ? "var(--muted)" : toneColor(KIND[g].tone), fillOpacity: g === null ? 0.06 : 0.14, stroke: on ? "var(--text)" : "var(--line)" }}
              strokeWidth={on ? 2.5 : 1}
            />
            {fits && (
              <text className="viz-tick sup-name" x={x0 + 7} y={y0 + 15} pointerEvents="none" fontWeight={700}>
                {names.get(l.id)}
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}

export function TreeSplit() {
  const t = useT();
  const [id, setId] = useState<DataId>("island");
  const data = DATASETS[id];
  const [tree, setTree] = useState<Node>(() => seed(data, BOX));
  const [pick, setPick] = useState("");
  const [axis, setAxis] = useState<Axis>(0);
  const [at, setAt] = useState(() => middle(leaves(seed(data, BOX))[0]!, 0));
  const [chosen, setChosen] = useState(false);

  const all = leaves(tree);
  const names = new Map(all.map((l, i) => [l.id, letter(i)]));
  const leaf = all.find((l) => l.id === pick) ?? all[0]!;
  const q: Question = { axis, at };
  const [yes, no] = sides(leaf.rows, data, q);
  const before = wrong(leaf.rows, data);
  const after = wrong(yes, data) + wrong(no, data);
  const total = mistakes(tree, data);
  const questions = all.length - 1;
  const span = leaf.box[axis];
  const name = names.get(leaf.id)!;
  const [a, b] = tally(leaf.rows, data);
  const stuck = before > 0 && best(leaf.rows, data) === null;

  const focus = (next: Node, keepAxis: Axis) => {
    const w = worst(next, data);
    setPick(w.id);
    setAt(middle(w, keepAxis));
    setChosen(false);
  };
  const restart = (d: DataId) => {
    const fresh = seed(DATASETS[d], BOX);
    setId(d);
    setTree(fresh);
    setAxis(0);
    focus(fresh, 0);
  };

  return (
    <div>
      <Choice label={{ en: "Data", ja: "データ" }} options={DATA} value={id} onChange={restart} />
      <div className="sup-tree">
        <div>
          <Plot
            x={DOMAIN.x}
            y={DOMAIN.y}
            height={340}
            maxWidth={620}
            xLabel={{ en: "Petal length (cm)", ja: "花びらの長さ（cm）" }}
            yLabel={{ en: "Petal width (cm)", ja: "花びらの幅（cm）" }}
            label={{ en: "Flowers of two kinds, the regions the questions make, and the cut you are trying", ja: "2種類の花と、質問で分けた領域と、試している切れ目" }}
          >
            {(f) => {
              const [x0, x1] = [f.x(leaf.box[0][0]), f.x(leaf.box[0][1])];
              const [y0, y1] = [f.y(leaf.box[1][1]), f.y(leaf.box[1][0])];
              return (
                <>
                  <Regions
                    f={f}
                    tree={tree}
                    data={data}
                    pick={leaf.id}
                    names={names}
                    onPick={(p) => {
                      setPick(p);
                      setAt(middle(all.find((l) => l.id === p)!, axis));
                      setChosen(false);
                    }}
                  />
                  {data.map((d, i) => (
                    <Mark key={i} x={f.x(d.at[0])} y={f.y(d.at[1])} shape={KIND[d.label].shape} tone={KIND[d.label].tone} />
                  ))}
                  {before > 0 && (
                    <g style={{ stroke: toneColor(3) }} pointerEvents="none">
                      {axis === 0 ? (
                        <line x1={f.x(at)} x2={f.x(at)} y1={y0} y2={y1} strokeWidth={3} strokeDasharray="7 5" />
                      ) : (
                        <line x1={x0} x2={x1} y1={f.y(at)} y2={f.y(at)} strokeWidth={3} strokeDasharray="7 5" />
                      )}
                    </g>
                  )}
                </>
              );
            }}
          </Plot>
          <MarkLegend items={[KIND[0], KIND[1]]} />
        </div>
        <div className="sup-outline" aria-label={t({ en: "The questions so far", ja: "ここまでの質問" })}>
          <div className="sup-outline-title">{t({ en: "The tree so far", ja: "ここまでの木" })}</div>
          <Outline node={tree} names={names} data={data} />
        </div>
      </div>
      <div className="controls">
        <Choice
          label={{ en: `Question for region ${name}`, ja: `領域${name}への質問` }}
          options={AXES}
          value={String(axis) as "0" | "1"}
          onChange={(v) => {
            const next = Number(v) as Axis;
            setAxis(next);
            setAt(middle(leaf, next));
            setChosen(false);
          }}
        />
      </div>
      <div className="controls">
        <Slider
          label={{ en: "Cut at", ja: "切れ目" }}
          min={span[0]}
          max={span[1]}
          step={0.05}
          value={clamp(at, span[0], span[1])}
          format={cm}
          onChange={(v) => {
            setAt(v);
            setChosen(false);
          }}
        />
        <button
          type="button"
          className="btn"
          disabled={before === 0}
          onClick={() => {
            const pickQ = best(leaf.rows, data);
            if (!pickQ) return;
            setAxis(pickQ.axis);
            setAt(pickQ.at);
            setChosen(true);
          }}
        >
          <T en="Let the computer choose" ja="コンピュータに選ばせる" />
        </button>
        <button
          type="button"
          className="btn primary"
          disabled={before === 0 || yes.length === 0 || no.length === 0}
          onClick={() => {
            const next = ask(tree, leaf.id, q, data);
            setTree(next);
            focus(next, axis);
          }}
        >
          <T en="Ask this question" ja="この質問をする" />
        </button>
        <button type="button" className="btn" disabled={questions === 0} onClick={() => restart(id)}>
          <T en="Start over" ja="最初からやり直す" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "Questions asked", ja: "した質問の数" }, value: questions },
          { name: { en: "Flowers in the wrong region", ja: "間違った領域にある花" }, value: `${total} / ${data.length}` },
          { name: { en: "After this question", ja: "この質問をしたあと" }, value: before === 0 || !yes.length || !no.length ? "–" : `${total - before + after} / ${data.length}` },
        ]}
      />
      <Readout>
        {total === 0 ? (
          <T
            en={`Every flower now sits in a region of its own kind, after ${questions} ${plural(questions, "question")}. ${id === "island" ? "No straight line could do that on the island." : ""}`}
            ja={`${questions}回の質問で、どの花も自分と同じ種類の領域に入りました。${id === "island" ? "架空の島では、まっすぐな線1本ではこうはできません。" : ""}`}
          />
        ) : before === 0 ? (
          <T
            en={`Region ${name} holds only one kind, so it needs no more questions. Click a region that still has flowers of both kinds.`}
            ja={`領域${name}には1種類の花しかないので、これ以上の質問はいりません。2種類の花が混ざっている領域をクリックしましょう。`}
          />
        ) : stuck ? (
          <T
            en={`The flowers in region ${name} sit on the very same spot but are of different kinds. No question about these two features can tell them apart.`}
            ja={`領域${name}の花は、まったく同じ位置にあるのに種類が違います。この2つの特徴量についての質問では、区別できません。`}
          />
        ) : yes.length === 0 || no.length === 0 ? (
          <T
            en={`This cut leaves one side of region ${name} empty, so it tells the flowers apart not at all. Move it in among them.`}
            ja={`この切れ目では、領域${name}の片側に花が1本もないので、何も区別できません。花のあいだへ動かしましょう。`}
          />
        ) : (
          <>
            {chosen && (
              <T
                en="The computer tried a cut between every pair of neighboring flowers, on both features, and kept the one with the fewest mistakes. "
                ja="コンピュータは、両方の特徴量について、隣り合う花のあいだにすべて切れ目を入れてみて、間違いがもっとも少ないものを選びました。"
              />
            )}
            {a === b ? (
              <T
                en={`Region ${name} holds ${a} of each kind, so whichever kind it guesses, it gets ${before} wrong. `}
                ja={`領域${name}には、どちらの種類も${a}本ずつあるので、どちらと答えても${before}本を間違えます。`}
              />
            ) : (
              <T
                en={`Region ${name} holds ${a} versicolor and ${b} virginica, so guessing its larger kind gets ${before} wrong. `}
                ja={`領域${name}にはversicolorが${a}本、virginicaが${b}本あるので、多いほうの種類だと答えると${before}本を間違えます。`}
              />
            )}
            <T
              en={`This question sends ${yes.length} to yes and ${no.length} to no, and each side guesses its own larger kind. Then region ${name} would get ${after} wrong${after < before ? "." : ", which is no better."}`}
              ja={`この質問では、${yes.length}本が「はい」に、${no.length}本が「いいえ」に進み、それぞれの側が自分の多いほうの種類を答えます。すると、領域${name}で間違える花は${after}本${after < before ? "になります。" : "で、よくなりません。"}`}
            />
          </>
        )}
      </Readout>
    </div>
  );
}
