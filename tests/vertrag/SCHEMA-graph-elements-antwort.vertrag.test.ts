// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-graph-elements-antwort → src/surface/read.ts#GraphElementsAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphElementsAnswerSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = 'c95e72e9e6914d36a35af221b2bdad4822cddc1ad613b5e8554ac07551b35a2d';

describe('Vertrag SCHEMA-graph-elements-antwort', () => {
  it("Variante 1: nimmt das Beispiel an", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne nodes", () => {
    expect(S.safeParse({"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: nodes mit falschem Typ", () => {
    expect(S.safeParse({"nodes":"__falsch__","total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"nodes":["__falsch__"],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[]: lehnt ab ohne uid", () => {
    expect(S.safeParse({"nodes":[{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[].uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__","createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: nimmt an ohne createdAt (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: lehnt ab: createdAt mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":12345,"updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[].createdAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: nimmt an ohne updatedAt (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes[]: lehnt ab: updatedAt mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":12345}],"total":1,"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.nodes[].updatedAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1.nodes: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[],"total":1,"graphVersion":1,"legende":"beispiel"})).toEqual({"nodes":[],"total":1,"graphVersion":1,"legende":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne total", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: total mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":"__falsch__","graphVersion":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":"__falsch__","legende":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: nimmt an ohne legende (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1});
  });
  it("Variante 1: lehnt ab: legende mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":12345}).success).toBe(false);
  });
  it("Variante 1.legende: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":""})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"total":1,"graphVersion":1,"legende":""});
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
