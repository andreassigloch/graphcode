// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-policy-source → src/kernel/config.ts#PolicySourceSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { PolicySourceSchema as S } from '../../src/kernel/config.js';

const INHALT_HASH = 'ce920d06a4f5ab75068001f4c8c637d4dbd927a84eb41b3dc772a1df992b9472';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-policy-source', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("config")).toEqual("config");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["config","default"]);
  });
  it("nimmt config an", () => {
    expect(S.parse("config")).toEqual("config");
  });
  it("nimmt default an", () => {
    expect(S.parse("default")).toEqual("default");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
