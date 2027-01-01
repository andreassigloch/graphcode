// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-wandler-anfrage → src/surface/render-verb.ts#WandlerAufrufSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { WandlerAufrufSchema as S } from '../../src/surface/render-verb.js';

const INHALT_HASH = '3f9347f3ccba53748a5ce828fe872dc429a43489f15ed2969b606f1ab9cf1c25';

describe('Vertrag SCHEMA-wandler-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1})).toEqual({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne programm", () => {
    expect(S.safeParse({"argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1}).success).toBe(false);
  });
  it("lehnt ab: programm mit falschem Typ", () => {
    expect(S.safeParse({"programm":12345,"argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1}).success).toBe(false);
  });
  it("programm: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"programm":"","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1})).toEqual({"programm":"","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1});
  });
  it("lehnt ab ohne argumente", () => {
    expect(S.safeParse({"programm":"beispiel","eingabe":"beispiel","maxPuffer":1}).success).toBe(false);
  });
  it("lehnt ab: argumente mit falschem Typ", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":"__falsch__","eingabe":"beispiel","maxPuffer":1}).success).toBe(false);
  });
  it("argumente[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":[12345],"eingabe":"beispiel","maxPuffer":1}).success).toBe(false);
  });
  it("argumente[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"programm":"beispiel","argumente":[""],"eingabe":"beispiel","maxPuffer":1})).toEqual({"programm":"beispiel","argumente":[""],"eingabe":"beispiel","maxPuffer":1});
  });
  it("argumente: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"programm":"beispiel","argumente":[],"eingabe":"beispiel","maxPuffer":1})).toEqual({"programm":"beispiel","argumente":[],"eingabe":"beispiel","maxPuffer":1});
  });
  it("nimmt an ohne eingabe (optional)", () => {
    expect(S.parse({"programm":"beispiel","argumente":["beispiel"],"maxPuffer":1})).toEqual({"programm":"beispiel","argumente":["beispiel"],"maxPuffer":1});
  });
  it("lehnt ab: eingabe mit falschem Typ", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"],"eingabe":12345,"maxPuffer":1}).success).toBe(false);
  });
  it("eingabe: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"","maxPuffer":1})).toEqual({"programm":"beispiel","argumente":["beispiel"],"eingabe":"","maxPuffer":1});
  });
  it("nimmt an ohne maxPuffer (optional)", () => {
    expect(S.parse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel"})).toEqual({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel"});
  });
  it("lehnt ab: maxPuffer mit falschem Typ", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":"__falsch__"}).success).toBe(false);
  });
  it("maxPuffer: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":0}).success).toBe(false);
  });
  it("maxPuffer: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1})).toEqual({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1});
  });
  it("maxPuffer: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"programm":"beispiel","argumente":["beispiel"],"eingabe":"beispiel","maxPuffer":1,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
