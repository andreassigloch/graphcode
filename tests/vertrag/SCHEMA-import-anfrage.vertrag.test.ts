// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-anfrage → src/kernel/harness-import.ts#ImportAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportAnfrageSchema as S } from '../../src/kernel/harness-import.js';

const INHALT_HASH = '2c6b6911d0299def8fa84df3958f214737eae3f24295c7f332cea084efa7b8f5';

const fn = (): number => 1;

describe('Vertrag SCHEMA-import-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne target", () => {
    expect(S.safeParse({"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"target":"__falsch__","ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"target":{"systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":12345,"systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"x","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"x","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("target: lehnt ab ohne systemId", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: systemId mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":12345,"replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.systemId: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.systemId: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"x","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"x","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("target: lehnt ab ohne replace", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: replace mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":"__falsch__","clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab ohne clear", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: clear mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":"__falsch__"},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn,"__zusatz__":1},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("lehnt ab ohne ontology", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("lehnt ab: ontology mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":"__falsch__","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology: lehnt ab ohne elements", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology: lehnt ab: elements mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":"__falsch__","traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":["__falsch__"],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[]: lehnt ab ohne id", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[]: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":12345,"type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[].id: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.elements[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":12345,"name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.elements[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":12345,"description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.elements[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.elements[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":12345}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.elements[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":""}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":""}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.elements[]: nimmt an: unbekanntes Zusatzfeld (offenes Objekt)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","__zusatz__":1}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","__zusatz__":1}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.elements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology: lehnt ab ohne traces", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology: lehnt ab: traces mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":"__falsch__","graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":["__falsch__"],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[]: lehnt ab ohne source", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[]: lehnt ab: source mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":12345,"target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[].source: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.traces[]: lehnt ab ohne target", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[]: lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":12345,"type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[].target: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.traces[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":12345}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.traces[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":""}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":""}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.traces[]: nimmt an: unbekanntes Zusatzfeld (offenes Objekt)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel","__zusatz__":1}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel","__zusatz__":1}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.traces: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology: nimmt an ohne graphVersion (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology: lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":"__falsch__"},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.graphVersion: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":-1},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("ontology.graphVersion: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("ontology.graphVersion: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0.5},"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("nimmt an ohne opts (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0}});
  });
  it("lehnt ab: opts mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":"__falsch__"}).success).toBe(false);
  });
  it("opts: nimmt an ohne rejectUnverifiedReqs (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"leeren":true}});
  });
  it("opts: lehnt ab: rejectUnverifiedReqs mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":"__falsch__","leeren":true}}).success).toBe(false);
  });
  it("opts: nimmt an ohne leeren (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true}});
  });
  it("opts: lehnt ab: leeren mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"ontology":{"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}],"graphVersion":0},"opts":{"rejectUnverifiedReqs":true,"leeren":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
