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
    name: { en: "Copper", ja: "銅", fr: "Cuivre" },
    symbol: "Cu",
    color: "#d08b4f",
    freeElectrons: 8.5e22,
    notes: [
      {
        tone: "con",
        text: {
          en: "Copper always conducts. The switch cannot stop the current, so copper cannot be a switch.",
          ja: "いつも電気を通します。スイッチでは電流を止められないので、銅はスイッチになれません。",
          fr: "Le cuivre conduit toujours. L’interrupteur ne peut pas arrêter le courant : le cuivre ne peut donc pas servir d’interrupteur.",
        },
      },
      {
        tone: "pro",
        text: {
          en: "Copper is one of the best conductors, so chips use it for their wires.",
          ja: "電気を最もよく通す材料の一つなので、チップでは配線に使われます。",
          fr: "Le cuivre est l’un des meilleurs conducteurs : les puces l’utilisent pour leurs fils.",
        },
      },
    ],
  },
  glass: {
    kind: "insulator",
    name: { en: "Glass", ja: "ガラス", fr: "Verre" },
    symbol: "SiO₂",
    color: "#a5c8e4",
    freeElectrons: 0,
    notes: [
      {
        tone: "con",
        text: {
          en: "Glass never conducts. The switch cannot start a current, so glass cannot be a switch.",
          ja: "電気をまったく通しません。スイッチで電流を流せないので、ガラスはスイッチになれません。",
          fr: "Le verre ne conduit jamais. L’interrupteur ne peut pas lancer de courant : le verre ne peut donc pas servir d’interrupteur.",
        },
      },
      {
        tone: "pro",
        text: {
          en: "Glass is mostly silicon dioxide, SiO₂. Chips use SiO₂ as insulation between their wires.",
          ja: "ガラスの主な成分は二酸化ケイ素（SiO₂）です。チップでは、配線と配線の間の絶縁膜にSiO₂を使います。",
          fr: "Le verre est surtout du dioxyde de silicium, SiO₂. Les puces utilisent le SiO₂ comme isolant entre leurs fils.",
        },
      },
    ],
  },
  germanium: {
    kind: "semiconductor",
    name: { en: "Germanium", ja: "ゲルマニウム", fr: "Germanium" },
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
          fr: "Le germanium est un semi-conducteur. Le premier transistor, construit en 1947, était en germanium.",
        },
      },
      {
        tone: "con",
        text: {
          en: "Its band gap is small, so heat frees many electrons. Hot germanium leaks current even when the switch is OFF.",
          ja: "バンドギャップが小さいので、熱で多くの電子が自由になります。熱くなったゲルマニウムは、スイッチがOFFでも電流が漏れます。",
          fr: "Sa bande interdite est petite : la chaleur libère beaucoup d’électrons. Chaud, le germanium laisse fuir du courant même quand l’interrupteur est sur OFF.",
        },
      },
      {
        tone: "con",
        text: {
          en: "Its oxide dissolves in water, so it cannot protect the surface.",
          ja: "酸化物が水に溶けるので、表面を守る膜になりません。",
          fr: "Son oxyde se dissout dans l’eau : il ne peut donc pas protéger la surface.",
        },
      },
    ],
  },
  gaas: {
    kind: "semiconductor",
    name: { en: "Gallium arsenide", ja: "ガリウムヒ素", fr: "Arséniure de gallium" },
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
          fr: "Sa bande interdite est grande : il reste sur OFF même quand il chauffe.",
        },
      },
      {
        tone: "con",
        text: {
          en: "It costs far more than silicon. Its wafers are at most 150 mm across, half the width of silicon's.",
          ja: "シリコンよりずっと高価です。ウェハの直径も最大150 mmで、シリコンの半分しかありません。",
          fr: "Il coûte bien plus cher que le silicium. Ses wafers font au plus 150 mm de diamètre, deux fois moins que ceux du silicium.",
        },
      },
      {
        tone: "con",
        text: { en: "It is brittle, so its wafers break easily.", ja: "もろいので、ウェハが割れやすいです。", fr: "Il est fragile : ses wafers se cassent facilement." },
      },
      {
        tone: "con",
        text: {
          en: "No good oxide grows on it, so the insulating layer under each gate is hard to make.",
          ja: "質のよい酸化膜ができないので、ゲートの下の絶縁膜を作るのが難しいです。",
          fr: "Aucun bon oxyde ne s’y forme : la couche isolante sous chaque grille est donc difficile à fabriquer.",
        },
      },
      {
        tone: "con",
        text: { en: "It contains arsenic, which is toxic.", ja: "毒性のあるヒ素を含んでいます。", fr: "Il contient de l’arsenic, qui est toxique." },
      },
      {
        tone: "pro",
        text: {
          en: "Today it is used in phone radio chips, infrared LEDs, and solar panels on satellites.",
          ja: "今では、スマートフォンの無線用チップ、赤外線LED、人工衛星の太陽電池に使われています。",
          fr: "Aujourd’hui, on l’utilise dans les puces radio des téléphones, les LED infrarouges et les panneaux solaires des satellites.",
        },
      },
    ],
  },
  silicon: {
    kind: "semiconductor",
    name: { en: "Silicon", ja: "シリコン", fr: "Silicium" },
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
          fr: "Sa bande interdite est assez grande pour qu’il reste sur OFF même quand il chauffe.",
        },
      },
      {
        tone: "pro",
        text: {
          en: "Heating it in oxygen grows silicon dioxide right on its surface. Silicon dioxide is an excellent insulator.",
          ja: "酸素の中で熱すると、表面にそのまま二酸化ケイ素ができます。二酸化ケイ素は、すぐれた絶縁体です。",
          fr: "Chauffé dans de l’oxygène, il se couvre de dioxyde de silicium, directement à sa surface. Le dioxyde de silicium est un excellent isolant.",
        },
      },
      {
        tone: "pro",
        text: {
          en: "It is cheap and plentiful. It makes up about 28% of Earth's crust by mass, and it comes from sand.",
          ja: "安くてたくさんあります。地殻の重さの約28%を占め、砂から取り出せます。",
          fr: "Il est bon marché et abondant. Il représente environ 28 % de la masse de la croûte terrestre, et il vient du sable.",
        },
      },
      {
        tone: "pro",
        text: {
          en: "It grows into huge, nearly perfect single crystals 30 cm across.",
          ja: "直径30 cmもある、ほぼ完璧な巨大な単結晶に育てられます。",
          fr: "Il forme d’énormes monocristaux presque parfaits, de 30 cm de diamètre.",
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
