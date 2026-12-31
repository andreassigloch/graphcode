// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-geladenes-zielprofil → src/loop/target-profile.ts#LoadedTargetProfileSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { LoadedTargetProfileSchema as S } from '../../src/loop/target-profile.js';

const INHALT_HASH = '2186a8230383f9dbf5582afc093ff7334ef0c7924d1d4eca086e45e6c7c29bc9';

describe('Vertrag SCHEMA-geladenes-zielprofil', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"profile":{"intentAnchors":["beispiel","beispiel","beispiel"]}})).toEqual({"profile":{"intentAnchors":["beispiel","beispiel","beispiel"]}});
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne profile", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: profile mit falschem Typ", () => {
    expect(S.safeParse({"profile":"__falsch__"}).success).toBe(false);
  });
  it("profile: nimmt an ohne intentAnchors (optional)", () => {
    expect(S.parse({"profile":{}})).toEqual({"profile":{}});
  });
  it("profile: lehnt ab: intentAnchors mit falschem Typ", () => {
    expect(S.safeParse({"profile":{"intentAnchors":"__falsch__"}}).success).toBe(false);
  });
  it("profile.intentAnchors[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"profile":{"intentAnchors":[12345,"beispiel","beispiel"]}}).success).toBe(false);
  });
  it("profile.intentAnchors[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"profile":{"intentAnchors":["","beispiel","beispiel"]}}).success).toBe(false);
  });
  it("profile.intentAnchors[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"profile":{"intentAnchors":["x","beispiel","beispiel"]}})).toEqual({"profile":{"intentAnchors":["x","beispiel","beispiel"]}});
  });
  it("profile.intentAnchors: lehnt ab: Liste mit 2 Elementen (unter der Mindestlänge 3)", () => {
    expect(S.safeParse({"profile":{"intentAnchors":["beispiel","beispiel"]}}).success).toBe(false);
  });
  it("profile.intentAnchors: nimmt Liste mit 3 Elementen an (Untergrenze)", () => {
    expect(S.parse({"profile":{"intentAnchors":["beispiel","beispiel","beispiel"]}})).toEqual({"profile":{"intentAnchors":["beispiel","beispiel","beispiel"]}});
  });
  it("profile.intentAnchors: nimmt Liste mit 7 Elementen an (Obergrenze)", () => {
    expect(S.parse({"profile":{"intentAnchors":["beispiel","beispiel","beispiel","beispiel","beispiel","beispiel","beispiel"]}})).toEqual({"profile":{"intentAnchors":["beispiel","beispiel","beispiel","beispiel","beispiel","beispiel","beispiel"]}});
  });
  it("profile.intentAnchors: lehnt ab: Liste mit 8 Elementen (über der Obergrenze 7)", () => {
    expect(S.safeParse({"profile":{"intentAnchors":["beispiel","beispiel","beispiel","beispiel","beispiel","beispiel","beispiel","beispiel"]}}).success).toBe(false);
  });
  it("profile: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"profile":{"intentAnchors":["beispiel","beispiel","beispiel"],"__zusatz__":1}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
