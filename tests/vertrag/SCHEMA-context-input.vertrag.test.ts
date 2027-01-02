// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-context-input → src/surface/read.ts#GraphContextInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphContextInputSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = '08d1ebaf84db5e169fbd14411297fafd346f5a067c68798350347dd2e69a03de';

describe('Vertrag SCHEMA-context-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"uid":"beispiel","depth":1})).toEqual({"uid":"beispiel","depth":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne uid", () => {
    expect(S.safeParse({"depth":1}).success).toBe(false);
  });
  it("lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"uid":12345,"depth":1}).success).toBe(false);
  });
  it("uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"uid":"","depth":1})).toEqual({"uid":"","depth":1});
  });
  it("nimmt an ohne depth (optional)", () => {
    expect(S.parse({"uid":"beispiel"})).toEqual({"uid":"beispiel","depth":1});
  });
  it("lehnt ab: depth mit falschem Typ", () => {
    expect(S.safeParse({"uid":"beispiel","depth":"__falsch__"}).success).toBe(false);
  });
  it("depth: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"uid":"beispiel","depth":0}).success).toBe(false);
  });
  it("depth: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"uid":"beispiel","depth":1})).toEqual({"uid":"beispiel","depth":1});
  });
  it("depth: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"uid":"beispiel","depth":1.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"uid":"beispiel","depth":1,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
