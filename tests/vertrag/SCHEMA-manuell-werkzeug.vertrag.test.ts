// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-manuell-werkzeug → src/kernel/measure/test-selection.ts#ManuellWerkzeugSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ManuellWerkzeugSchema as S } from '../../src/kernel/measure/test-selection.js';

const INHALT_HASH = 'd18492d05cd3c797713570b53936d802e245d3bd093fc3ccdae1d2b75c0ac277';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-manuell-werkzeug', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("manuell")).toEqual("manuell");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.values as Record<string, unknown>)).toEqual(["manuell"]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
