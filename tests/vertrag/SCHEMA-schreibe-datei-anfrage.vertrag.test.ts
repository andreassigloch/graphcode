// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-schreibe-datei-anfrage → src/kernel/datei.ts#SchreibeDateiAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SchreibeDateiAnfrageSchema as S } from '../../src/kernel/datei.js';

const INHALT_HASH = 'efb0c00cdd30cea74cc204e414702a2ae418a467e0cd3c49aa10a4ab1055818a';

describe('Vertrag SCHEMA-schreibe-datei-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"pfad":"beispiel","text":"beispiel"})).toEqual({"pfad":"beispiel","text":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne pfad", () => {
    expect(S.safeParse({"text":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: pfad mit falschem Typ", () => {
    expect(S.safeParse({"pfad":12345,"text":"beispiel"}).success).toBe(false);
  });
  it("pfad: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"pfad":"","text":"beispiel"}).success).toBe(false);
  });
  it("pfad: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"pfad":"x","text":"beispiel"})).toEqual({"pfad":"x","text":"beispiel"});
  });
  it("lehnt ab ohne text", () => {
    expect(S.safeParse({"pfad":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"pfad":"beispiel","text":12345}).success).toBe(false);
  });
  it("text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"pfad":"beispiel","text":""})).toEqual({"pfad":"beispiel","text":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
