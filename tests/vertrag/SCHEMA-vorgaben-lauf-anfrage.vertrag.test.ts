// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vorgaben-lauf-anfrage → src/surface/vorgaben-verb.ts#VorgabenLaufAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VorgabenLaufAnfrageSchema as S } from '../../src/surface/vorgaben-verb.js';

const INHALT_HASH = '766b662824db79dffc63f9a46993ac4718190b2240b2fce40b1bc2ec1a64774b';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-vorgaben-lauf-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel"})).toEqual({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel"})).toEqual({"repoRoot":"x","stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel"});
  });
  it("lehnt ab ohne stand", () => {
    expect(S.safeParse({"repoRoot":"beispiel","seit":"beispiel","abDatei":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: stand mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","stand":12345,"seit":"beispiel","abDatei":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: stand außerhalb des Enums", () => {
    expect(S.safeParse({"repoRoot":"beispiel","stand":"__ausserhalb__","seit":"beispiel","abDatei":"beispiel"}).success).toBe(false);
  });
  it("stand: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","stand"]])._zod.def.entries as Record<string, unknown>)).toEqual(["arbeitsbaum","index","commits"]);
  });
  it("nimmt an ohne seit (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","stand":"arbeitsbaum","abDatei":"beispiel"})).toEqual({"repoRoot":"beispiel","stand":"arbeitsbaum","abDatei":"beispiel"});
  });
  it("lehnt ab: seit mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":12345,"abDatei":"beispiel"}).success).toBe(false);
  });
  it("seit: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"","abDatei":"beispiel"})).toEqual({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"","abDatei":"beispiel"});
  });
  it("nimmt an ohne abDatei (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel"})).toEqual({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel"});
  });
  it("lehnt ab: abDatei mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel","abDatei":12345}).success).toBe(false);
  });
  it("abDatei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel","abDatei":""})).toEqual({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel","abDatei":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","stand":"arbeitsbaum","seit":"beispiel","abDatei":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
