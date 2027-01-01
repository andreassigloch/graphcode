// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-wandler-antwort → src/surface/render-verb.ts#WandlerAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { WandlerAntwortSchema as S } from '../../src/surface/render-verb.js';

const INHALT_HASH = '51db4db4c52b663898952a5fb2a398fe299ab76a2e8bddd015129b4bb60cbace';

describe('Vertrag SCHEMA-wandler-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"status":1,"signal":"beispiel","stderr":"beispiel"})).toEqual({"status":1,"signal":"beispiel","stderr":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne status", () => {
    expect(S.safeParse({"signal":"beispiel","stderr":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: status mit falschem Typ", () => {
    expect(S.safeParse({"status":"__falsch__","signal":"beispiel","stderr":"beispiel"}).success).toBe(false);
  });
  it("status: nimmt null an", () => {
    expect(S.parse({"status":null,"signal":"beispiel","stderr":"beispiel"})).toEqual({"status":null,"signal":"beispiel","stderr":"beispiel"});
  });
  it("status: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"status":1.5,"signal":"beispiel","stderr":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne signal", () => {
    expect(S.safeParse({"status":1,"stderr":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: signal mit falschem Typ", () => {
    expect(S.safeParse({"status":1,"signal":12345,"stderr":"beispiel"}).success).toBe(false);
  });
  it("signal: nimmt null an", () => {
    expect(S.parse({"status":1,"signal":null,"stderr":"beispiel"})).toEqual({"status":1,"signal":null,"stderr":"beispiel"});
  });
  it("signal: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"status":1,"signal":"","stderr":"beispiel"})).toEqual({"status":1,"signal":"","stderr":"beispiel"});
  });
  it("lehnt ab ohne stderr", () => {
    expect(S.safeParse({"status":1,"signal":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: stderr mit falschem Typ", () => {
    expect(S.safeParse({"status":1,"signal":"beispiel","stderr":12345}).success).toBe(false);
  });
  it("stderr: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"status":1,"signal":"beispiel","stderr":""})).toEqual({"status":1,"signal":"beispiel","stderr":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"status":1,"signal":"beispiel","stderr":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
