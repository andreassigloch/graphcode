// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-frame-text-language → src/kernel/config.ts#FrameTextLanguageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { FrameTextLanguageSchema as S } from '../../src/kernel/config.js';

const INHALT_HASH = '9142566c165d1f97a9817173439d59be78d5c13124a950b266f6d293d52ee7d7';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-frame-text-language', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("de")).toEqual("de");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["de","en"]);
  });
  it("nimmt de an", () => {
    expect(S.parse("de")).toEqual("de");
  });
  it("nimmt en an", () => {
    expect(S.parse("en")).toEqual("en");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
