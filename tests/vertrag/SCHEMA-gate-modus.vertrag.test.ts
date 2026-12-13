// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-gate-modus → src/kernel/gate-modus.ts#GateModusSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GateModusSchema as S } from '../../src/kernel/gate-modus.js';

const INHALT_HASH = 'aefb6f0dacee0cbf4880f8c0346697970dc0e6925aac8bb4994f4b21366b9e0b';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-gate-modus', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("normal")).toEqual("normal");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["normal","import"]);
  });
  it("nimmt normal an", () => {
    expect(S.parse("normal")).toEqual("normal");
  });
  it("nimmt import an", () => {
    expect(S.parse("import")).toEqual("import");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
