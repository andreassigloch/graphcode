// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-typbindung-nicht-pruefbar-anfrage → src/projections/typbindung.ts#TypbindungNichtPruefbarAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TypbindungNichtPruefbarAnfrageSchema as S } from '../../src/projections/typbindung.js';

const INHALT_HASH = 'cea302dc65cf56c1ad2cd42495db510fb47f115aeea4d740ea93696d243a5ee9';

describe('Vertrag SCHEMA-typbindung-nicht-pruefbar-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"faelle":[{"func":"beispiel","grund":"beispiel"}]})).toEqual({"faelle":[{"func":"beispiel","grund":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne faelle", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: faelle mit falschem Typ", () => {
    expect(S.safeParse({"faelle":"__falsch__"}).success).toBe(false);
  });
  it("faelle[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"faelle":["__falsch__"]}).success).toBe(false);
  });
  it("faelle[]: lehnt ab ohne func", () => {
    expect(S.safeParse({"faelle":[{"grund":"beispiel"}]}).success).toBe(false);
  });
  it("faelle[]: lehnt ab: func mit falschem Typ", () => {
    expect(S.safeParse({"faelle":[{"func":12345,"grund":"beispiel"}]}).success).toBe(false);
  });
  it("faelle[].func: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"faelle":[{"func":"","grund":"beispiel"}]})).toEqual({"faelle":[{"func":"","grund":"beispiel"}]});
  });
  it("faelle[]: lehnt ab ohne grund", () => {
    expect(S.safeParse({"faelle":[{"func":"beispiel"}]}).success).toBe(false);
  });
  it("faelle[]: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"faelle":[{"func":"beispiel","grund":12345}]}).success).toBe(false);
  });
  it("faelle[].grund: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"faelle":[{"func":"beispiel","grund":""}]})).toEqual({"faelle":[{"func":"beispiel","grund":""}]});
  });
  it("faelle: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"faelle":[]}).success).toBe(false);
  });
  it("faelle: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"faelle":[{"func":"beispiel","grund":"beispiel"}]})).toEqual({"faelle":[{"func":"beispiel","grund":"beispiel"}]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
