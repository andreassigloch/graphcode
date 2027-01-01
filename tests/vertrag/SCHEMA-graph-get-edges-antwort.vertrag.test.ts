// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-graph-get-edges-antwort → src/surface/read.ts#GraphGetEdgesAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphGetEdgesAnswerSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = 'a5a3ac8a5e502ddbb39fc28924e03aee7c6a0d743228c11c655c2742535ec43d';

describe('Vertrag SCHEMA-graph-get-edges-antwort', () => {
  it("Variante 1: nimmt das Beispiel an", () => {
    expect(S.parse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1})).toEqual({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1});
  });
  it("Variante 1: lehnt ab ohne edges", () => {
    expect(S.safeParse({"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: edges mit falschem Typ", () => {
    expect(S.safeParse({"edges":"__falsch__","total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"edges":["__falsch__"],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[]: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"edges":[{"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[]: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"edges":[{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[].sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1})).toEqual({"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1});
  });
  it("Variante 1.edges[]: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[]: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[].targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1})).toEqual({"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1});
  });
  it("Variante 1.edges[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345,"attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1})).toEqual({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":1});
  });
  it("Variante 1.edges[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}],"total":1,"graphVersion":1})).toEqual({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}],"total":1,"graphVersion":1});
  });
  it("Variante 1.edges[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":"__falsch__"}],"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1.edges[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}],"total":1,"graphVersion":1})).toEqual({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}],"total":1,"graphVersion":1});
  });
  it("Variante 1.edges: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"edges":[],"total":1,"graphVersion":1})).toEqual({"edges":[],"total":1,"graphVersion":1});
  });
  it("Variante 1: lehnt ab ohne total", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"graphVersion":1}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: total mit falschem Typ", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":"__falsch__","graphVersion":1}).success).toBe(false);
  });
  it("Variante 1: lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}],"total":1,"graphVersion":"__falsch__"}).success).toBe(false);
  });
  it("Variante 2: nimmt das Beispiel an", () => {
    expect(S.parse({"formatE":"beispiel","total":1,"graphVersion":1})).toEqual({"formatE":"beispiel","total":1,"graphVersion":1});
  });
  it("Variante 2: lehnt ab ohne formatE", () => {
    expect(S.safeParse({"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"formatE":12345,"total":1,"graphVersion":1}).success).toBe(false);
  });
  it("Variante 2.formatE: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"","total":1,"graphVersion":1})).toEqual({"formatE":"","total":1,"graphVersion":1});
  });
  it("Variante 2: lehnt ab ohne total", () => {
    expect(S.safeParse({"formatE":"beispiel","graphVersion":1}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: total mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","total":"__falsch__","graphVersion":1}).success).toBe(false);
  });
  it("Variante 2: lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"formatE":"beispiel","total":1}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","total":1,"graphVersion":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
