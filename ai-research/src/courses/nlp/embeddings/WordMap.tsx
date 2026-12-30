import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Bars, Canvas, Choice, PlayerControls, Readout, toneColor, usePlayer, type Tone } from "../../../components/viz";
import { spread, textWidth } from "../shared/spread";
import { GROUPS, NEW_WORD, newSentences, NOUNS, sentences, type Group, type Life } from "./sentences";
import { dropCommon, nearest, trainSkipGram } from "./skipgram";

const LIVES: Readonly<Record<Life, Bi>> = {
  none: { en: "no sentences", ja: "どの文にも入れない" },
  animal: { en: "animal sentences", ja: "動物の文" },
  food: { en: "food sentences", ja: "食べ物の文" },
  vehicle: { en: "vehicle sentences", ja: "乗り物の文" },
  mixed: { en: "animals and vehicles", ja: "動物と乗り物の文" },
};
const GROUP: Readonly<Record<Group, { tone: Tone; name: Bi }>> = {
  animal: { tone: 1, name: { en: "animals", ja: "動物" } },
  food: { tone: 2, name: { en: "foods", ja: "食べ物" } },
  vehicle: { tone: 3, name: { en: "vehicles", ja: "乗り物" } },
};
const slide = { duration: 0.14, ease: "linear" } as const;

/** Each group has its own shape as well as its own color. */
function Mark({ kind }: { kind: Group | "new" }) {
  if (kind === "animal") return <circle r={6} />;
  if (kind === "food") return <rect x={-5.5} y={-5.5} width={11} height={11} rx={1.5} />;
  if (kind === "vehicle") return <path d="M0 -7L6.5 5.5L-6.5 5.5Z" />;
  return <path d="M0 -9L2.6 -3L9 -2.6L4 1.6L5.6 8L0 4.4L-5.6 8L-4 1.6L-9 -2.6L-2.6 -3Z" />;
}

export function WordMap() {
  const t = useT();
  const lang = useLang();
  const [life, setLife] = useState<Life>("none");
  const [picked, setPicked] = useState<string | null>(null);
  const frames = useMemo(() => trainSkipGram(dropCommon(sentences(life, lang))), [life, lang]);
  const player = usePlayer(frames.length, 130);
  const now = frames[player.i]!;
  const last = player.i === frames.length - 1;

  const nouns = GROUPS.flatMap((g) => NOUNS[g][lang].map((word) => ({ word, kind: g as Group | "new" })));
  const shown = life === "none" ? nouns : [...nouns, { word: NEW_WORD[lang], kind: "new" as const }];
  const focus = shown.some((w) => w.word === picked) ? picked! : life === "none" ? NOUNS.animal[lang][0]! : NEW_WORD[lang];
  const near = nearest(now, focus, shown.map((w) => w.word)).slice(0, 4);
  const kindOf = (word: string) => shown.find((w) => w.word === word)!.kind;
  const toneOf = (kind: Group | "new"): Tone => (kind === "new" ? 5 : GROUP[kind].tone);
  /** Fits the final map, with the origin inside. */
  const final = frames.at(-1)!;
  const xs = [0, ...shown.map((w) => final.get(w.word)![0]!)];
  const ys = [0, ...shown.map((w) => final.get(w.word)![1]!)];
  const [cx, cy] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  const reach = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 0.5;
  const best = near[0]!;

  return (
    <div>
      <Choice
        label={{ en: `Put the invented word "${NEW_WORD.en}" into`, ja: `実在しない単語「${NEW_WORD.ja}」を入れる文` }}
        options={LIVES}
        value={life}
        onChange={(v) => {
          setLife(v);
          setPicked(null);
          player.go(0);
        }}
      />
      {life !== "none" && (
        <ul className="em-lines">
          {newSentences(life, lang)
            .filter((_, i) => i % 2 === 0)
            .map((s) => (
              <li key={s.join(" ")}>{lang === "ja" ? s.join("") : s.join(" ")}</li>
            ))}
        </ul>
      )}
      <div className="em-map">
        <Canvas height={(w) => Math.min(400, w * 0.95)} maxWidth={460} label={{ en: "A map of the word vectors. Words used in similar sentences move together.", ja: "単語ベクトルの地図。似た文で使われる単語が集まっていく。" }}>
          {({ w, h }) => {
            const k = Math.min(w, h) / (reach * 2);
            const px = (v: readonly number[]) => ({ x: w / 2 + (v[0]! - cx) * k, y: h / 2 - (v[1]! - cy) * k });
            const zero = px([0, 0]);
            const dots = shown.map((s) => ({ ...s, ...px(now.get(s.word)!) }));
            const labels = spread(
              [
                ...dots.map((d) => {
                  const away = Math.hypot(d.x - zero.x, d.y - zero.y) || 1;
                  return { x: d.x + ((d.x - zero.x) / away) * 34, y: d.y + ((d.y - zero.y) / away) * 26, w: textWidth(d.word) + 10, h: 19 };
                }),
              ],
              { left: 2, right: w - 2, top: 2, bottom: h - 2 },
            );
            return (
              <>
                <circle cx={zero.x} cy={zero.y} r={3} style={{ fill: "var(--muted)" }} />
                {dots.map((d, i) => {
                  const on = d.word === focus;
                  const color = toneColor(toneOf(d.kind));
                  return (
                    <g key={d.word} role="button" tabIndex={0} className="em-dot" aria-label={t({ en: `Pick ${d.word}`, ja: `${d.word}を選ぶ` })} onClick={() => setPicked(d.word)} onKeyDown={(e) => e.key === "Enter" && setPicked(d.word)}>
                      <g style={{ stroke: color, opacity: on ? 0.9 : 0.28 }}>
                        <motion.line initial={false} animate={{ x1: zero.x, y1: zero.y, x2: d.x, y2: d.y }} transition={slide} strokeWidth={on ? 3 : 1.4} />
                      </g>
                      <g className="viz-grid">
                        <motion.line initial={false} animate={{ x1: d.x, y1: d.y, x2: labels[i]!.x, y2: labels[i]!.y }} transition={slide} />
                      </g>
                      <g style={{ fill: color, stroke: on ? "var(--text)" : "var(--panel)" }}>
                        <motion.g initial={false} animate={{ x: d.x, y: d.y }} transition={slide} strokeWidth={1.5}>
                          <Mark kind={d.kind} />
                        </motion.g>
                      </g>
                      <motion.text initial={false} animate={{ x: labels[i]!.x, y: labels[i]!.y + 4.5 }} transition={slide} textAnchor="middle" className="nl-halo" fontWeight={on ? 800 : 500}>
                        {d.word}
                      </motion.text>
                    </g>
                  );
                })}
              </>
            );
          }}
        </Canvas>
        <div>
          <p className="nl-cap">
            <T en={`Closest to "${focus}", by cosine similarity`} ja={`「${focus}」に近い単語（コサイン類似度）`} />
          </p>
          <Bars bars={near.map((n) => ({ id: n.word, name: n.word, value: n.score, tone: toneOf(kindOf(n.word)) }))} max={1} format={(v) => v.toFixed(2)} />
          <div className="nl-key">
            {GROUPS.map((g) => (
              <span key={g}>
                <svg width={18} height={18} viewBox="-9 -9 18 18" style={{ fill: toneColor(GROUP[g].tone) }} aria-hidden>
                  <Mark kind={g} />
                </svg>
                {t(GROUP[g].name)}
              </span>
            ))}
          </div>
          <p className="nl-note">
            <T en="Click a word to compare it with the others. The program never sees these three group names. With only 2 numbers there is little room, so even different groups can look a bit alike." ja="単語をクリックすると、ほかの単語と比べられます。この3つのグループ名は、プログラムには教えていません。ベクトルが2つの数だけでは場所が足りないので、違うグループどうしでも少し似て見えることがあります。" />
          </p>
        </div>
      </div>
      <PlayerControls player={player} />
      <Readout>
        {player.i === 0 ? (
          <T en="Every word starts at a random place near the middle. Nothing here means anything yet." ja="どの単語も、最初は中心近くのランダムな場所にあります。この時点の並び方には、まだ何の意味もありません。" />
        ) : !last ? (
          <T en="Each training step pulls a word toward the words around it in a sentence, and pushes it away from a few random words." ja="学習の1ステップごとに、単語は文の中で周りにある単語に引き寄せられ、ランダムに選んだいくつかの単語からは離されます。" />
        ) : life === "mixed" && focus === NEW_WORD[lang] ? (
          kindOf(best.word) === "food" ? (
            <T
              en={`"${focus}" was used like an animal and like a vehicle, but it has only one point. It was pulled halfway between the two, and that is next to "${best.word}", which it has nothing to do with. A real word with two meanings has this problem too.`}
              ja={`「${focus}」は、動物としても乗り物としても使われましたが、点は1つしかありません。両方に引っ張られて真ん中に来た結果、何の関係もない「${best.word}」の隣になりました。2つの意味を持つ実際の単語でも、同じことが起こります。`}
            />
          ) : (
            <T
              en={`"${focus}" was used like an animal and like a vehicle, but it has only one point. It landed nearest to "${best.word}", and its other use is hard to see. A real word with two meanings has this problem too.`}
              ja={`「${focus}」は、動物としても乗り物としても使われましたが、点は1つしかありません。いちばん近いのは「${best.word}」になり、もう一方の使われ方は見えにくくなりました。2つの意味を持つ実際の単語でも、同じことが起こります。`}
            />
          )
        ) : (
          <T
            en={`"${focus}" is closest to "${best.word}". Nobody said what either word means. They only appeared next to the same words.`}
            ja={`「${focus}」にいちばん近いのは「${best.word}」です。どちらの単語の意味も、プログラムには教えていません。2つは、同じ単語の隣に出てきただけです。`}
          />
        )}
      </Readout>
    </div>
  );
}
