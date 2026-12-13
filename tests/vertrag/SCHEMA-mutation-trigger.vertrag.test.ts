// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-mutation-trigger → src/projections/trajectory.ts#MutationTriggerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { MutationTriggerSchema as S } from '../../src/projections/trajectory.js';

const INHALT_HASH = '78604868622fd76ff585f7c808e1a3e6c592d166af5e85b13d6816d6d812bddd';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-mutation-trigger', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("human-order")).toEqual("human-order");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["human-order","agent-round"]);
  });
  it("nimmt human-order an", () => {
    expect(S.parse("human-order")).toEqual("human-order");
  });
  it("nimmt agent-round an", () => {
    expect(S.parse("agent-round")).toEqual("agent-round");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
