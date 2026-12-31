// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-snapshot-kanonisch-anfrage → src/projections/exporter.ts#SnapshotKanonischAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SnapshotKanonischAnfrageSchema as S } from '../../src/projections/exporter.js';

const INHALT_HASH = 'eb0d571e99bc227a2af006a8b30b45a03fffcf2ab8e3bb0cdf6a036b6733dc35';

describe('Vertrag SCHEMA-snapshot-kanonisch-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne raw", () => {
    expect(S.safeParse({"graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("lehnt ab: raw mit falschem Typ", () => {
    expect(S.safeParse({"raw":12345,"graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("raw: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("lehnt ab ohne graph", () => {
    expect(S.safeParse({"raw":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: graph mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":"__falsch__"}).success).toBe(false);
  });
  it("graph: lehnt ab ohne nodes", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph: lehnt ab: nodes mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":"__falsch__","edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":["__falsch__"],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[]: lehnt ab ohne uid", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[].uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__","createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: nimmt an ohne createdAt (optional)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: lehnt ab: createdAt mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":12345,"updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[].createdAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: nimmt an ohne updatedAt (optional)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes[]: lehnt ab: updatedAt mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":12345}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.nodes[].updatedAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.nodes: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph: lehnt ab ohne edges", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]}}).success).toBe(false);
  });
  it("graph: lehnt ab: edges mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":"__falsch__"}}).success).toBe(false);
  });
  it("graph.edges[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":["__falsch__"]}}).success).toBe(false);
  });
  it("graph.edges[]: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.edges[]: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.edges[].sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.edges[]: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.edges[]: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.edges[].targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.edges[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.edges[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345,"attributes":{"beispiel":"beliebig"}}]}}).success).toBe(false);
  });
  it("graph.edges[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph.edges[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}]}});
  });
  it("graph.edges[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":"__falsch__"}]}}).success).toBe(false);
  });
  it("graph.edges[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}]}});
  });
  it("graph.edges: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[]}})).toEqual({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[]}});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"raw":"beispiel","graph":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
