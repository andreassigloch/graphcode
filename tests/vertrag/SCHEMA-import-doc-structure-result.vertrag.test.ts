// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-doc-structure-result → src/surface/import-doc-tool.ts#ImportDocStructureResultSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportDocStructureResultSchema as S } from '../../src/surface/import-doc-tool.js';

const INHALT_HASH = 'f34c3b375e774a5657e582e2a1f700bc66b18936cb1d8411369ed0d939320cfd';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-import-doc-structure-result', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne documents", () => {
    expect(S.safeParse({"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: documents mit falschem Typ", () => {
    expect(S.safeParse({"documents":"__falsch__","rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"documents":["__falsch__"],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[]: lehnt ab ohne id", () => {
    expect(S.safeParse({"documents":[{"filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[]: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":12345,"filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].id: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[]: lehnt ab ohne filename", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[]: lehnt ab: filename mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":12345,"skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].filename: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[]: lehnt ab ohne skeleton", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel"}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[]: lehnt ab: skeleton mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":"__falsch__"}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton: lehnt ab ohne nodes", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton: lehnt ab: nodes mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":"__falsch__","docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":["__falsch__"],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab ohne title", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab: title mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":12345,"name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].title: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[]: nimmt an ohne name (optional)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":12345,"number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[]: nimmt an ohne number (optional)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[]: lehnt ab: number mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":12345,"depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].number: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[]: lehnt ab ohne depth", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab: depth mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":"__falsch__","line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].depth: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":-1,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].depth: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].depth: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0.5,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab ohne line", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab: line mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":"__falsch__","blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].line: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":0,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].line: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].line: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1.5,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab ohne blockLines", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab: blockLines mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":"__falsch__","blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].blockLines: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":-1,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].blockLines: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].blockLines: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0.5,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab ohne blockTokens", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab: blockTokens mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":"__falsch__","vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].blockTokens: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":-1,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].blockTokens: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].blockTokens: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0.5,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab ohne vorschlag", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[]: lehnt ab: vorschlag mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":"__falsch__"}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].vorschlag[]: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","documents"],["element"],["shape","skeleton"],["shape","nodes"],["element"],["shape","vorschlag"],["element"]])._zod.def.entries as Record<string, unknown>)).toEqual(["SYS","UC","ACTOR","FCHAIN","FUNC","FLOW","REQ","TEST","MOD","SCHEMA","CR","MS"]);
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt SYS an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt UC an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["UC"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["UC"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt ACTOR an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["ACTOR"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["ACTOR"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt FCHAIN an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["FCHAIN"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["FCHAIN"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt FUNC an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["FUNC"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["FUNC"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt FLOW an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["FLOW"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["FLOW"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt REQ an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["REQ"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["REQ"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt TEST an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["TEST"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["TEST"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt MOD an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["MOD"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["MOD"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt SCHEMA an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SCHEMA"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SCHEMA"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt CR an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["CR"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["CR"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: nimmt MS an", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["MS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["MS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[].vorschlag[]: lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["__ausserhalb__"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].vorschlag: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":[]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes[].vorschlag: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.nodes[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"],"__zusatz__":1}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.nodes: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton: lehnt ab ohne docTokens", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}]}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton: lehnt ab: docTokens mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":"__falsch__"}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.docTokens: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":-1}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton.docTokens: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("documents[].skeleton.docTokens: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0.5}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[].skeleton: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0,"__zusatz__":1}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0},"__zusatz__":1}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("documents: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"documents":[],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}]});
  });
  it("lehnt ab ohne rejected", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}]}).success).toBe(false);
  });
  it("lehnt ab: rejected mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":"__falsch__"}).success).toBe(false);
  });
  it("rejected[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":["__falsch__"]}).success).toBe(false);
  });
  it("rejected[]: lehnt ab ohne id", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("rejected[]: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":12345,"filename":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("rejected[].id: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"","filename":"beispiel","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"","filename":"beispiel","reason":"beispiel"}]});
  });
  it("rejected[]: lehnt ab ohne filename", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("rejected[]: lehnt ab: filename mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":12345,"reason":"beispiel"}]}).success).toBe(false);
  });
  it("rejected[].filename: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"","reason":"beispiel"}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"","reason":"beispiel"}]});
  });
  it("rejected[]: lehnt ab ohne reason", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel"}]}).success).toBe(false);
  });
  it("rejected[]: lehnt ab: reason mit falschem Typ", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":12345}]}).success).toBe(false);
  });
  it("rejected[].reason: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":""}]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":""}]});
  });
  it("rejected[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("rejected: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[]})).toEqual({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"documents":[{"id":"beispiel","filename":"beispiel","skeleton":{"nodes":[{"title":"beispiel","name":"beispiel","number":"beispiel","depth":0,"line":1,"blockLines":0,"blockTokens":0,"vorschlag":["SYS"]}],"docTokens":0}}],"rejected":[{"id":"beispiel","filename":"beispiel","reason":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
