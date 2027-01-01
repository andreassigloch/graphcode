// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-programm-anfrage → src/surface/programm-lauf-contract.ts#ProgrammAufrufSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ProgrammAufrufSchema as S } from '../../src/surface/programm-lauf-contract.js';

const INHALT_HASH = '64575da41a52e8b807efc368b6f64bd79595f4059b775e23c8d2f09a97150c51';

describe('Vertrag SCHEMA-programm-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"programm":"beispiel","argumente":["beispiel"],"ordner":"beispiel"})).toEqual({"programm":"beispiel","argumente":["beispiel"],"ordner":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne programm", () => {
    expect(S.safeParse({"argumente":["beispiel"],"ordner":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: programm mit falschem Typ", () => {
    expect(S.safeParse({"programm":12345,"argumente":["beispiel"],"ordner":"beispiel"}).success).toBe(false);
  });
  it("programm: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"programm":"","argumente":["beispiel"],"ordner":"beispiel"})).toEqual({"programm":"","argumente":["beispiel"],"ordner":"beispiel"});
  });
  it("lehnt ab ohne argumente", () => {
    expect(S.safeParse({"programm":"beispiel","ordner":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: argumente mit falschem Typ", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":"__falsch__","ordner":"beispiel"}).success).toBe(false);
  });
  it("argumente[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":[12345],"ordner":"beispiel"}).success).toBe(false);
  });
  it("argumente[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"programm":"beispiel","argumente":[""],"ordner":"beispiel"})).toEqual({"programm":"beispiel","argumente":[""],"ordner":"beispiel"});
  });
  it("argumente: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"programm":"beispiel","argumente":[],"ordner":"beispiel"})).toEqual({"programm":"beispiel","argumente":[],"ordner":"beispiel"});
  });
  it("lehnt ab ohne ordner", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: ordner mit falschem Typ", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"],"ordner":12345}).success).toBe(false);
  });
  it("ordner: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"programm":"beispiel","argumente":["beispiel"],"ordner":""})).toEqual({"programm":"beispiel","argumente":["beispiel"],"ordner":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"],"ordner":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
