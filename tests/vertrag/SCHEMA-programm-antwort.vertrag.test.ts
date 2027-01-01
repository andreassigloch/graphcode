// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-programm-antwort → src/surface/programm-lauf-contract.ts#ProgrammErgebnisSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ProgrammErgebnisSchema as S } from '../../src/surface/programm-lauf-contract.js';

const INHALT_HASH = 'b87f0ffef4b05b82684893bd1619ad37c1ef7094fe3d0199f4e9ce8eff0d3d56';

describe('Vertrag SCHEMA-programm-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"status":1,"stdout":"beispiel","stderr":"beispiel"})).toEqual({"status":1,"stdout":"beispiel","stderr":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne status", () => {
    expect(S.safeParse({"stdout":"beispiel","stderr":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: status mit falschem Typ", () => {
    expect(S.safeParse({"status":"__falsch__","stdout":"beispiel","stderr":"beispiel"}).success).toBe(false);
  });
  it("status: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"status":1.5,"stdout":"beispiel","stderr":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne stdout", () => {
    expect(S.safeParse({"status":1,"stderr":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: stdout mit falschem Typ", () => {
    expect(S.safeParse({"status":1,"stdout":12345,"stderr":"beispiel"}).success).toBe(false);
  });
  it("stdout: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"status":1,"stdout":"","stderr":"beispiel"})).toEqual({"status":1,"stdout":"","stderr":"beispiel"});
  });
  it("lehnt ab ohne stderr", () => {
    expect(S.safeParse({"status":1,"stdout":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: stderr mit falschem Typ", () => {
    expect(S.safeParse({"status":1,"stdout":"beispiel","stderr":12345}).success).toBe(false);
  });
  it("stderr: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"status":1,"stdout":"beispiel","stderr":""})).toEqual({"status":1,"stdout":"beispiel","stderr":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"status":1,"stdout":"beispiel","stderr":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
