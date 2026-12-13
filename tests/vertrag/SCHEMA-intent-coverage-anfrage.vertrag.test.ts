// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-intent-coverage-anfrage → src/loop/target-profile.ts#IntentCoverageAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { IntentCoverageAnfrageSchema as S } from '../../src/loop/target-profile.js';

const INHALT_HASH = '542dced5fcb73decb20c3879b0dca660f02afec3e2a79051e3e2de8dc3d4c30b';

describe('Vertrag SCHEMA-intent-coverage-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]})).toEqual({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne anchors", () => {
    expect(S.safeParse({"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: anchors mit falschem Typ", () => {
    expect(S.safeParse({"anchors":"__falsch__","elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("anchors[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anchors":[12345],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("anchors[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anchors":[""],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]})).toEqual({"anchors":[""],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]});
  });
  it("anchors: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anchors":[],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]})).toEqual({"anchors":[],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}]});
  });
  it("lehnt ab ohne elements", () => {
    expect(S.safeParse({"anchors":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: elements mit falschem Typ", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":"__falsch__"}).success).toBe(false);
  });
  it("elements[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":["__falsch__"]}).success).toBe(false);
  });
  it("elements[]: lehnt ab ohne id", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":[{"type":"beispiel","name":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("elements[]: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":[{"id":12345,"type":"beispiel","name":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("elements[].id: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anchors":["beispiel"],"elements":[{"id":"","type":"beispiel","name":"beispiel","description":"beispiel"}]})).toEqual({"anchors":["beispiel"],"elements":[{"id":"","type":"beispiel","name":"beispiel","description":"beispiel"}]});
  });
  it("elements[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":[{"id":"beispiel","name":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("elements[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":12345,"name":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("elements[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"","name":"beispiel","description":"beispiel"}]})).toEqual({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"","name":"beispiel","description":"beispiel"}]});
  });
  it("elements[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","description":"beispiel"}]}).success).toBe(false);
  });
  it("elements[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":12345,"description":"beispiel"}]}).success).toBe(false);
  });
  it("elements[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"","description":"beispiel"}]})).toEqual({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"","description":"beispiel"}]});
  });
  it("elements[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel"}]})).toEqual({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel"}]});
  });
  it("elements[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":12345}]}).success).toBe(false);
  });
  it("elements[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":""}]})).toEqual({"anchors":["beispiel"],"elements":[{"id":"beispiel","type":"beispiel","name":"beispiel","description":""}]});
  });
  it("elements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anchors":["beispiel"],"elements":[]})).toEqual({"anchors":["beispiel"],"elements":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
