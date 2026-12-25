// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vitest-dateien → src/projections/verification-report.ts#VitestDateienSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VitestDateienSchema as S } from '../../src/projections/verification-report.js';

const INHALT_HASH = '89562ab18c9d70dca288c97b061d1fa1acb90ab26e83f960132041593ef9d6df';

describe('Vertrag SCHEMA-vitest-dateien', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"name":"beispiel","status":"beispiel","faelle":["beispiel"],"dauerMs":1}])).toEqual([{"name":"beispiel","status":"beispiel","faelle":["beispiel"],"dauerMs":1}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne name", () => {
    expect(S.safeParse([{"status":"beispiel","faelle":["beispiel"],"dauerMs":1}]).success).toBe(false);
  });
  it("[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse([{"name":12345,"status":"beispiel","faelle":["beispiel"],"dauerMs":1}]).success).toBe(false);
  });
  it("[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"name":"","status":"beispiel","faelle":["beispiel"],"dauerMs":1}])).toEqual([{"name":"","status":"beispiel","faelle":["beispiel"],"dauerMs":1}]);
  });
  it("[]: lehnt ab ohne status", () => {
    expect(S.safeParse([{"name":"beispiel","faelle":["beispiel"],"dauerMs":1}]).success).toBe(false);
  });
  it("[]: lehnt ab: status mit falschem Typ", () => {
    expect(S.safeParse([{"name":"beispiel","status":12345,"faelle":["beispiel"],"dauerMs":1}]).success).toBe(false);
  });
  it("[].status: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"name":"beispiel","status":"","faelle":["beispiel"],"dauerMs":1}])).toEqual([{"name":"beispiel","status":"","faelle":["beispiel"],"dauerMs":1}]);
  });
  it("[]: lehnt ab ohne faelle", () => {
    expect(S.safeParse([{"name":"beispiel","status":"beispiel","dauerMs":1}]).success).toBe(false);
  });
  it("[]: lehnt ab: faelle mit falschem Typ", () => {
    expect(S.safeParse([{"name":"beispiel","status":"beispiel","faelle":"__falsch__","dauerMs":1}]).success).toBe(false);
  });
  it("[].faelle[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse([{"name":"beispiel","status":"beispiel","faelle":[12345],"dauerMs":1}]).success).toBe(false);
  });
  it("[].faelle[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"name":"beispiel","status":"beispiel","faelle":[""],"dauerMs":1}])).toEqual([{"name":"beispiel","status":"beispiel","faelle":[""],"dauerMs":1}]);
  });
  it("[].faelle: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([{"name":"beispiel","status":"beispiel","faelle":[],"dauerMs":1}])).toEqual([{"name":"beispiel","status":"beispiel","faelle":[],"dauerMs":1}]);
  });
  it("[]: nimmt an ohne dauerMs (optional)", () => {
    expect(S.parse([{"name":"beispiel","status":"beispiel","faelle":["beispiel"]}])).toEqual([{"name":"beispiel","status":"beispiel","faelle":["beispiel"]}]);
  });
  it("[]: lehnt ab: dauerMs mit falschem Typ", () => {
    expect(S.safeParse([{"name":"beispiel","status":"beispiel","faelle":["beispiel"],"dauerMs":"__falsch__"}]).success).toBe(false);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
