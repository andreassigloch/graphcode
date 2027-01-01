// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-list-elements-anfrage → src/kernel/element-slice.ts#ListElementsAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ListElementsAnfrageSchema as S } from '../../src/kernel/element-slice.js';

const INHALT_HASH = '9a7c6402afc6949d2116dde697dc5ba5c43885c287516e5c95dee8f84cb63077';

describe('Vertrag SCHEMA-list-elements-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne nodes", () => {
    expect(S.safeParse({"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("lehnt ab: nodes mit falschem Typ", () => {
    expect(S.safeParse({"nodes":"__falsch__","filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"nodes":["__falsch__"],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[]: lehnt ab ohne uid", () => {
    expect(S.safeParse({"nodes":[{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[].uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__","createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: nimmt an ohne createdAt (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: lehnt ab: createdAt mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":12345,"updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[].createdAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: nimmt an ohne updatedAt (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes[]: lehnt ab: updatedAt mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":12345}],"filter":{"type":"beispiel","search":"beispiel"}}).success).toBe(false);
  });
  it("nodes[].updatedAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("nodes: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[],"filter":{"type":"beispiel","search":"beispiel"}})).toEqual({"nodes":[],"filter":{"type":"beispiel","search":"beispiel"}});
  });
  it("lehnt ab ohne filter", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: filter mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":"__falsch__"}).success).toBe(false);
  });
  it("filter: nimmt an ohne type (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"search":"beispiel"}});
  });
  it("filter: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":12345,"search":"beispiel"}}).success).toBe(false);
  });
  it("filter.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"","search":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"","search":"beispiel"}});
  });
  it("filter: nimmt an ohne search (optional)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel"}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel"}});
  });
  it("filter: lehnt ab: search mit falschem Typ", () => {
    expect(S.safeParse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":12345}}).success).toBe(false);
  });
  it("filter.search: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":""}})).toEqual({"nodes":[{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}],"filter":{"type":"beispiel","search":""}});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
