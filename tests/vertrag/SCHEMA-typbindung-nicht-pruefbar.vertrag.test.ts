// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-typbindung-nicht-pruefbar → src/projections/typbindung.ts#TypbindungNichtPruefbarSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TypbindungNichtPruefbarSchema as S } from '../../src/projections/typbindung.js';

const INHALT_HASH = '089311d79e0df1b95452f3981ee2e88c5c9f570252176c13910b6568d0bffea5';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-typbindung-nicht-pruefbar', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":"beispiel"})).toEqual({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne name", () => {
    expect(S.safeParse({"faelle":[{"func":"beispiel","grund":"beispiel"}],"message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"name":12345,"faelle":[{"func":"beispiel","grund":"beispiel"}],"message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: name außerhalb des Enums", () => {
    expect(S.safeParse({"name":"__ausserhalb__","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":"beispiel"}).success).toBe(false);
  });
  it("name: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","name"]])._zod.def.values as Record<string, unknown>)).toEqual(["TypbindungNichtPruefbar"]);
  });
  it("lehnt ab ohne faelle", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: faelle mit falschem Typ", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":"__falsch__","message":"beispiel"}).success).toBe(false);
  });
  it("faelle[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":["__falsch__"],"message":"beispiel"}).success).toBe(false);
  });
  it("faelle[]: lehnt ab ohne func", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":[{"grund":"beispiel"}],"message":"beispiel"}).success).toBe(false);
  });
  it("faelle[]: lehnt ab: func mit falschem Typ", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":[{"func":12345,"grund":"beispiel"}],"message":"beispiel"}).success).toBe(false);
  });
  it("faelle[].func: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"","grund":"beispiel"}],"message":"beispiel"})).toEqual({"name":"TypbindungNichtPruefbar","faelle":[{"func":"","grund":"beispiel"}],"message":"beispiel"});
  });
  it("faelle[]: lehnt ab ohne grund", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel"}],"message":"beispiel"}).success).toBe(false);
  });
  it("faelle[]: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":12345}],"message":"beispiel"}).success).toBe(false);
  });
  it("faelle[].grund: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":""}],"message":"beispiel"})).toEqual({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":""}],"message":"beispiel"});
  });
  it("faelle: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":[],"message":"beispiel"}).success).toBe(false);
  });
  it("faelle: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":"beispiel"})).toEqual({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":"beispiel"});
  });
  it("lehnt ab ohne message", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":12345}).success).toBe(false);
  });
  it("message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":""})).toEqual({"name":"TypbindungNichtPruefbar","faelle":[{"func":"beispiel","grund":"beispiel"}],"message":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
