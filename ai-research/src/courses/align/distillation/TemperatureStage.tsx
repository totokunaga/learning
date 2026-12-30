import { useState } from "react";
import { Bars, Choice, Readout, Slider, Stats, finePercent } from "../../../components/viz";
import { T, useT, type Bi } from "../../../i18n";
import { bits, GUESSES, soften, type Guess } from "./distill";

const NAMES: Readonly<Record<Guess, Bi>> = {
  car: { en: "car", ja: "乗用車" },
  truck: { en: "garbage truck", ja: "ごみ収集車" },
  bus: { en: "bus", ja: "バス" },
  dog: { en: "dog", ja: "犬" },
  carrot: { en: "carrot", ja: "ニンジン" },
  apple: { en: "apple", ja: "リンゴ" },
};
type Show = "soft" | "hard";
const SHOWS: Readonly<Record<Show, Bi>> = { soft: { en: "soft targets at T", ja: "温度Tのソフトターゲット" }, hard: { en: "hard label", ja: "ハードラベル" } };


export function TemperatureStage() {
  const t = useT();
  const [temp, setTemp] = useState(1);
  const [show, setShow] = useState<Show>("soft");
  const soft = soften(temp);
  const p = show === "hard" ? GUESSES.map((g) => (g.id === "car" ? 1 : 0)) : soft;
  const at = (id: Guess) => p[GUESSES.findIndex((g) => g.id === id)]!;
  const ratio = soft[1]! / soft[4]!;
  const ratioText = ratio >= 100 ? Math.round(ratio).toLocaleString("en-US") : ratio.toFixed(1);
  const [truck, carrot] = [t(NAMES.truck), t(NAMES.carrot)];

  return (
    <div>
      <Choice label={{ en: "Target", ja: "目標" }} options={SHOWS} value={show} onChange={setShow} />
      <Slider label={{ en: "Temperature T", ja: "温度 T" }} value={temp} min={0.5} max={10} step={0.5} onChange={setTemp} />
      <Bars bars={GUESSES.map((g, i) => ({ id: g.id, name: NAMES[g.id], value: p[i]!, tone: g.id === "car" ? 1 : 2 }))} max={1} format={finePercent} />
      <Stats
        items={[
          { name: { en: "chance of car", ja: "乗用車の確率" }, value: finePercent(at("car")) },
          { name: { en: "chance of garbage truck", ja: "ごみ収集車の確率" }, value: finePercent(at("truck")) },
          { name: { en: "truck ÷ carrot at T", ja: "温度Tでの収集車 ÷ ニンジン" }, value: `×${ratioText}` },
          { name: { en: "spread (entropy)", ja: "広がり（エントロピー）" }, value: `${bits(p).toFixed(2)} bits` },
        ]}
      />
      <Readout>
        {show === "hard" ? (
          <T
            en={`A hard label says "car" and nothing else. It gives the ${truck} and the ${carrot} the same 0%, so a student cannot learn that a car looks more like a truck than like a carrot.`}
            ja={`ハードラベルは「乗用車」と言うだけです。${truck}にも${carrot}にも同じ0%をつけるので、生徒は、乗用車がニンジンよりも収集車に似ている、ということを学べません。`}
          />
        ) : temp < 1 ? (
          <T
            en={`Below 1, dividing by T makes the logits further apart, so the guess gets sharper than the teacher's own: ${finePercent(at("car"))} for the car. Raise T above 1 to soften it.`}
            ja={`Tが1より小さいと、Tで割ることでロジットどうしの差が広がるので、分布は教師自身の答えよりも鋭くなります。乗用車は${finePercent(at("car"))}です。Tを1より大きくして、やわらげてみましょう。`}
          />
        ) : temp === 1 ? (
          <T
            en={`At T = 1 this is the teacher's ordinary guess. The car gets ${finePercent(at("car"))}, and the ${truck} only ${finePercent(at("truck"))}, too small to see. That small number still holds knowledge: the truck is ${ratioText} times as likely as the ${carrot}.`}
            ja={`T = 1のときは、教師のふつうの答えそのものです。乗用車は${finePercent(at("car"))}で、${truck}は${finePercent(at("truck"))}しかなく、棒はほとんど見えません。それでも、この小さな数には知識が入っています。教師は、収集車である確率を${carrot}である確率の${ratioText}倍と見ているのです。`}
          />
        ) : (
          <T
            en={`At T = ${temp} the car drops to ${finePercent(at("car"))}, and the ${truck} rises to ${finePercent(at("truck"))}. The order never changes, because dividing every logit by the same T keeps their order. The truck is still ${ratioText} times as likely as the ${carrot}, a smaller gap that a student can now see and learn.`}
            ja={`T = ${temp}では、乗用車は${finePercent(at("car"))}に下がり、${truck}は${finePercent(at("truck"))}に上がります。どのロジットも同じTで割るので、順番は決して変わりません。収集車の確率は今も${carrot}の${ratioText}倍です。差は小さくなりましたが、生徒にはこの差が見え、学べるようになりました。`}
          />
        )}
      </Readout>
    </div>
  );
}
