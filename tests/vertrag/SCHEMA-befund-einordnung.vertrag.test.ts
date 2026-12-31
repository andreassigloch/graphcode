// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-befund-einordnung → src/kernel/measure/focus-set.ts#BefundEinordnungSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { BefundEinordnungSchema as S } from '../../src/kernel/measure/focus-set.js';

const INHALT_HASH = '030424267b93e8f3ca9bbe44331ef3ad30bd457a8ac1943eb63d0d56a728dbc5';

describe('Vertrag SCHEMA-befund-einordnung', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"zaehlt":true,"abgenommen":true,"blockiert":true,"rang":0}])).toEqual([{"zaehlt":true,"abgenommen":true,"blockiert":true,"rang":0}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne zaehlt", () => {
    expect(S.safeParse([{"abgenommen":true,"blockiert":true,"rang":0}]).success).toBe(false);
  });
  it("[]: lehnt ab: zaehlt mit falschem Typ", () => {
    expect(S.safeParse([{"zaehlt":"__falsch__","abgenommen":true,"blockiert":true,"rang":0}]).success).toBe(false);
  });
  it("[]: lehnt ab ohne abgenommen", () => {
    expect(S.safeParse([{"zaehlt":true,"blockiert":true,"rang":0}]).success).toBe(false);
  });
  it("[]: lehnt ab: abgenommen mit falschem Typ", () => {
    expect(S.safeParse([{"zaehlt":true,"abgenommen":"__falsch__","blockiert":true,"rang":0}]).success).toBe(false);
  });
  it("[]: lehnt ab ohne blockiert", () => {
    expect(S.safeParse([{"zaehlt":true,"abgenommen":true,"rang":0}]).success).toBe(false);
  });
  it("[]: lehnt ab: blockiert mit falschem Typ", () => {
    expect(S.safeParse([{"zaehlt":true,"abgenommen":true,"blockiert":"__falsch__","rang":0}]).success).toBe(false);
  });
  it("[]: lehnt ab ohne rang", () => {
    expect(S.safeParse([{"zaehlt":true,"abgenommen":true,"blockiert":true}]).success).toBe(false);
  });
  it("[]: lehnt ab: rang mit falschem Typ", () => {
    expect(S.safeParse([{"zaehlt":true,"abgenommen":true,"blockiert":true,"rang":"__falsch__"}]).success).toBe(false);
  });
  it("[].rang: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse([{"zaehlt":true,"abgenommen":true,"blockiert":true,"rang":-1}]).success).toBe(false);
  });
  it("[].rang: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse([{"zaehlt":true,"abgenommen":true,"blockiert":true,"rang":0}])).toEqual([{"zaehlt":true,"abgenommen":true,"blockiert":true,"rang":0}]);
  });
  it("[].rang: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse([{"zaehlt":true,"abgenommen":true,"blockiert":true,"rang":0.5}]).success).toBe(false);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
