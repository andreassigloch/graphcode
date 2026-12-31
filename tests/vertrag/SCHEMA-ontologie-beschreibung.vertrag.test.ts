// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-ontologie-beschreibung → src/kernel/schema-fingerprint-contract.ts#OntologieBeschreibungSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { OntologieBeschreibungSchema as S } from '../../src/kernel/schema-fingerprint-contract.js';

const INHALT_HASH = 'e1079f2ff97b24bc80e62fb9df2d92cd5461d148df056b1c514d790b23e2be03';

describe('Vertrag SCHEMA-ontologie-beschreibung', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne name", () => {
    expect(S.safeParse({"version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"name":12345,"version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("lehnt ab ohne version", () => {
    expect(S.safeParse({"name":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: version mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":12345,"nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("version: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("lehnt ab ohne nodeTypes", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: nodeTypes mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":"__falsch__","edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("nodeTypes: nimmt einen leeren Record an", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("nodeTypes{}: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":"__falsch__"},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("nodeTypes{}: lehnt ab ohne label", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("nodeTypes{}: lehnt ab: label mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":12345,"requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("nodeTypes{}.label: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("nodeTypes{}: lehnt ab ohne requiredAttrs", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel"}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("nodeTypes{}: lehnt ab: requiredAttrs mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":"__falsch__"}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("nodeTypes{}.requiredAttrs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":[12345]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("nodeTypes{}.requiredAttrs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":[""]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":[""]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("nodeTypes{}.requiredAttrs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":[]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":[]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("lehnt ab ohne edgeTypes", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: edgeTypes mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":"__falsch__","patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes: nimmt einen leeren Record an", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("edgeTypes{}: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":"__falsch__"},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}: lehnt ab ohne arrows", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}: lehnt ab: arrows mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":"__falsch__","validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}.arrows[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":[12345],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}.arrows[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":[""],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":[""],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("edgeTypes{}.arrows: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":[],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":[],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("edgeTypes{}: lehnt ab ohne validPairs", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}: lehnt ab: validPairs mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":"__falsch__"}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}.validPairs[]: lehnt einen Wert ab, der kein Tupel ist", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":["__falsch__"]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}.validPairs[]: lehnt ab: Tupel zu kurz", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}.validPairs[][0]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[[12345,"beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}.validPairs[][0]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("edgeTypes{}.validPairs[][1]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel",12345]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("edgeTypes{}.validPairs[][1]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel",""]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel",""]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("edgeTypes{}.validPairs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("nimmt an ohne patterns (optional)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}}})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}}});
  });
  it("lehnt ab: patterns mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":"__falsch__"}).success).toBe(false);
  });
  it("patterns[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":["__falsch__"]}).success).toBe(false);
  });
  it("patterns[]: lehnt ab ohne source", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("patterns[]: lehnt ab: source mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":12345,"target":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("patterns[].source: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"","target":"beispiel","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"","target":"beispiel","type":"beispiel","label":"beispiel"}]});
  });
  it("patterns[]: lehnt ab ohne target", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("patterns[]: lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":12345,"type":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("patterns[].target: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"","type":"beispiel","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"","type":"beispiel","label":"beispiel"}]});
  });
  it("patterns[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","label":"beispiel"}]}).success).toBe(false);
  });
  it("patterns[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":12345,"label":"beispiel"}]}).success).toBe(false);
  });
  it("patterns[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"","label":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"","label":"beispiel"}]});
  });
  it("patterns[]: nimmt an ohne label (optional)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]});
  });
  it("patterns[]: lehnt ab: label mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":12345}]}).success).toBe(false);
  });
  it("patterns[].label: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":""}]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[{"source":"beispiel","target":"beispiel","type":"beispiel","label":""}]});
  });
  it("patterns: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[]})).toEqual({"name":"beispiel","version":"beispiel","nodeTypes":{"beispiel":{"label":"beispiel","requiredAttrs":["beispiel"]}},"edgeTypes":{"beispiel":{"arrows":["beispiel"],"validPairs":[["beispiel","beispiel"]]}},"patterns":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
