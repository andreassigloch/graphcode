// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rule-catalogs → src/kernel/evaluation.ts#RuleCatalogsSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RuleCatalogsSchema as S } from '../../src/kernel/evaluation.js';

const INHALT_HASH = 'f0c0bc733e4faf671ba6820bf34045680251b84934fbd4a14ddd9f26aadc40ba';

describe('Vertrag SCHEMA-rule-catalogs', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne gate", () => {
    expect(S.safeParse({"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: gate mit falschem Typ", () => {
    expect(S.safeParse({"gate":"__falsch__","steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate: lehnt ab ohne catalog", () => {
    expect(S.safeParse({"gate":{"ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate: lehnt ab: catalog mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":12345,"ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate.catalog: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]})).toEqual({"gate":{"catalog":"","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]});
  });
  it("gate: lehnt ab ohne ruleCount", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate: lehnt ab: ruleCount mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":"__falsch__","fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate: lehnt ab ohne fields", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate: lehnt ab: fields mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":"__falsch__"},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate.fields[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":[12345]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("gate.fields[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":[""]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":[""]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]});
  });
  it("gate.fields: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":[]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":[]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]});
  });
  it("lehnt ab ohne steering", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: steering mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":"__falsch__","notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering: lehnt ab ohne catalog", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering: lehnt ab: catalog mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":12345,"ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering.catalog: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"","ruleCount":1,"fields":["beispiel"]},"notInGate":["beispiel"]});
  });
  it("steering: lehnt ab ohne ruleCount", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering: lehnt ab: ruleCount mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":"__falsch__","fields":["beispiel"]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering: lehnt ab ohne fields", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering: lehnt ab: fields mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":"__falsch__"},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering.fields[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":[12345]},"notInGate":["beispiel"]}).success).toBe(false);
  });
  it("steering.fields[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":[""]},"notInGate":["beispiel"]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":[""]},"notInGate":["beispiel"]});
  });
  it("steering.fields: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":[]},"notInGate":["beispiel"]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":[]},"notInGate":["beispiel"]});
  });
  it("lehnt ab ohne notInGate", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]}}).success).toBe(false);
  });
  it("lehnt ab: notInGate mit falschem Typ", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":"__falsch__"}).success).toBe(false);
  });
  it("notInGate[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":[12345]}).success).toBe(false);
  });
  it("notInGate[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":[""]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":[""]});
  });
  it("notInGate: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":[]})).toEqual({"gate":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"steering":{"catalog":"beispiel","ruleCount":1,"fields":["beispiel"]},"notInGate":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
