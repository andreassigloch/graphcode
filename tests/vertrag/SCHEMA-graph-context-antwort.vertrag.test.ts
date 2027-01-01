// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-graph-context-antwort → src/surface/read.ts#GraphContextAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphContextAnswerSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = 'b0a8be7b24f677d35105fe28462a800bb01c1270afd4d61986ded8e716ff563d';

describe('Vertrag SCHEMA-graph-context-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne formatE", () => {
    expect(S.safeParse({"nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"formatE":12345,"nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("formatE: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1})).toEqual({"formatE":"","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1});
  });
  it("lehnt ab ohne nodeCount", () => {
    expect(S.safeParse({"formatE":"beispiel","edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: nodeCount mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":"__falsch__","edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab ohne edgeCount", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: edgeCount mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":"__falsch__","rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab ohne rootId", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: rootId mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":12345,"missingRefs":["beispiel"],"graphVersion":1}).success).toBe(false);
  });
  it("rootId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"","missingRefs":["beispiel"],"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"","missingRefs":["beispiel"],"graphVersion":1});
  });
  it("lehnt ab ohne missingRefs", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: missingRefs mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":"__falsch__","graphVersion":1}).success).toBe(false);
  });
  it("missingRefs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":[12345],"graphVersion":1}).success).toBe(false);
  });
  it("missingRefs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":[""],"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":[""],"graphVersion":1});
  });
  it("missingRefs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":[],"graphVersion":1})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":[],"graphVersion":1});
  });
  it("lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"rootId":"beispiel","missingRefs":["beispiel"],"graphVersion":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
