// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-expand-input → src/surface/read.ts#GraphExpandInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphExpandInputSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = '80d0fc3989b3a0e38cf11f1a6182e22c112ab05ec42562feeb59c54e4ce4f7d3';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-expand-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"uid":"beispiel","branch":"callers","depth":1})).toEqual({"uid":"beispiel","branch":"callers","depth":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne uid", () => {
    expect(S.safeParse({"branch":"callers","depth":1}).success).toBe(false);
  });
  it("lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"uid":12345,"branch":"callers","depth":1}).success).toBe(false);
  });
  it("uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"uid":"","branch":"callers","depth":1})).toEqual({"uid":"","branch":"callers","depth":1});
  });
  it("nimmt an ohne branch (optional)", () => {
    expect(S.parse({"uid":"beispiel","depth":1})).toEqual({"uid":"beispiel","branch":"all","depth":1});
  });
  it("lehnt ab: branch mit falschem Typ", () => {
    expect(S.safeParse({"uid":"beispiel","branch":12345,"depth":1}).success).toBe(false);
  });
  it("lehnt ab: branch außerhalb des Enums", () => {
    expect(S.safeParse({"uid":"beispiel","branch":"__ausserhalb__","depth":1}).success).toBe(false);
  });
  it("branch: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","branch"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["callers","traces","tests","all"]);
  });
  it("nimmt an ohne depth (optional)", () => {
    expect(S.parse({"uid":"beispiel","branch":"callers"})).toEqual({"uid":"beispiel","branch":"callers","depth":2});
  });
  it("lehnt ab: depth mit falschem Typ", () => {
    expect(S.safeParse({"uid":"beispiel","branch":"callers","depth":"__falsch__"}).success).toBe(false);
  });
  it("depth: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"uid":"beispiel","branch":"callers","depth":0}).success).toBe(false);
  });
  it("depth: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"uid":"beispiel","branch":"callers","depth":1})).toEqual({"uid":"beispiel","branch":"callers","depth":1});
  });
  it("depth: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"uid":"beispiel","branch":"callers","depth":1.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"uid":"beispiel","branch":"callers","depth":1,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
