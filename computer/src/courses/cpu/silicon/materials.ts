import type { Bi } from "../../../i18n";

export type SemiconductorId = "germanium" | "gaas" | "silicon";
export type MaterialId = "copper" | "glass" | SemiconductorId;

export type Note = { readonly tone: "pro" | "con"; readonly text: Bi };

type Common = { readonly name: Bi; readonly symbol: string; readonly color: string; readonly notes: readonly Note[] };
export type Semiconductor = Common & {
  readonly kind: "semiconductor";
  readonly bandGapEv: number;
  readonly carriersAt300K: number;
};
export type FixedConductor = Common & { readonly kind: "conductor" | "insulator"; readonly freeElectrons: number };
export type MaterialInfo = Semiconductor | FixedConductor;

export const MATERIAL_IDS: readonly MaterialId[] = ["copper", "glass", "germanium", "gaas", "silicon"];

export const MATERIALS: { readonly [K in MaterialId]: K extends SemiconductorId ? Semiconductor : FixedConductor } = {
  copper: {
    kind: "conductor",
    name: { en: "Copper", ja: "銅" },
    symbol: "Cu",
    color: "#d08b4f",
    freeElectrons: 8.5e22,
    notes: [
      {
        tone: "con",
        text: {
          en: "Copper always conducts. The switch cannot stop the current, so copper cannot be a switch.",
          ja: "いつも電気を通します。スイッチでは電流を止められないので、銅はスイッチになれません。",
        },
      },
      {
        tone: "pro",
        text: {
          en: "Copper is one of the best conductors, so chips use it for their wires.",
          ja: "電気を最もよく通す材料の一つなので、チップでは配線に使われます。",
        },
      },
    ],
  },
  glass: {
    kind: "insulator",
    name: { en: "Glass", ja: "ガラス" },
    symbol: "SiO₂",
    color: "#a5c8e4",
    freeElectrons: 0,
    notes: [
      {
        tone: "con",
        text: {
          en: "Glass never conducts. The switch cannot start a current, so glass cannot be a switch.",
          ja: "電気をまったく通しません。スイッチで電流を流せないので、ガラスはスイッチになれません。",
        },
      },
      {
        tone: "pro",
        text: {
          en: "Glass is mostly silicon dioxide, SiO₂. Chips use SiO₂ as insulation between their wires.",
          ja: "ガラスの主な成分は二酸化ケイ素（SiO₂）です。チップでは、配線と配線の間の絶縁膜にSiO₂を使います。",
        },
      },
    ],
  },
  germanium: {
    kind: "semiconductor",
    name: { en: "Germanium", ja: "ゲルマニウム" },
    symbol: "Ge",
    color: "#b4b9c2",
    bandGapEv: 0.66,
    carriersAt300K: 2.0e13,
    notes: [
      {
        tone: "pro",
        text: {
          en: "Germanium is a semiconductor. The first transistor, built in 1947, was made of germanium.",
          ja: "ゲルマニウムは半導体です。1947年に作られた最初のトランジスタは、ゲルマニウムでできていました。",
        },
      },
      {
        tone: "con",
        text: {
          en: "Its band gap is small, so heat frees many electrons. Hot germanium leaks current even when the switch is OFF.",
          ja: "バンドギャップが小さいので、熱で多くの電子が自由になります。熱くなったゲルマニウムは、スイッチがOFFでも電流が漏れます。",
        },
      },
      {
        tone: "con",
        text: {
          en: "Its oxide dissolves in water, so it cannot protect the surface.",
          ja: "酸化物が水に溶けるので、表面を守る膜になりません。",
        },
      },
    ],
  },
  gaas: {
    kind: "semiconductor",
    name: { en: "Gallium arsenide", ja: "ガリウムヒ素" },
    symbol: "GaAs",
    color: "#7c8496",
    bandGapEv: 1.42,
    carriersAt300K: 2.1e6,
    notes: [
      {
        tone: "pro",
        text: {
          en: "Its band gap is big, so it stays OFF even when hot.",
          ja: "バンドギャップが大きいので、熱くなってもOFFのままです。",
        },
      },
      {
        tone: "con",
        text: {
          en: "It costs far more than silicon. Its wafers are at most 150 mm across, half the width of silicon's.",
          ja: "シリコンよりずっと高価です。ウェハの直径も最大150 mmで、シリコンの半分しかありません。",
        },
      },
      {
        tone: "con",
        text: { en: "It is brittle, so its wafers break easily.", ja: "もろいので、ウェハが割れやすいです。" },
      },
      {
        tone: "con",
        text: {
          en: "No good oxide grows on it, so the insulating layer under each gate is hard to make.",
          ja: "質のよい酸化膜ができないので、ゲートの下の絶縁膜を作るのが難しいです。",
        },
      },
      {
        tone: "con",
        text: { en: "It contains arsenic, which is toxic.", ja: "毒性のあるヒ素を含んでいます。" },
      },
      {
        tone: "pro",
        text: {
          en: "Today it is used in phone radio chips, infrared LEDs, and solar panels on satellites.",
          ja: "今では、スマートフォンの無線用チップ、赤外線LED、人工衛星の太陽電池に使われています。",
        },
      },
    ],
  },
  silicon: {
    kind: "semiconductor",
    name: { en: "Silicon", ja: "シリコン" },
    symbol: "Si",
    color: "#8b9dc3",
    bandGapEv: 1.12,
    carriersAt300K: 1.0e10,
    notes: [
      {
        tone: "pro",
        text: {
          en: "Its band gap is big enough that it stays OFF even when hot.",
          ja: "バンドギャップが十分に大きいので、熱くなってもOFFのままです。",
        },
      },
      {
        tone: "pro",
        text: {
          en: "Heating it in oxygen grows silicon dioxide right on its surface. Silicon dioxide is an excellent insulator.",
          ja: "酸素の中で熱すると、表面にそのまま二酸化ケイ素ができます。二酸化ケイ素は、すぐれた絶縁体です。",
        },
      },
      {
        tone: "pro",
        text: {
          en: "It is cheap and plentiful. It makes up about 28% of Earth's crust by mass, and it comes from sand.",
          ja: "安くてたくさんあります。地殻の重さの約28%を占め、砂から取り出せます。",
        },
      },
      {
        tone: "pro",
        text: {
          en: "It grows into huge, nearly perfect single crystals 30 cm across.",
          ja: "直径30 cmもある、ほぼ完璧な巨大な単結晶に育てられます。",
        },
      },
    ],
  },
};

const BOLTZMANN_EV_PER_K = 8.617e-5;

export const isSemiconductor = (id: MaterialId): id is SemiconductorId => MATERIALS[id].kind === "semiconductor";

/** Free electrons per cm³ in the pure crystal, freed by heat alone: nᵢ(T) = nᵢ(300 K)·(T/300)^1.5·exp(−E_g/2k·(1/T − 1/300)). */
export function intrinsicCarriers(id: SemiconductorId, kelvin: number): number {
  const { bandGapEv, carriersAt300K } = MATERIALS[id];
  return (
    carriersAt300K * (kelvin / 300) ** 1.5 * Math.exp((-bandGapEv / (2 * BOLTZMANN_EV_PER_K)) * (1 / kelvin - 1 / 300))
  );
}

/** Free electrons per cm³ with the switch OFF. */
export function freeElectrons(id: MaterialId, celsius: number): number {
  return isSemiconductor(id) ? intrinsicCarriers(id, celsius + 273.15) : MATERIALS[id].freeElectrons;
}

/** Below LEAK_START free electrons per cm³ an OFF switch looks fully off. At LEAK_FULL and above it conducts fully. */
export const LEAK_START = 1e13;
export const LEAK_FULL = 1e16;

const leak = (electrons: number) =>
  Math.min(1, Math.max(0, Math.log10(electrons / LEAK_START) / Math.log10(LEAK_FULL / LEAK_START)));

/** Current through the material on a 0 to 1 scale. The switch adds carriers only to a semiconductor. */
export function current(id: MaterialId, switchOn: boolean, celsius: number): number {
  return switchOn && isSemiconductor(id) ? 1 : leak(freeElectrons(id, celsius));
}
