// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-graph-reseed-antwort → src/surface/write.ts#GraphReseedAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphReseedAnswerSchema as S } from '../../src/surface/write.js';

const INHALT_HASH = '2c3add70d560269a2d1166f80c8613fd1a3e3d23325664900b9b3e8e42f4dbc7';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-graph-reseed-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"reseeded":true,"nodes":1,"edges":1})).toEqual({"reseeded":true,"nodes":1,"edges":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne reseeded", () => {
    expect(S.safeParse({"nodes":1,"edges":1}).success).toBe(false);
  });
  it("lehnt ab: reseeded mit falschem Typ", () => {
    expect(S.safeParse({"reseeded":"__falsch__","nodes":1,"edges":1}).success).toBe(false);
  });
  it("lehnt ab: reseeded außerhalb des Enums", () => {
    expect(S.safeParse({"reseeded":"__ausserhalb__","nodes":1,"edges":1}).success).toBe(false);
  });
  it("reseeded: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","reseeded"]])._zod.def.values as Record<string, unknown>)).toEqual([true]);
  });
  it("lehnt ab ohne nodes", () => {
    expect(S.safeParse({"reseeded":true,"edges":1}).success).toBe(false);
  });
  it("lehnt ab: nodes mit falschem Typ", () => {
    expect(S.safeParse({"reseeded":true,"nodes":"__falsch__","edges":1}).success).toBe(false);
  });
  it("lehnt ab ohne edges", () => {
    expect(S.safeParse({"reseeded":true,"nodes":1}).success).toBe(false);
  });
  it("lehnt ab: edges mit falschem Typ", () => {
    expect(S.safeParse({"reseeded":true,"nodes":1,"edges":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
