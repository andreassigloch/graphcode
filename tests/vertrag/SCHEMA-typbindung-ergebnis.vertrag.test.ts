// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-typbindung-ergebnis → src/projections/typbindung.ts#TypbindungErgebnisSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TypbindungErgebnisSchema as S } from '../../src/projections/typbindung.js';

const INHALT_HASH = '76789864e8167432f8c682d4ae1b24a09ed72636a624ff386349d7399e492dd6';

describe('Vertrag SCHEMA-typbindung-ergebnis', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"text":"beispiel","gebunden":["beispiel"]})).toEqual({"text":"beispiel","gebunden":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne text", () => {
    expect(S.safeParse({"gebunden":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"text":12345,"gebunden":["beispiel"]}).success).toBe(false);
  });
  it("text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"text":"","gebunden":["beispiel"]})).toEqual({"text":"","gebunden":["beispiel"]});
  });
  it("lehnt ab ohne gebunden", () => {
    expect(S.safeParse({"text":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: gebunden mit falschem Typ", () => {
    expect(S.safeParse({"text":"beispiel","gebunden":"__falsch__"}).success).toBe(false);
  });
  it("gebunden[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"text":"beispiel","gebunden":[12345]}).success).toBe(false);
  });
  it("gebunden[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"text":"beispiel","gebunden":[""]})).toEqual({"text":"beispiel","gebunden":[""]});
  });
  it("gebunden: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"text":"beispiel","gebunden":[]})).toEqual({"text":"beispiel","gebunden":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"text":"beispiel","gebunden":["beispiel"],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
