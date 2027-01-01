// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-abnehmbare-regeln → src/kernel/measure/focus-set.ts#AbnehmbareRegelnSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AbnehmbareRegelnSchema as S } from '../../src/kernel/measure/focus-set.js';

const INHALT_HASH = '0218a9ac1a8dffde0f326d489cb12d0c4d34d98638c99a373d48130488a1e05f';

describe('Vertrag SCHEMA-abnehmbare-regeln', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"regeln":["beispiel"],"begruendet":["beispiel"]})).toEqual({"regeln":["beispiel"],"begruendet":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne regeln", () => {
    expect(S.safeParse({"begruendet":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: regeln mit falschem Typ", () => {
    expect(S.safeParse({"regeln":"__falsch__","begruendet":["beispiel"]}).success).toBe(false);
  });
  it("regeln[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"regeln":[12345],"begruendet":["beispiel"]}).success).toBe(false);
  });
  it("regeln[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"regeln":[""],"begruendet":["beispiel"]})).toEqual({"regeln":[""],"begruendet":["beispiel"]});
  });
  it("regeln: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"regeln":[],"begruendet":["beispiel"]})).toEqual({"regeln":[],"begruendet":["beispiel"]});
  });
  it("lehnt ab ohne begruendet", () => {
    expect(S.safeParse({"regeln":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: begruendet mit falschem Typ", () => {
    expect(S.safeParse({"regeln":["beispiel"],"begruendet":"__falsch__"}).success).toBe(false);
  });
  it("begruendet[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"regeln":["beispiel"],"begruendet":[12345]}).success).toBe(false);
  });
  it("begruendet[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"regeln":["beispiel"],"begruendet":[""]})).toEqual({"regeln":["beispiel"],"begruendet":[""]});
  });
  it("begruendet: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"regeln":["beispiel"],"begruendet":[]})).toEqual({"regeln":["beispiel"],"begruendet":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
