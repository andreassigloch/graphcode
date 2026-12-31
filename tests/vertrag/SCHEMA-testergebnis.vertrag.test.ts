// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-testergebnis → src/projections/verification-report.ts#TestErgebnisSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TestErgebnisSchema as S } from '../../src/projections/verification-report.js';

const INHALT_HASH = '3db78ed38da2b5aa527c7e058897e7dfce461d49a37d37fb8ae590fa050f8ec5';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-testergebnis', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("passed")).toEqual("passed");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["passed","failed","skipped","pending","not-run"]);
  });
  it("nimmt passed an", () => {
    expect(S.parse("passed")).toEqual("passed");
  });
  it("nimmt failed an", () => {
    expect(S.parse("failed")).toEqual("failed");
  });
  it("nimmt skipped an", () => {
    expect(S.parse("skipped")).toEqual("skipped");
  });
  it("nimmt pending an", () => {
    expect(S.parse("pending")).toEqual("pending");
  });
  it("nimmt not-run an", () => {
    expect(S.parse("not-run")).toEqual("not-run");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
