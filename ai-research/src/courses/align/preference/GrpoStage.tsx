import { useEffect, useMemo, useRef, useState } from "react";
import { Choice, Readout, Stats } from "../../../components/viz";
import { T, useLang, type Bi } from "../../../i18n";
import { Training } from "../../nlp/shared/Training";
import type { Tiny } from "../../nlp/transformer/tiny";
import { unsureThings } from "../shared/policy";
import { cloneModel } from "../shared/tinyChat";
import { usePolicy } from "../shared/useBase";
import { chanceRight, GROUP_SIZES, grpoStep, sampleGroup, type GroupSize, type Member } from "./grpo";

const SIZES = Object.fromEntries(GROUP_SIZES.map((g) => [String(g), { en: `${g} answers`, ja: `${g}個の答え` }])) as Readonly<Record<`${GroupSize}`, Bi>>;
const pct = (p: number) => `${Math.round(p * 100)}%`;

export function GrpoStage() {
  const lang = useLang();
  const { base, model: trained, progress } = usePolicy(lang);
  const ref = trained?.model ?? null;
  const policy = useRef<Tiny | null>(null);
  const [version, setVersion] = useState(0);
  const [thingIndex, setThingIndex] = useState("0");
  const [size, setSize] = useState<`${GroupSize}`>("8");
  const [group, setGroup] = useState<Member[] | null>(null);
  const [draws, setDraws] = useState(0);
  const [updates, setUpdates] = useState(0);
  const reset = () => {
    policy.current = ref ? cloneModel(ref) : null;
    setGroup(null);
    setUpdates(0);
    setVersion((v) => v + 1);
  };
  useEffect(reset, [ref]);
  const things = useMemo(() => (ref && base ? unsureThings(ref, base.world, 3) : []), [ref, base]);
  const thing = things[Number(thingIndex)];
  const right = useMemo(() => (policy.current && base && thing ? chanceRight(policy.current, base.world, thing) : 0), [version, base, thing]);
  if (!base || !ref || !thing || !policy.current) return <Training progress={progress} />;

  const { world } = base;
  const join = (ids: readonly number[]) => ids.map((i) => world.words[i]!).join(lang === "ja" ? "" : " ");
  const options = Object.fromEntries(things.map((t, i) => [String(i), { en: t, ja: t }]));
  const right0 = chanceRight(ref, world, thing);
  const sample = () => {
    setGroup(sampleGroup(policy.current!, world, thing, Number(size) as GroupSize, 900 + draws));
    setDraws(draws + 1);
  };
  const update = () => {
    if (!group) return;
    grpoStep(policy.current!, world, thing, group);
    setUpdates(updates + 1);
    setGroup(null);
    setVersion((v) => v + 1);
  };
  const mean = group ? group.reduce((s, a) => s + a.reward, 0) / group.length : 0;
  const allSame = group !== null && group.every((a) => a.reward === group[0]!.reward);
  const color = world.colors.find(([t]) => t === thing)![1];

  return (
    <div>
      <Choice
        label={{ en: "Question", ja: "質問" }}
        options={options}
        value={thingIndex}
        onChange={(v) => {
          setThingIndex(v);
          reset();
        }}
      />
      <Choice
        label={{ en: "Group size G", ja: "グループの大きさ G" }}
        options={SIZES}
        value={size}
        onChange={(v) => {
          setSize(v);
          setGroup(null);
        }}
      />
      <div className="controls">
        <button type="button" className="btn" onClick={sample}>
          <T en="Sample a group" ja="グループをサンプリングする" />
        </button>
        <button type="button" className="btn primary" disabled={!group} onClick={update}>
          <T en="Update on this group" ja="このグループで更新する" />
        </button>
        <button type="button" className="btn" onClick={reset}>
          <T en="Reset" ja="元に戻す" />
        </button>
      </div>
      <p className="pr-cap">
        <T en={`Reward: 1 if the answer starts with "${color}", else 0. Advantage: (reward − mean) / std of the group.`} ja={`報酬：答えが「${color}」で始まれば1、そうでなければ0。アドバンテージ：（報酬 − 平均）/ グループの標準偏差。`} />
      </p>
      {group ? (
        <div className="pr-group">
          {group.map((a, i) => (
            <div key={i} className={a.reward ? "pr-member good" : "pr-member bad"}>
              <span className="pr-mark">{a.reward ? "✓ 1" : "✗ 0"}</span>
              <span className="pr-text">{join(a.ids)}</span>
              <span className="pr-adv">
                <span className="pr-adv-track">
                  <span className={a.advantage >= 0 ? "pr-adv-bar up" : "pr-adv-bar down"} style={{ width: `${Math.min(50, Math.abs(a.advantage) * 20)}%`, left: a.advantage >= 0 ? "50%" : `${50 - Math.min(50, Math.abs(a.advantage) * 20)}%` }} />
                </span>
                <b>{a.advantage >= 0 ? "+" : "−"}{Math.abs(a.advantage).toFixed(2)}</b>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="pr-none">
          <T en="No group yet. Sample one." ja="まだグループがありません。サンプリングしましょう。" />
        </p>
      )}
      <Stats
        items={[
          { name: { en: "group's mean reward", ja: "グループの平均の報酬" }, value: group ? mean.toFixed(2) : "−" },
          { name: { en: `chance of "${color}" first`, ja: `最初が「${color}」になる確率` }, value: `${pct(right)} (${pct(right0)})` },
          { name: { en: "updates", ja: "更新の回数" }, value: String(updates) },
          { name: { en: "right answers in this group", ja: "このグループの正しい答え" }, value: group ? `${group.filter((x) => x.reward).length} / ${group.length}` : "−" },
        ]}
      />
      <Readout>
        {!group ? (
          <T
            en={`The policy gives "${color}" a ${pct(right)} chance to start the answer. Sample ${size} answers to the same question, and comparing the group shows how each answer did against the others.`}
            ja={`方策が、答えを「${color}」で始める確率は${pct(right)}です。同じ質問への答えを${size}個サンプリングすると、それぞれの答えがほかと比べてどうだったかが、グループからわかります。`}
          />
        ) : allSame ? (
          <T
            en={`Every answer got the same reward, ${group[0]!.reward}, so every advantage is 0 and an update would change nothing. A group only teaches when its answers differ. DAPO (2025) skips such groups and samples others instead.`}
            ja={`すべての答えが同じ報酬（${group[0]!.reward}）を得たので、アドバンテージはすべて0で、更新しても何も変わりません。グループが教えられるのは、答えに違いがあるときだけです。DAPO（2025年）は、こうしたグループを飛ばして、別のものをサンプリングします。`}
          />
        ) : (
          <T
            en={`${Math.round(mean * group.length)} of ${group.length} answers were right, so the group mean is ${mean.toFixed(2)}. Right answers get a positive advantage and wrong ones a negative one. No critic is needed, because the group itself is the baseline. Update, and the right color becomes more likely.`}
            ja={`${group.length}個のうち${Math.round(mean * group.length)}個が正しかったので、グループの平均は${mean.toFixed(2)}です。正しい答えには正の、間違った答えには負のアドバンテージがつきます。クリティックは使わず、グループそのものがベースラインです。更新すると、正しい色が起こりやすくなります。`}
          />
        )}
      </Readout>
    </div>
  );
}
