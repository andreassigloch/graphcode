// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-shim-response → packages/graphcode-client/src/host-client.ts#ShimResponseSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ShimResponseSchema as S } from '@sigloch/graphcode-client';

const INHALT_HASH = 'ac28b09af70a7ada4ae06c1cab12fdfb6c9919a2aec527644e6847ac3b921d90';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-shim-response', () => {
  it("Variante 1: nimmt das Beispiel an", () => {
    expect(S.parse({"id":1,"ok":true,"result":"beliebig"})).toEqual({"id":1,"ok":true,"result":"beliebig"});
  });
  it("Variante 1: lehnt ab ohne id", () => {
    expect(S.safeParse({"ok":true,"result":"beliebig"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"id":"__falsch__","ok":true,"result":"beliebig"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab ohne ok", () => {
    expect(S.safeParse({"id":1,"result":"beliebig"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: ok mit falschem Typ", () => {
    expect(S.safeParse({"id":1,"ok":"__falsch__","result":"beliebig"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: ok außerhalb des Enums", () => {
    expect(S.safeParse({"id":1,"ok":"__ausserhalb__","result":"beliebig"}).success).toBe(false);
  });
  it("Variante 1.ok: Werteliste unverändert", () => {
    expect(Object.values(bei([["options",0],["shape","ok"]])._zod.def.values as Record<string, unknown>)).toEqual([true]);
  });
  it("Variante 1: nimmt an ohne result (optional)", () => {
    expect(S.parse({"id":1,"ok":true})).toEqual({"id":1,"ok":true});
  });
  it("Variante 2: nimmt das Beispiel an", () => {
    expect(S.parse({"id":1,"ok":false,"error":"beispiel"})).toEqual({"id":1,"ok":false,"error":"beispiel"});
  });
  it("Variante 2: lehnt ab ohne id", () => {
    expect(S.safeParse({"ok":false,"error":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"id":"__falsch__","ok":false,"error":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab ohne ok", () => {
    expect(S.safeParse({"id":1,"error":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: ok mit falschem Typ", () => {
    expect(S.safeParse({"id":1,"ok":"__falsch__","error":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: ok außerhalb des Enums", () => {
    expect(S.safeParse({"id":1,"ok":"__ausserhalb__","error":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.ok: Werteliste unverändert", () => {
    expect(Object.values(bei([["options",1],["shape","ok"]])._zod.def.values as Record<string, unknown>)).toEqual([false]);
  });
  it("Variante 2: lehnt ab ohne error", () => {
    expect(S.safeParse({"id":1,"ok":false}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: error mit falschem Typ", () => {
    expect(S.safeParse({"id":1,"ok":false,"error":12345}).success).toBe(false);
  });
  it("Variante 2.error: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"id":1,"ok":false,"error":""})).toEqual({"id":1,"ok":false,"error":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
