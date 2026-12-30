import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Slider, Stats, percent, plural, toneColor } from "../../../components/viz";
import { ESSAYS, count, essays, lean, posterior, slots } from "./bayes";
import "./Lesson.css";

type ViewId = "mixed" | "sorted";
const VIEWS: Readonly<Record<ViewId, Bi>> = {
  mixed: { en: "All 400 mixed together", ja: "400本すべてを混ぜて表示" },
  sorted: { en: "Sort by flag", ja: "フラグの有無で分ける" },
};

export function FlaggedEssays() {
  const t = useT();
  const [view, setView] = useState<ViewId>("mixed");
  const [share, setShare] = useState(0.05);
  const [catches, setCatches] = useState(0.9);
  const [falseAlarms, setFalseAlarms] = useState(0.1);
  const detector = useMemo(() => ({ share, catches, falseAlarms }), [share, catches, falseAlarms]);
  const list = useMemo(() => essays(detector), [detector]);
  const places = useMemo(() => slots(list, view === "sorted"), [list, view]);
  const c = count(detector);
  const flagged = c.aiFlagged + c.humanFlagged;
  const p = posterior(detector);
  const open = view === "sorted";

  return (
    <div>
      <Choice label={{ en: "Show", ja: "表示" }} options={VIEWS} value={view} onChange={setView} />
      <Canvas height={376} maxWidth={760} label={{ en: "400 essays, some written by AI, some flagged", ja: "400本の作文。一部はAIが書いたもので、一部にはフラグが付いている" }}>
        {({ w, narrow }) => {
          const half = (w - 16) / 2;
          /** Mixed essays share one large block. Sorted ones go into two boxes with smaller marks. */
          const [allCols, allPitch] = narrow ? [20, (w - 16) / 20] : [32, Math.min(23, (w - 16) / 32)];
          const boxPitch = narrow ? 11.6 : 16;
          const block = {
            all: { left: (w - allCols * allPitch) / 2, top: (376 - (ESSAYS / allCols) * allPitch) / 2, cols: allCols, pitch: allPitch },
            flagged: { left: 8, top: 40, cols: Math.floor((half - 14) / boxPitch), pitch: boxPitch },
            passed: { left: half + 24, top: 40, cols: Math.floor((half - 14) / boxPitch), pitch: boxPitch },
          };
          return (
            <>
              {open && (
                <>
                  <rect className="prob-box on" x={1} y={30} width={half} height={345} rx={10} />
                  <rect className="prob-box" x={half + 15} y={30} width={half} height={345} rx={10} />
                  <text x={half / 2} y={18} textAnchor="middle" fontWeight={700}>
                    {t({ en: `Flagged: ${flagged}`, ja: `フラグあり：${flagged}本` })}
                  </text>
                  <text x={half * 1.5 + 15} y={18} textAnchor="middle" fontWeight={700}>
                    {t({ en: `Not flagged: ${ESSAYS - flagged}`, ja: `フラグなし：${ESSAYS - flagged}本` })}
                  </text>
                </>
              )}
              {list.map((e, i) => {
                const { group, index } = places[i]!;
                const b = block[group];
                const size = b.pitch * 0.62;
                const x = b.left + (index % b.cols) * b.pitch + (b.pitch - size) / 2;
                const y = b.top + Math.floor(index / b.cols) * b.pitch;
                return (
                  <g key={e.id} style={{ fill: toneColor(e.ai ? 2 : 1), stroke: e.flagged ? "var(--text)" : "none" }}>
                    <motion.rect
                      initial={false}
                      animate={{ x, y, width: size, height: size, rx: e.ai ? 1 : size / 2 }}
                      transition={{ duration: 0.7, ease: "easeInOut", delay: open ? (e.id % 20) * 0.012 : 0 }}
                      strokeWidth={1.8}
                    />
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
      <div className="prob-key">
        <span>
          <i className="ai" /> {t({ en: "Written by AI", ja: "AIが書いた作文" })}
        </span>
        <span>
          <i className="human" /> {t({ en: "Written by a person", ja: "人が書いた作文" })}
        </span>
        <span>
          <i className="human flag" /> {t({ en: "With an outline: flagged", ja: "ふち取り付き：フラグあり" })}
        </span>
      </div>
      <div className="controls">
        <Slider label={{ en: "Essays written by AI", ja: "AIが書いた割合" }} min={0.01} max={0.5} step={0.01} value={share} format={percent} onChange={setShare} />
        <Slider label={{ en: "AI essays the detector flags", ja: "AIの作文にフラグが付く割合" }} min={0.5} max={1} step={0.05} value={catches} format={percent} onChange={setCatches} />
        <Slider label={{ en: "Human essays it flags by mistake", ja: "人の作文に誤ってフラグが付く割合" }} min={0} max={0.3} step={0.01} value={falseAlarms} format={percent} onChange={setFalseAlarms} />
      </div>
      <Stats
        items={[
          { name: { en: "P(flag | AI)", ja: "P(フラグ | AI)" }, value: percent(catches) },
          { name: { en: "P(AI | flag)", ja: "P(AI | フラグ)" }, value: open ? (p === null ? "–" : percent(p)) : "?" },
        ]}
      />
      <Readout>
        {!open ? (
          <T
            en="Pick one flagged essay at random. How likely is it that AI wrote it? Guess, then sort the essays."
            ja="フラグの付いた作文から、1本をランダムに選びます。それがAIの書いたものである確率は、どれくらいでしょうか？予想してから、作文を分けてみましょう。"
          />
        ) : p === null ? (
          <T en="Nothing is flagged, so there is no flagged essay to ask about." ja="フラグの付いた作文が1本もないので、この確率は求められません。" />
        ) : (
          <T
            en={`${c.aiFlagged} of the ${flagged} flagged ${plural(flagged, "essay")} ${plural(c.aiFlagged, "is", "are")} by AI and ${c.humanFlagged} ${plural(c.humanFlagged, "is", "are")} by people. ${
              {
                human: "So a flagged essay is more likely to be human. Human essays outnumber AI ones, so even though a smaller share of them is flagged, they add up to more flags.",
                even: "So in this pile, a flagged essay is as likely to be human as AI.",
                ai: "So a flagged essay is probably by AI.",
              }[lean(c)]
            }`}
            ja={`フラグの付いた${flagged}本のうち、AIの作文は${c.aiFlagged}本、人の作文は${c.humanFlagged}本です。${
              {
                human: "つまり、フラグが付いていても、人が書いた可能性のほうが高いのです。人の作文はAIの作文より数が多いので、フラグが付く割合は小さくても、合わせるとフラグの数が多くなってしまいます。",
                even: "つまり、この400本の中では、フラグが付いた作文が人のものである可能性とAIのものである可能性は同じです。",
                ai: "つまり、フラグが付いた作文は、おそらくAIが書いたものです。",
              }[lean(c)]
            }`}
          />
        )}
      </Readout>
    </div>
  );
}
