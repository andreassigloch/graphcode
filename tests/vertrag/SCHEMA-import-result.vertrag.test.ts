// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-result → src/kernel/harness-import.ts#ImportResultSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportResultSchema as S } from '../../src/kernel/harness-import.js';

const INHALT_HASH = '02d970746221785362255eaabdb9e4ae88da13b6d8dde85420bad36834c3743c';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-import-result', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne nodes", () => {
    expect(S.safeParse({"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("lehnt ab: nodes mit falschem Typ", () => {
    expect(S.safeParse({"nodes":"__falsch__","edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("nodes: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"nodes":-1,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("nodes: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]});
  });
  it("nodes: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"nodes":0.5,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("lehnt ab ohne edges", () => {
    expect(S.safeParse({"nodes":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("lehnt ab: edges mit falschem Typ", () => {
    expect(S.safeParse({"nodes":0,"edges":"__falsch__","unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("edges: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"nodes":0,"edges":-1,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("edges: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]});
  });
  it("edges: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"nodes":0,"edges":0.5,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("lehnt ab ohne unverifiedReqs", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("lehnt ab: unverifiedReqs mit falschem Typ", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":"__falsch__","rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("unverifiedReqs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":[12345],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("unverifiedReqs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":[""],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":[""],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]});
  });
  it("unverifiedReqs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":[],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":[],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"no-pattern"}]});
  });
  it("lehnt ab ohne rejectedTraces", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: rejectedTraces mit falschem Typ", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":"__falsch__"}).success).toBe(false);
  });
  it("rejectedTraces[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":["__falsch__"]}).success).toBe(false);
  });
  it("rejectedTraces[]: lehnt ab ohne source", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("rejectedTraces[]: lehnt ab: source mit falschem Typ", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":12345,"target":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("rejectedTraces[].source: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"","target":"beispiel","type":"beispiel","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"","target":"beispiel","type":"beispiel","reason":"no-pattern"}]});
  });
  it("rejectedTraces[]: lehnt ab ohne target", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("rejectedTraces[]: lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":12345,"type":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("rejectedTraces[].target: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"","type":"beispiel","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"","type":"beispiel","reason":"no-pattern"}]});
  });
  it("rejectedTraces[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","reason":"no-pattern"}]}).success).toBe(false);
  });
  it("rejectedTraces[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":12345,"reason":"no-pattern"}]}).success).toBe(false);
  });
  it("rejectedTraces[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"","reason":"no-pattern"}]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"","reason":"no-pattern"}]});
  });
  it("rejectedTraces[]: lehnt ab ohne reason", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel"}]}).success).toBe(false);
  });
  it("rejectedTraces[]: lehnt ab: reason mit falschem Typ", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":12345}]}).success).toBe(false);
  });
  it("rejectedTraces[]: lehnt ab: reason außerhalb des Enums", () => {
    expect(S.safeParse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[{"source":"beispiel","target":"beispiel","type":"beispiel","reason":"__ausserhalb__"}]}).success).toBe(false);
  });
  it("rejectedTraces[].reason: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","rejectedTraces"],["element"],["shape","reason"]])._zod.def.values as Record<string, unknown>)).toEqual(["no-pattern"]);
  });
  it("rejectedTraces: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[]})).toEqual({"nodes":0,"edges":0,"unverifiedReqs":["beispiel"],"rejectedTraces":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
