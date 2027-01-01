// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-subgraph-anfrage → src/kernel/harness-handle-contract.ts#SubgraphAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SubgraphAnfrageSchema as S } from '../../src/kernel/harness-handle-contract.js';

const INHALT_HASH = '6829692c3818e9ecb9c6f0fbc8b84869cc397e080510ffdba49ab19b76a22c6c';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-subgraph-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"rootId":"beispiel","depth":1,"direction":"in"})).toEqual({"rootId":"beispiel","depth":1,"direction":"in"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne rootId", () => {
    expect(S.safeParse({"depth":1,"direction":"in"}).success).toBe(false);
  });
  it("lehnt ab: rootId mit falschem Typ", () => {
    expect(S.safeParse({"rootId":12345,"depth":1,"direction":"in"}).success).toBe(false);
  });
  it("rootId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rootId":"","depth":1,"direction":"in"})).toEqual({"rootId":"","depth":1,"direction":"in"});
  });
  it("lehnt ab ohne depth", () => {
    expect(S.safeParse({"rootId":"beispiel","direction":"in"}).success).toBe(false);
  });
  it("lehnt ab: depth mit falschem Typ", () => {
    expect(S.safeParse({"rootId":"beispiel","depth":"__falsch__","direction":"in"}).success).toBe(false);
  });
  it("lehnt ab ohne direction", () => {
    expect(S.safeParse({"rootId":"beispiel","depth":1}).success).toBe(false);
  });
  it("lehnt ab: direction mit falschem Typ", () => {
    expect(S.safeParse({"rootId":"beispiel","depth":1,"direction":12345}).success).toBe(false);
  });
  it("lehnt ab: direction außerhalb des Enums", () => {
    expect(S.safeParse({"rootId":"beispiel","depth":1,"direction":"__ausserhalb__"}).success).toBe(false);
  });
  it("direction: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","direction"]])._zod.def.entries as Record<string, unknown>)).toEqual(["in","out","both"]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
