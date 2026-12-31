// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-job-scheibe → src/surface/read.ts#JobScheibeSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { JobScheibeSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = '2ee179c7090601501403fc08ac8b8e316f36ed538087117842a6ed7b29dfb7f6';

describe('Vertrag SCHEMA-job-scheibe', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne slice", () => {
    expect(S.safeParse({"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: slice mit falschem Typ", () => {
    expect(S.safeParse({"slice":"__falsch__","seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice: lehnt ab ohne nodes", () => {
    expect(S.safeParse({"slice":{"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice: lehnt ab: nodes mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":"__falsch__","edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"slice":{"nodes":["__falsch__"],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[]: lehnt ab ohne uid", () => {
    expect(S.safeParse({"slice":{"nodes":[{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[].uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__","createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: nimmt an ohne createdAt (optional)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: lehnt ab: createdAt mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":12345,"updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[].createdAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: nimmt an ohne updatedAt (optional)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes[]: lehnt ab: updatedAt mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":12345}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.nodes[].updatedAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.nodes: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice: lehnt ab ohne edges", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice: lehnt ab: edges mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":"__falsch__"},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":["__falsch__"]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[]: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[]: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[].sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.edges[]: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[]: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[].targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.edges[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345,"attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.edges[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.edges[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":"__falsch__"}]},"seeds":["beispiel"],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("slice.edges[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("slice.edges: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[]},"seeds":["beispiel"],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[]},"seeds":["beispiel"],"missingRefs":["beispiel"]});
  });
  it("lehnt ab ohne seeds", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: seeds mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":"__falsch__","missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("seeds[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":[12345],"missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("seeds[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":[""],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":[""],"missingRefs":["beispiel"]});
  });
  it("seeds: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":[],"missingRefs":["beispiel"]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":[],"missingRefs":["beispiel"]});
  });
  it("lehnt ab ohne missingRefs", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: missingRefs mit falschem Typ", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":"__falsch__"}).success).toBe(false);
  });
  it("missingRefs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":[12345]}).success).toBe(false);
  });
  it("missingRefs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":[""]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":[""]});
  });
  it("missingRefs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":[]})).toEqual({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"slice":{"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}]},"seeds":["beispiel"],"missingRefs":["beispiel"],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
