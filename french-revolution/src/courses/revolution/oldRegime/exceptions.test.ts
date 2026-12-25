import { describe, expect, it } from "vitest";
import { PROVINCES, type ProvinceId } from "../newOrder/france1790";
import { PROVINCE_FACTS, SALT_PRICE, SALT_ZONES } from "./exceptions";

const ids = Object.keys(PROVINCES) as ProvinceId[];

describe("the map of exceptions", () => {
  it("has facts for every province on the map", () => {
    expect(Object.keys(PROVINCE_FACTS).sort()).toEqual([...ids].sort());
  });

  it("puts Anjou in the dearest zone and Brittany next door in the cheapest", () => {
    const anjou = SALT_PRICE.grande;
    const brittany = SALT_PRICE.franche;
    expect(PROVINCE_FACTS.anjou.salt).toBe("grande");
    expect(PROVINCE_FACTS.brittany.salt).toBe("franche");
    expect(anjou.low).toBe(61);
    expect(brittany.high).toBeLessThan(anjou.low / 6);
    for (const z of SALT_ZONES) {
      const p = SALT_PRICE[z as keyof typeof SALT_PRICE];
      expect(p.low).toBeLessThanOrEqual(anjou.low);
      expect(p.low).toBeLessThanOrEqual(p.high);
    }
  });

  it("lists the pays d'états that still had estates in 1789", () => {
    const withEstates = ids.filter((id) => PROVINCE_FACTS[id].estates === "yes").sort();
    expect(withEstates).toEqual(["artois", "bearn", "brittany", "burgundy", "corsica", "flanders", "foix", "languedoc", "provence"]);
    expect(PROVINCE_FACTS.dauphine.estates).toBe("restored1788");
    expect(PROVINCE_FACTS.ileDeFrance.estates).toBe("no");
  });

  it("leaves blank only Corsica, which neither Necker nor the 1788 salt map covers", () => {
    expect(ids.filter((id) => PROVINCE_FACTS[id].salt === "unlisted")).toEqual(["corsica"]);
  });

  it("gives joined years no later than 1768, the year of Corsica", () => {
    for (const id of ids) {
      const y = PROVINCE_FACTS[id].joined;
      if (y !== undefined) expect(y).toBeLessThanOrEqual(1768);
    }
    expect(PROVINCE_FACTS.lorraine.joined).toBe(1766);
  });
});
