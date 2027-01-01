// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-graph-impact-antwort → src/surface/read.ts#GraphImpactAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphImpactAnswerSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = '2eb0543941ecc47fa075c84537e62a103c6495feeaad1f1c96d7ef4e97077cab';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-graph-impact-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne formatE", () => {
    expect(S.safeParse({"nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"formatE":12345,"nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("formatE: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1})).toEqual({"formatE":"","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1});
  });
  it("lehnt ab ohne nodeCount", () => {
    expect(S.safeParse({"formatE":"beispiel","edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: nodeCount mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":"__falsch__","edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab ohne edgeCount", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: edgeCount mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":"__falsch__","rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab ohne rootId", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: rootId mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":12345,"roles":{"beispiel":"seed"},"graphVersion":1}).success).toBe(false);
  });
  it("rootId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"","roles":{"beispiel":"seed"},"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"","roles":{"beispiel":"seed"},"graphVersion":1});
  });
  it("lehnt ab ohne roles", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: roles mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":"__falsch__","graphVersion":1}).success).toBe(false);
  });
  it("roles: nimmt einen leeren Record an", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{},"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{},"graphVersion":1});
  });
  it("roles{}: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","roles"],["valueType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["seed","whitebox","blackbox"]);
  });
  it("roles{}: nimmt seed an", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":1});
  });
  it("roles{}: nimmt whitebox an", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"whitebox"},"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"whitebox"},"graphVersion":1});
  });
  it("roles{}: nimmt blackbox an", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"blackbox"},"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"blackbox"},"graphVersion":1});
  });
  it("roles{}: lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"__ausserhalb__"},"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"}}).success).toBe(false);
  });
  it("lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","roles":{"beispiel":"seed"},"graphVersion":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
