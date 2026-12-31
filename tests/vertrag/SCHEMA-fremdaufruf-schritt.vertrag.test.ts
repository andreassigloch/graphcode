// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-fremdaufruf-schritt → src/surface/tool-context.ts#FremdaufrufSchrittSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { FremdaufrufSchrittSchema as S } from '../../src/surface/tool-context.js';

const INHALT_HASH = 'aeae63730a18f7b3f778be95fce05cca49f28188b1d2c85899e494b4ef13684f';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-fremdaufruf-schritt', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("beginn")).toEqual("beginn");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["beginn","ende","stand"]);
  });
  it("nimmt beginn an", () => {
    expect(S.parse("beginn")).toEqual("beginn");
  });
  it("nimmt ende an", () => {
    expect(S.parse("ende")).toEqual("ende");
  });
  it("nimmt stand an", () => {
    expect(S.parse("stand")).toEqual("stand");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
