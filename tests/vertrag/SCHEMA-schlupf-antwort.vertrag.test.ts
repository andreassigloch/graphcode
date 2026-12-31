// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-schlupf-antwort → src/projections/test-schlupf.ts#SchlupfAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SchlupfAntwortSchema as S } from '../../src/projections/test-schlupf.js';

const INHALT_HASH = '3b2d050966da4e61b17fab581973cbd29fb78a175ffe14c9f9a88a75a7b07d7f';

describe('Vertrag SCHEMA-schlupf-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"schlupf":["beispiel"],"schlupfNurGraph":["beispiel"]})).toEqual({"schlupf":["beispiel"],"schlupfNurGraph":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne schlupf", () => {
    expect(S.safeParse({"schlupfNurGraph":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: schlupf mit falschem Typ", () => {
    expect(S.safeParse({"schlupf":"__falsch__","schlupfNurGraph":["beispiel"]}).success).toBe(false);
  });
  it("schlupf[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"schlupf":[12345],"schlupfNurGraph":["beispiel"]}).success).toBe(false);
  });
  it("schlupf[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"schlupf":[""],"schlupfNurGraph":["beispiel"]})).toEqual({"schlupf":[""],"schlupfNurGraph":["beispiel"]});
  });
  it("schlupf: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"schlupf":[],"schlupfNurGraph":["beispiel"]})).toEqual({"schlupf":[],"schlupfNurGraph":["beispiel"]});
  });
  it("lehnt ab ohne schlupfNurGraph", () => {
    expect(S.safeParse({"schlupf":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: schlupfNurGraph mit falschem Typ", () => {
    expect(S.safeParse({"schlupf":["beispiel"],"schlupfNurGraph":"__falsch__"}).success).toBe(false);
  });
  it("schlupfNurGraph[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"schlupf":["beispiel"],"schlupfNurGraph":[12345]}).success).toBe(false);
  });
  it("schlupfNurGraph[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"schlupf":["beispiel"],"schlupfNurGraph":[""]})).toEqual({"schlupf":["beispiel"],"schlupfNurGraph":[""]});
  });
  it("schlupfNurGraph: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"schlupf":["beispiel"],"schlupfNurGraph":[]})).toEqual({"schlupf":["beispiel"],"schlupfNurGraph":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
