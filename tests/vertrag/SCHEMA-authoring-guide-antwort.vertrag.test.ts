// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-authoring-guide-antwort → src/projections/report-help.ts#GraphAuthoringGuideAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphAuthoringGuideAnswerSchema as S } from '../../src/projections/report-help.js';

const INHALT_HASH = '61bbca45eba23ef3c636d834ea53ed73372cc1add948b8211920cad24fbc4c14';

describe('Vertrag SCHEMA-authoring-guide-antwort', () => {
  it("Variante 1: nimmt das Beispiel an", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne type", () => {
    expect(S.safeParse({"outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"type":12345,"outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne outgoing", () => {
    expect(S.safeParse({"type":"beispiel","incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: outgoing mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":"__falsch__","incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":["__falsch__"],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":12345,"cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.outgoing[]: nimmt an ohne cardinality (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.outgoing[]: lehnt ab: cardinality mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":12345,"description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[].cardinality: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.outgoing[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.outgoing[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":12345,"targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.outgoing[]: lehnt ab ohne targetType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[]: lehnt ab: targetType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":12345}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.outgoing[].targetType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":""}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":""}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.outgoing: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne incoming", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: incoming mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":"__falsch__","requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":["__falsch__"],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":12345,"cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.incoming[]: nimmt an ohne cardinality (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.incoming[]: lehnt ab: cardinality mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":12345,"description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[].cardinality: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.incoming[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.incoming[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":12345,"sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.incoming[]: lehnt ab ohne sourceType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[]: lehnt ab: sourceType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":12345}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.incoming[].sourceType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":""}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":""}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.incoming: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne requiredAttrs", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: requiredAttrs mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":"__falsch__","attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.requiredAttrs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[12345],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.requiredAttrs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[""],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[""],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.requiredAttrs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne attributes", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":"__falsch__","formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":["__falsch__"],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[]: lehnt ab ohne key", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[]: lehnt ab: key mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":12345,"type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[].key: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.attributes[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":12345,"enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.attributes[]: nimmt an ohne enumValues (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.attributes[]: lehnt ab: enumValues mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":"__falsch__","description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[].enumValues[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":[12345],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[].enumValues[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":[""],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":[""],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.attributes[].enumValues: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":[],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":[],"description":"beispiel","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.attributes[]: lehnt ab ohne description", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":12345,"syntax":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"","syntax":"beispiel"}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"","syntax":"beispiel"}],"formatEExample":"beispiel"});
  });
  it("Variante 1.attributes[]: lehnt ab ohne syntax", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel"}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[]: lehnt ab: syntax mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":12345}],"formatEExample":"beispiel"}).success).toBe(false);
  });
  it("Variante 1.attributes[].syntax: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":""}],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":""}],"formatEExample":"beispiel"});
  });
  it("Variante 1.attributes: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[],"formatEExample":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[],"formatEExample":"beispiel"});
  });
  it("Variante 1: lehnt ab ohne formatEExample", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}]}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: formatEExample mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":12345}).success).toBe(false);
  });
  it("Variante 1.formatEExample: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":""})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"attributes":[{"key":"beispiel","type":"beispiel","enumValues":["beispiel"],"description":"beispiel","syntax":"beispiel"}],"formatEExample":""});
  });
  it("Variante 2: nimmt das Beispiel an", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2: lehnt ab ohne type", () => {
    expect(S.safeParse({"outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"type":12345,"outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2: lehnt ab ohne outgoing", () => {
    expect(S.safeParse({"type":"beispiel","incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: outgoing mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":"__falsch__","incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":["__falsch__"],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":12345,"cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.outgoing[]: nimmt an ohne cardinality (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.outgoing[]: lehnt ab: cardinality mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":12345,"description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[].cardinality: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.outgoing[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.outgoing[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":12345,"targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.outgoing[]: lehnt ab ohne targetType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[]: lehnt ab: targetType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":12345}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.outgoing[].targetType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":""}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":""}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.outgoing: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2: lehnt ab ohne incoming", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: incoming mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":"__falsch__","requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":["__falsch__"],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[]: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[]: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":12345,"cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[].edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.incoming[]: nimmt an ohne cardinality (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.incoming[]: lehnt ab: cardinality mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":12345,"description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[].cardinality: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.incoming[]: nimmt an ohne description (optional)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.incoming[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":12345,"sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.incoming[]: lehnt ab ohne sourceType", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[]: lehnt ab: sourceType mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":12345}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.incoming[].sourceType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":""}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":""}],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2.incoming: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[],"requiredAttrs":["beispiel"],"wiederholt":"beispiel"});
  });
  it("Variante 2: lehnt ab ohne requiredAttrs", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: requiredAttrs mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":"__falsch__","wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.requiredAttrs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[12345],"wiederholt":"beispiel"}).success).toBe(false);
  });
  it("Variante 2.requiredAttrs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[""],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[""],"wiederholt":"beispiel"});
  });
  it("Variante 2.requiredAttrs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[],"wiederholt":"beispiel"})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":[],"wiederholt":"beispiel"});
  });
  it("Variante 2: lehnt ab ohne wiederholt", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"]}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: wiederholt mit falschem Typ", () => {
    expect(S.safeParse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":12345}).success).toBe(false);
  });
  it("Variante 2.wiederholt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":""})).toEqual({"type":"beispiel","outgoing":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","targetType":"beispiel"}],"incoming":[{"edgeType":"beispiel","cardinality":"beispiel","description":"beispiel","sourceType":"beispiel"}],"requiredAttrs":["beispiel"],"wiederholt":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
