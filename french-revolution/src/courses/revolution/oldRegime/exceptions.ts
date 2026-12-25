import type { ProvinceId } from "../newOrder/france1790";

/** Necker's six kinds of salt-tax country in 1784, and the provinces his list leaves out. */
export type SaltZone = "grande" | "petite" | "salines" | "quartBouillon" | "redimee" | "franche" | "unlisted";
export const SALT_ZONES: readonly SaltZone[] = ["grande", "petite", "salines", "quartBouillon", "redimee", "franche"];

/**
 * The price of salt in livres per quintal (about 49 kg), from Necker, De l'administration des
 * finances (1784), vol. 2, ch. 1. He gives an average for the zones where the king sold all the
 * salt, and a range where the trade was free.
 */
export const SALT_PRICE: Readonly<Record<Exclude<SaltZone, "unlisted">, { low: number; high: number }>> = {
  grande: { low: 61, high: 61 },
  petite: { low: 33.5, high: 33.5 },
  salines: { low: 21.5, high: 21.5 },
  quartBouillon: { low: 16, high: 16 },
  redimee: { low: 6, high: 12 },
  franche: { low: 2, high: 9 },
};

/** Whether a province still had estates of its own in 1789 that voted and raised its taxes. */
export type Estates = "yes" | "restored1788" | "no";

export type ProvinceFacts = {
  /** The zone covering most of the province. Necker's lists split some provinces, and those notes say so. */
  salt: SaltZone;
  estates: Estates;
  /** The year it came under the French crown, for provinces whose date the sources agree on. */
  joined?: number;
};

/** Salt zones from Necker (1784) and the Carte des gabelles of 1788. Estates from Mousnier and Barbiche, as French Wikipedia's "Pays d'états" lists them. */
export const PROVINCE_FACTS: Readonly<Record<ProvinceId, ProvinceFacts>> = {
  flanders: { salt: "franche", estates: "yes", joined: 1668 },
  artois: { salt: "franche", estates: "yes", joined: 1659 },
  picardy: { salt: "grande", estates: "no" },
  normandy: { salt: "grande", estates: "no", joined: 1204 },
  ileDeFrance: { salt: "grande", estates: "no" },
  champagne: { salt: "grande", estates: "no", joined: 1284 },
  lorraine: { salt: "salines", estates: "no", joined: 1766 },
  alsace: { salt: "salines", estates: "no", joined: 1648 },
  brittany: { salt: "franche", estates: "yes", joined: 1532 },
  maine: { salt: "grande", estates: "no" },
  anjou: { salt: "grande", estates: "no" },
  touraine: { salt: "grande", estates: "no" },
  orleanais: { salt: "grande", estates: "no" },
  berry: { salt: "grande", estates: "no", joined: 1101 },
  // Necker does not name the Nivernais or the Marche. The 1788 Carte des gabelles puts Nevers in the
  // great gabelle and the land west of Montluçon among the bought-out provinces.
  nivernais: { salt: "grande", estates: "no" },
  burgundy: { salt: "grande", estates: "yes", joined: 1477 },
  francheComte: { salt: "salines", estates: "restored1788", joined: 1678 },
  poitou: { salt: "redimee", estates: "no" },
  aunis: { salt: "redimee", estates: "no" },
  angoumois: { salt: "redimee", estates: "no" },
  limousin: { salt: "redimee", estates: "no" },
  marche: { salt: "redimee", estates: "no" },
  bourbonnais: { salt: "grande", estates: "no" },
  auvergne: { salt: "redimee", estates: "no" },
  lyonnais: { salt: "petite", estates: "no", joined: 1312 },
  dauphine: { salt: "petite", estates: "restored1788", joined: 1349 },
  guyenne: { salt: "redimee", estates: "no", joined: 1453 },
  bearn: { salt: "franche", estates: "yes", joined: 1620 },
  foix: { salt: "redimee", estates: "yes", joined: 1607 },
  roussillon: { salt: "petite", estates: "no", joined: 1659 },
  languedoc: { salt: "petite", estates: "yes", joined: 1271 },
  provence: { salt: "petite", estates: "yes", joined: 1481 },
  corsica: { salt: "unlisted", estates: "yes", joined: 1768 },
};
