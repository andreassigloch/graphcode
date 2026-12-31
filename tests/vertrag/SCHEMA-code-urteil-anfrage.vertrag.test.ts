// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-code-urteil-anfrage → src/projections/kongruenz.ts#CodeUrteilAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { CodeUrteilAnfrageSchema as S } from '../../src/projections/kongruenz.js';

const INHALT_HASH = 'e014762cd28f81e263bca71aade20cdd1091d41ec41b60b7d8d544eb969308a9';

describe('Vertrag SCHEMA-code-urteil-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne readiness", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: readiness mit falschem Typ", () => {
    expect(S.safeParse({"readiness":"__falsch__","graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness: nimmt an ohne violationsByRule (optional)", () => {
    expect(S.parse({"readiness":{"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("readiness: lehnt ab: violationsByRule mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":"__falsch__","skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness.violationsByRule: nimmt einen leeren Record an", () => {
    expect(S.parse({"readiness":{"violationsByRule":{},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("readiness.violationsByRule{}: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":"__falsch__"},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness: nimmt an ohne skipped (optional)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("readiness: lehnt ab: skipped mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":"__falsch__","importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness.skipped[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":[12345],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness.skipped[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":[""],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":[""],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("readiness.skipped: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":[],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":[],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("readiness: nimmt an ohne importCoverage (optional)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"]},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"]},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("readiness: lehnt ab: importCoverage mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":"__falsch__"},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness.importCoverage: nimmt null an", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":null},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":null},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("readiness.importCoverage: lehnt ab ohne endpoints", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness.importCoverage: lehnt ab: endpoints mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":"__falsch__","assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness.importCoverage: lehnt ab ohne assigned", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("readiness.importCoverage: lehnt ab: assigned mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":"__falsch__"}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab ohne graph", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}}}).success).toBe(false);
  });
  it("lehnt ab: graph mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":"__falsch__"}).success).toBe(false);
  });
  it("graph: lehnt ab ohne elements", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph: lehnt ab: elements mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":"__falsch__","traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":["__falsch__"],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab ohne id", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":12345,"type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].id: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":12345,"realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("graph.elements[]: nimmt an ohne realRef (optional)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("graph.elements[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":"__falsch__"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{}}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("graph.elements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}});
  });
  it("graph: nimmt an ohne traces (optional)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}]}});
  });
  it("graph: lehnt ab: traces mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":"__falsch__"}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":["__falsch__"]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab ohne source", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: source mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":12345,"target":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].source: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"","target":"beispiel","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"","target":"beispiel","type":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab ohne target", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":12345,"type":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].target: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"","type":"beispiel"}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"","type":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":12345}]}}).success).toBe(false);
  });
  it("graph.traces[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":""}]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[{"source":"beispiel","target":"beispiel","type":""}]}});
  });
  it("graph.traces: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[]}})).toEqual({"readiness":{"violationsByRule":{"beispiel":1},"skipped":["beispiel"],"importCoverage":{"endpoints":1,"assigned":1}},"graph":{"elements":[{"id":"beispiel","type":"beispiel","realRef":"beliebig","attributes":{"beispiel":"beliebig"}}],"traces":[]}});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
