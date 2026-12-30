import { useMemo, useState } from "react";
import { T, type Bi } from "../../../i18n";
import { Bars, Canvas, Choice, PlayerControls, Readout, Stats, percent, toneAt, toneColor, usePlayer } from "../../../components/viz";
import { mean, range } from "../../../lib/math";
import { spread } from "../shared/spread";
import { chosen, EXPERTS, makeItems, trainMixture } from "./balance";

type Strength = "none" | "weak" | "strong";
const STRENGTHS: Readonly<Record<Strength, Bi>> = { none: { en: "none", ja: "なし" }, weak: { en: "weak", ja: "弱い" }, strong: { en: "strong", ja: "強い" } };
const WEIGHT: Readonly<Record<Strength, number>> = { none: 0, weak: 0.3, strong: 10 };
const SEED = 3;
const REACH = 2.9;
const CELLS = 24;
const letter = (e: number) => String.fromCharCode(65 + e);
/** An expert that gets less than this share is as good as unused. */
const IDLE = 0.02;

export function BalanceStage() {
  const [strength, setStrength] = useState<Strength>("none");
  const items = useMemo(() => makeItems(), []);
  const frames = useMemo(() => trainMixture(WEIGHT[strength], SEED), [strength]);
  const player = usePlayer(frames.length, 110);
  const now = frames[player.i]!;
  const last = player.i === frames.length - 1;
  const idle = now.load.filter((l) => l < IDLE).length;
  const busiest = Math.max(...now.load);

  return (
    <div>
      <Choice
        label={{ en: "Balancing loss", ja: "負荷をそろえる損失" }}
        options={STRENGTHS}
        value={strength}
        onChange={(s) => {
          setStrength(s);
          player.go(0);
        }}
      />
      <div className="mo-train mo-letters">
        <Canvas height={(w) => w} maxWidth={420} label={{ en: "Made-up tokens in six groups. The letter of a region is the expert that gets the tokens there", ja: "6つのグループに分かれた架空のトークン。領域の文字は、そこにあるトークンを受け取るエキスパート" }}>
          {({ w, h }) => {
            const px = (v: number) => w / 2 + (v / REACH) * (w / 2);
            const py = (v: number) => h / 2 - (v / REACH) * (h / 2);
            const cell = w / CELLS;
            const place = (n: number) => ((n + 0.5) / CELLS) * 2 * REACH - REACH;
            const owners = range(CELLS * CELLS).map((i) => chosen(now.mixture, [place(i % CELLS), -place(Math.floor(i / CELLS))]));
            const owner = (c: number, r: number) => owners[r * CELLS + c]!;
            const border = range(CELLS * CELLS)
              .map((i) => {
                const [c, r] = [i % CELLS, Math.floor(i / CELLS)];
                const right = c + 1 < CELLS && owner(c, r) !== owner(c + 1, r) ? `M${(c + 1) * cell} ${r * cell}v${cell}` : "";
                const below = r + 1 < CELLS && owner(c, r) !== owner(c, r + 1) ? `M${c * cell} ${(r + 1) * cell}h${cell}` : "";
                return right + below;
              })
              .join("");
            const owned = items.map((it) => chosen(now.mixture, it.x));
            /** Regions of a linear router are convex, so the middle of an expert's tokens lies in its own region. */
            const middles = range(EXPERTS).flatMap((e) => {
              const mine = items.filter((_, i) => owned[i] === e);
              return mine.length ? [{ id: letter(e), x: px(mean(mine.map((m) => m.x[0]))), y: py(mean(mine.map((m) => m.x[1]))), w: 20, h: 24 }] : [];
            });
            const spots = spread(middles, { left: 0, right: w, top: 0, bottom: h });
            return (
              <>
                <g shapeRendering="crispEdges">
                  {range(CELLS * CELLS).map((i) => {
                    const [c, r] = [i % CELLS, Math.floor(i / CELLS)];
                    return <rect key={i} x={c * cell} y={r * cell} width={cell} height={cell} style={{ fill: toneColor(toneAt(owner(c, r))), opacity: 0.2 }} />;
                  })}
                </g>
                {/* The tones repeat after five, so a line shows where one region ends. */}
                <g className="mo-border">
                  <path d={border} fill="none" />
                </g>
                {items.map((it, i) => (
                  <g key={i} className="mo-token" style={{ fill: toneColor(toneAt(owned[i]!)) }}>
                    <circle cx={px(it.x[0])} cy={py(it.x[1])} r={4} />
                  </g>
                ))}
                {middles.map(({ id }, i) => (
                  <text key={id} x={spots[i]!.x} y={spots[i]!.y + 7} textAnchor="middle" fontSize={20} fontWeight={800} className="nl-halo">
                    {id}
                  </text>
                ))}
              </>
            );
          }}
        </Canvas>
        <div>
          <p className="nl-cap">
            <T en="Share of the tokens each expert gets" ja="それぞれのエキスパートに届くトークンの割合" />
          </p>
          <Bars bars={now.load.map((v, e) => ({ id: String(e), name: letter(e), value: v, tone: toneAt(e), off: v < IDLE }))} max={0.5} format={percent} />
          <div className="mo-gap">
            <Stats
              items={[
                { name: { en: "error of the model", ja: "モデルの誤差" }, value: now.error.toFixed(2) },
                { name: { en: "experts in use", ja: "使われているエキスパート" }, value: `${EXPERTS - idle} / ${EXPERTS}` },
              ]}
            />
          </div>
        </div>
      </div>
      <PlayerControls player={player} />
      <Readout>
        {player.i === 0 ? (
          <T en="Before training, the router sends tokens around by chance. There are six groups of tokens and six experts, so each group could have its own." ja="学習前のルーターは、トークンをランダムに送っています。グループは6つ、エキスパートも6つなので、グループごとに担当のエキスパートを1つずつ決められるはずです。" />
        ) : !last ? (
          strength === "none" ? (
            <T en="An expert learns only from the tokens it gets, and the router prefers experts that already do well. Watch which bars shrink to nothing." ja="エキスパートは、届いたトークンからしか学習できません。そしてルーターは、すでにうまくできるエキスパートを選びやすくなります。どの棒が消えていくかを見てください。" />
          ) : (
            <T en="An expert learns only from the tokens it gets, and the router prefers experts that already do well. The extra loss pushes back: it makes the router send more tokens to the quiet experts." ja="エキスパートは、届いたトークンからしか学習できません。そしてルーターは、すでにうまくできるエキスパートを選びやすくなります。追加の損失はこれに逆らい、暇なエキスパートにもっと多くのトークンを送るよう、ルーターを動かします。" />
          )
        ) : strength === "none" ? (
          <T
            en={`${idle} of the ${EXPERTS} experts ended up with almost nothing, and the busiest one gets ${percent(busiest)}. You pay to store all ${EXPERTS}, but some do two jobs badly while others do almost nothing. The error is ${now.error.toFixed(2)}.`}
            ja={`${EXPERTS}つのうち${idle}つには、ほとんど何も届かなくなりました。いちばん忙しいエキスパートには${percent(busiest)}が届いています。${EXPERTS}つ分のメモリを使っているのに、2つの仕事をかけ持ちして、どちらもうまくできないエキスパートがいる一方で、ほとんど何もしないエキスパートもいます。誤差は${now.error.toFixed(2)}です。`}
          />
        ) : strength === "weak" ? (
          <T
            en={`Now all ${EXPERTS} experts are in use, and the error falls to ${now.error.toFixed(2)}. The extra loss gave the quiet experts enough tokens to learn from.`}
            ja={`${EXPERTS}つすべてが使われるようになり、誤差は${now.error.toFixed(2)}に下がりました。追加の損失のおかげで、暇だったエキスパートにも、学習に足りるだけのトークンが届いたのです。`}
          />
        ) : (
          <T
            en={`The load is almost even, but the error is ${now.error.toFixed(2)}. The router now cares more about equal shares than about who is good at what, and it cuts groups in half.`}
            ja={`負荷はほぼ均等になりましたが、誤差は${now.error.toFixed(2)}です。ルーターは、どのエキスパートが何を得意とするかよりも、同じ量に分けることを優先するようになり、グループを途中で2つに分けてしまっています。`}
          />
        )}
      </Readout>
    </div>
  );
}
