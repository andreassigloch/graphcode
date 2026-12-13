// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-edit-source → src/projections/trajectory.ts#EditSourceSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { EditSourceSchema as S } from '../../src/projections/trajectory.js';

const INHALT_HASH = '746ca0bced77904566d9903d25959ecc7239342ad9cb2e03e13918d03ab841aa';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-edit-source', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("suggestion-template")).toEqual("suggestion-template");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["suggestion-template","authored"]);
  });
  it("nimmt suggestion-template an", () => {
    expect(S.parse("suggestion-template")).toEqual("suggestion-template");
  });
  it("nimmt authored an", () => {
    expect(S.parse("authored")).toEqual("authored");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
