// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rules-get-violations-input → src/projections/report.ts#RulesGetViolationsInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RulesGetViolationsInputSchema as S } from '../../src/projections/report.js';

const INHALT_HASH = 'ed39714f76bef4891eba646fc431d891aaa3082a8d33b1ea249fb9468b6668f0';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-rules-get-violations-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"severity":"error","detail":"summary","scope":"session"})).toEqual({"severity":"error","detail":"summary","scope":"session"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne severity (optional)", () => {
    expect(S.parse({"detail":"summary","scope":"session"})).toEqual({"detail":"summary","scope":"session"});
  });
  it("lehnt ab: severity mit falschem Typ", () => {
    expect(S.safeParse({"severity":12345,"detail":"summary","scope":"session"}).success).toBe(false);
  });
  it("lehnt ab: severity außerhalb des Enums", () => {
    expect(S.safeParse({"severity":"__ausserhalb__","detail":"summary","scope":"session"}).success).toBe(false);
  });
  it("severity: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","severity"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["error","warning","info"]);
  });
  it("nimmt an ohne detail (optional)", () => {
    expect(S.parse({"severity":"error","scope":"session"})).toEqual({"severity":"error","detail":"grouped","scope":"session"});
  });
  it("lehnt ab: detail mit falschem Typ", () => {
    expect(S.safeParse({"severity":"error","detail":12345,"scope":"session"}).success).toBe(false);
  });
  it("lehnt ab: detail außerhalb des Enums", () => {
    expect(S.safeParse({"severity":"error","detail":"__ausserhalb__","scope":"session"}).success).toBe(false);
  });
  it("detail: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","detail"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["summary","full","grouped"]);
  });
  it("nimmt an ohne scope (optional)", () => {
    expect(S.parse({"severity":"error","detail":"summary"})).toEqual({"severity":"error","detail":"summary","scope":"session"});
  });
  it("lehnt ab: scope mit falschem Typ", () => {
    expect(S.safeParse({"severity":"error","detail":"summary","scope":12345}).success).toBe(false);
  });
  it("lehnt ab: scope außerhalb des Enums", () => {
    expect(S.safeParse({"severity":"error","detail":"summary","scope":"__ausserhalb__"}).success).toBe(false);
  });
  it("scope: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","scope"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["session","all"]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
