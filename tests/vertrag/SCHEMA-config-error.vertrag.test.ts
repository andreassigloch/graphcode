// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-config-error → src/kernel/config.ts#ConfigErrorSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ConfigErrorSchema as S } from '../../src/kernel/config.js';

const INHALT_HASH = 'cc6eacd953c492ed7e44634d8d01854677dcdc73107930367bd234b4d2d7adc8';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-config-error', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"name":"ConfigError","path":"beispiel","message":"beispiel"})).toEqual({"name":"ConfigError","path":"beispiel","message":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne name", () => {
    expect(S.safeParse({"path":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"name":12345,"path":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: name außerhalb des Enums", () => {
    expect(S.safeParse({"name":"__ausserhalb__","path":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("name: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","name"]])._zod.def.values as Record<string, unknown>)).toEqual(["ConfigError"]);
  });
  it("lehnt ab ohne path", () => {
    expect(S.safeParse({"name":"ConfigError","message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: path mit falschem Typ", () => {
    expect(S.safeParse({"name":"ConfigError","path":12345,"message":"beispiel"}).success).toBe(false);
  });
  it("path: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"ConfigError","path":"","message":"beispiel"})).toEqual({"name":"ConfigError","path":"","message":"beispiel"});
  });
  it("lehnt ab ohne message", () => {
    expect(S.safeParse({"name":"ConfigError","path":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"name":"ConfigError","path":"beispiel","message":12345}).success).toBe(false);
  });
  it("message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"ConfigError","path":"beispiel","message":""})).toEqual({"name":"ConfigError","path":"beispiel","message":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
