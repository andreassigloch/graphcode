// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-umfang → src/kernel/measure/working-set.ts#UmfangSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { UmfangSchema as S } from '../../src/kernel/measure/working-set.js';

const INHALT_HASH = 'b3bd21a81b2a26b2c124667d8430e2986a7616bb0d22adf2e20a0b263aad296e';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-umfang', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"art":"arbeitsmenge","elemente":1,"ausserhalb":1})).toEqual({"art":"arbeitsmenge","elemente":1,"ausserhalb":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne art", () => {
    expect(S.safeParse({"elemente":1,"ausserhalb":1}).success).toBe(false);
  });
  it("lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"art":12345,"elemente":1,"ausserhalb":1}).success).toBe(false);
  });
  it("lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"art":"__ausserhalb__","elemente":1,"ausserhalb":1}).success).toBe(false);
  });
  it("art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["arbeitsmenge","ganzes-modell"]);
  });
  it("lehnt ab ohne elemente", () => {
    expect(S.safeParse({"art":"arbeitsmenge","ausserhalb":1}).success).toBe(false);
  });
  it("lehnt ab: elemente mit falschem Typ", () => {
    expect(S.safeParse({"art":"arbeitsmenge","elemente":"__falsch__","ausserhalb":1}).success).toBe(false);
  });
  it("lehnt ab ohne ausserhalb", () => {
    expect(S.safeParse({"art":"arbeitsmenge","elemente":1}).success).toBe(false);
  });
  it("lehnt ab: ausserhalb mit falschem Typ", () => {
    expect(S.safeParse({"art":"arbeitsmenge","elemente":1,"ausserhalb":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
