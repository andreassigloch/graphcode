// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-git-anfrage → src/projections/git.ts#GitAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GitAnfrageSchema as S } from '../../src/projections/git.js';

const INHALT_HASH = '081ad36ef25b01a06154ac24ea979949c7844e5c418d1eccefcb901281984982';

describe('Vertrag SCHEMA-git-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true})).toEqual({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne argumente", () => {
    expect(S.safeParse({"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true}).success).toBe(false);
  });
  it("lehnt ab: argumente mit falschem Typ", () => {
    expect(S.safeParse({"argumente":"__falsch__","ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true}).success).toBe(false);
  });
  it("argumente[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"argumente":[12345],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true}).success).toBe(false);
  });
  it("argumente[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"argumente":[""],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true})).toEqual({"argumente":[""],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true});
  });
  it("argumente: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"argumente":[],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true})).toEqual({"argumente":[],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true});
  });
  it("nimmt an ohne ordner (optional)", () => {
    expect(S.parse({"argumente":["beispiel"],"maxPuffer":1,"fehlerausgabeErfassen":true})).toEqual({"argumente":["beispiel"],"maxPuffer":1,"fehlerausgabeErfassen":true});
  });
  it("lehnt ab: ordner mit falschem Typ", () => {
    expect(S.safeParse({"argumente":["beispiel"],"ordner":12345,"maxPuffer":1,"fehlerausgabeErfassen":true}).success).toBe(false);
  });
  it("ordner: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"argumente":["beispiel"],"ordner":"","maxPuffer":1,"fehlerausgabeErfassen":true})).toEqual({"argumente":["beispiel"],"ordner":"","maxPuffer":1,"fehlerausgabeErfassen":true});
  });
  it("nimmt an ohne maxPuffer (optional)", () => {
    expect(S.parse({"argumente":["beispiel"],"ordner":"beispiel","fehlerausgabeErfassen":true})).toEqual({"argumente":["beispiel"],"ordner":"beispiel","fehlerausgabeErfassen":true});
  });
  it("lehnt ab: maxPuffer mit falschem Typ", () => {
    expect(S.safeParse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":"__falsch__","fehlerausgabeErfassen":true}).success).toBe(false);
  });
  it("maxPuffer: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":0,"fehlerausgabeErfassen":true}).success).toBe(false);
  });
  it("maxPuffer: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true})).toEqual({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true});
  });
  it("maxPuffer: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1.5,"fehlerausgabeErfassen":true}).success).toBe(false);
  });
  it("nimmt an ohne fehlerausgabeErfassen (optional)", () => {
    expect(S.parse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1})).toEqual({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1});
  });
  it("lehnt ab: fehlerausgabeErfassen mit falschem Typ", () => {
    expect(S.safeParse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":"__falsch__"}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"argumente":["beispiel"],"ordner":"beispiel","maxPuffer":1,"fehlerausgabeErfassen":true,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
