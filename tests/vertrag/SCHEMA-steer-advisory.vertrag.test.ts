// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-steer-advisory → src/kernel/measure/fit-advisory.ts#SteerAdvisory. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SteerAdvisory as S } from '../../src/kernel/measure/fit-advisory.js';

const INHALT_HASH = '7566abab2439f6dc7beb3ce946bbcfba98f5c478c656a12897c48cf78117faf2';

describe('Vertrag SCHEMA-steer-advisory', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true})).toEqual({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne rules", () => {
    expect(S.safeParse({"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab: rules mit falschem Typ", () => {
    expect(S.safeParse({"rules":"__falsch__","before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("rules[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"rules":[12345],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("rules[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rules":[""],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true})).toEqual({"rules":[""],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true});
  });
  it("rules: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rules":[],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true})).toEqual({"rules":[],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true});
  });
  it("lehnt ab ohne before", () => {
    expect(S.safeParse({"rules":["beispiel"],"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab: before mit falschem Typ", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":"__falsch__","after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab ohne after", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab: after mit falschem Typ", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":"__falsch__","improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab ohne improvement", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab: improvement mit falschem Typ", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":"__falsch__","worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab ohne worstAt", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"removesElements":true}).success).toBe(false);
  });
  it("lehnt ab: worstAt mit falschem Typ", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":"__falsch__","removesElements":true}).success).toBe(false);
  });
  it("worstAt: nimmt null an", () => {
    expect(S.parse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":null,"removesElements":true})).toEqual({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":null,"removesElements":true});
  });
  it("worstAt: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("worstAt: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":12345,"elementId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("worstAt.ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"","elementId":"beispiel"},"removesElements":true})).toEqual({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"","elementId":"beispiel"},"removesElements":true});
  });
  it("worstAt: lehnt ab ohne elementId", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel"},"removesElements":true}).success).toBe(false);
  });
  it("worstAt: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":12345},"removesElements":true}).success).toBe(false);
  });
  it("worstAt.elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":""},"removesElements":true})).toEqual({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":""},"removesElements":true});
  });
  it("lehnt ab ohne removesElements", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"}}).success).toBe(false);
  });
  it("lehnt ab: removesElements mit falschem Typ", () => {
    expect(S.safeParse({"rules":["beispiel"],"before":1,"after":1,"improvement":1,"worstAt":{"ruleId":"beispiel","elementId":"beispiel"},"removesElements":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
