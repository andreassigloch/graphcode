// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-mit-getragenen-req-anfrage → src/kernel/measure/working-set.ts#MitGetragenenReqAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { MitGetragenenReqAnfrageSchema as S } from '../../src/kernel/measure/working-set.js';

const INHALT_HASH = '4480728e23db9ef062b659094703dd5f1935f510a27ab4a3bdcad3140d0a61d9';

describe('Vertrag SCHEMA-mit-getragenen-req-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]})).toEqual({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne arbeitsmenge", () => {
    expect(S.safeParse({"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: arbeitsmenge mit falschem Typ", () => {
    expect(S.safeParse({"arbeitsmenge":"__falsch__","edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge: lehnt ab ohne uids", () => {
    expect(S.safeParse({"arbeitsmenge":{"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge: lehnt ab: uids mit falschem Typ", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":"__falsch__","zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge.uids[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":[12345],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge.uids[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":[""],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge.uids[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"arbeitsmenge":{"uids":["x"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]})).toEqual({"arbeitsmenge":{"uids":["x"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]});
  });
  it("arbeitsmenge.uids: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"arbeitsmenge":{"uids":[],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]})).toEqual({"arbeitsmenge":{"uids":[],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]});
  });
  it("arbeitsmenge: lehnt ab ohne zuege", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"]},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge: lehnt ab: zuege mit falschem Typ", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":"__falsch__"},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge.zuege: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":-1},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("arbeitsmenge.zuege: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]})).toEqual({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]});
  });
  it("arbeitsmenge.zuege: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0.5},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab ohne edges", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0}}).success).toBe(false);
  });
  it("lehnt ab: edges mit falschem Typ", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":"__falsch__"}).success).toBe(false);
  });
  it("edges[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":["__falsch__"]}).success).toBe(false);
  });
  it("edges[]: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("edges[]: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("edges[].sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"}]})).toEqual({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"}]});
  });
  it("edges[]: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("edges[]: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel"}]}).success).toBe(false);
  });
  it("edges[].targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"}]})).toEqual({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"}]});
  });
  it("edges[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel"}]}).success).toBe(false);
  });
  it("edges[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345}]}).success).toBe(false);
  });
  it("edges[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":""}]})).toEqual({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[{"sourceId":"beispiel","targetId":"beispiel","edgeType":""}]});
  });
  it("edges: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[]})).toEqual({"arbeitsmenge":{"uids":["beispiel"],"zuege":0},"edges":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
