import { useState } from "react";
import { Scene3D } from "../../../components/Scene3D";
import { useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { DOPING_VIEW, buildDoping, type Dopant } from "./dopingScene";
import { START_HOLES, hop } from "./lattice";
import { useReducedMotionLive } from "./reducedMotion";

type Doping = "pure" | "n" | "p";

type DopingInfo = {
  label: Bi;
  dopant: Dopant | null;
  carrier: "electron" | "hole" | null;
  caption: { off: Bi; on: Bi };
};

const DOPINGS: Record<Doping, DopingInfo> = {
  pure: {
    label: { en: "Pure silicon", ja: "純粋なシリコン" },
    dopant: null,
    carrier: null,
    caption: {
      off: {
        en: "Every silicon atom shares its 4 valence electrons with its 4 neighbors. Each bond holds 2 electrons, and every electron is locked in place.",
        ja: "どのシリコン原子も、4個の価電子を隣の4個の原子と共有しています。1本の結合には電子が2個ずつあり、すべての電子がその場所に固定されています。",
      },
      on: {
        en: "The battery is connected, but nothing moves. Every electron is locked in a bond, so pure silicon barely conducts.",
        ja: "電池をつないでも、何も動きません。すべての電子が結合に閉じこめられているので、純粋なシリコンはほとんど電気を通しません。",
      },
    },
  },
  n: {
    label: { en: "n-type (add phosphorus)", ja: "n型（リンを加える）" },
    dopant: { symbol: "P", color: "electron" },
    carrier: "electron",
    caption: {
      off: {
        en: "Phosphorus has 5 valence electrons. Four fit into bonds, and the fifth is left over, free to move through the crystal.",
        ja: "リンは価電子を5個持っています。4個は結合に収まり、5個目は余って、結晶の中を自由に動き回れます。",
      },
      on: {
        en: "The free electrons drift toward the + side. Current flows! This is n-type silicon. The n stands for negative, the charge of the electrons that carry the current.",
        ja: "自由電子が + 側へ流れていきます。電流が流れました！これがn型シリコンです。nは、電流を運ぶ電子がマイナス（negative）の電荷をもつことを表します。",
      },
    },
  },
  p: {
    label: { en: "p-type (add boron)", ja: "p型（ホウ素を加える）" },
    dopant: { symbol: "B", color: "warn" },
    carrier: "hole",
    caption: {
      off: {
        en: "Boron has only 3 valence electrons, so one bond is an electron short. That gap is a hole. Neighboring electrons hop into it at random.",
        ja: "ホウ素は価電子を3個しか持っていないので、結合の1本で電子が1個足りません。この空きが正孔です。隣の電子が、ランダムにこの正孔へ飛び移ります。",
      },
      on: {
        en: "Electrons hop rightward into the hole, toward the + side, so the hole itself moves left. This is p-type silicon. The p stands for positive, because the holes act like positive charges.",
        ja: "電子が右の + 側へ向かって正孔に飛び移るので、正孔そのものは左へ動きます。これがp型シリコンです。pは、正孔がプラス（positive）の電荷のようにふるまうことを表します。",
      },
    },
  },
};
const MODES: readonly Doping[] = ["pure", "n", "p"];

export function Doping() {
  const t = useT();
  const [mode, setMode] = useState<Doping>("pure");
  const [battery, setBattery] = useState(false);
  const [holes, setHoles] = useState(START_HOLES);
  const reduce = useReducedMotionLive();
  const info = DOPINGS[mode];
  const shownHoles = info.carrier === "hole" ? holes : [];
  const symbol = info.dopant && <span className={`si-3d-${info.dopant.color}`}>{info.dopant.symbol}</span>;

  useTicker(info.carrier === "hole" && !reduce, battery ? 650 : 1100, () => setHoles((hs) => hop(hs, battery)));

  const choose = (m: Doping) => {
    setMode(m);
    setHoles(START_HOLES);
  };

  return (
    <>
      <div className="si-pills" role="group" aria-label={t({ en: "Material", ja: "材料" })}>
        {MODES.map((m) => (
          <button key={m} type="button" className={m === mode ? "si-pill active" : "si-pill"} onClick={() => choose(m)} aria-pressed={m === mode}>
            {t(DOPINGS[m].label)}
          </button>
        ))}
      </div>
      <Scene3D
        build={buildDoping}
        state={{ dopant: info.dopant, carrier: info.carrier, battery, holes: shownHoles }}
        view={DOPING_VIEW}
        title={{
          en: `3D model of a ${info.label.en} crystal lattice, battery ${battery ? "connected" : "disconnected"}`,
          ja: `${info.label.ja}の結晶格子の3Dモデル、電池は${battery ? "つないだ状態" : "外した状態"}`,
        }}
        labels={{
          si: "Si",
          dopant0: symbol,
          dopant1: symbol,
          dopant2: symbol,
          minus: <span className="si-3d-bad">−</span>,
          plus: <span className="si-3d-good">+</span>,
        }}
      />
      <div className="si-legend" aria-hidden>
        <span>
          <i className="si-dot" /> <T en="electron in a bond" ja="結合している電子" />
        </span>
        <span>
          <i className="si-dot free" /> <T en="free electron" ja="自由電子" />
        </span>
        <span>
          <i className="si-dot hole" /> <T en="hole (missing electron)" ja="正孔（電子が抜けた穴）" />
        </span>
      </div>
      <p className="si-caption">{t(battery ? info.caption.on : info.caption.off)}</p>
      <div className="controls">
        <button type="button" className={battery ? "btn primary" : "btn"} onClick={() => setBattery((b) => !b)} aria-pressed={battery}>
          {battery ? <T en="Disconnect the battery" ja="電池を外す" /> : <T en="Connect the battery" ja="電池をつなぐ" />}
        </button>
      </div>
    </>
  );
}
