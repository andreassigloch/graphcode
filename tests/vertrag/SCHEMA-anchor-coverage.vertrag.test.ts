// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-anchor-coverage → src/loop/target-profile.ts#AnchorCoverageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AnchorCoverageSchema as S } from '../../src/loop/target-profile.js';

const INHALT_HASH = '6f5c0e9b88e220dba7289515f29d6d36fab26f5b283b08edf19079e984500af3';

describe('Vertrag SCHEMA-anchor-coverage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"anchor":"beispiel","addressed":true,"elements":["beispiel"]})).toEqual({"anchor":"beispiel","addressed":true,"elements":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne anchor", () => {
    expect(S.safeParse({"addressed":true,"elements":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: anchor mit falschem Typ", () => {
    expect(S.safeParse({"anchor":12345,"addressed":true,"elements":["beispiel"]}).success).toBe(false);
  });
  it("anchor: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anchor":"","addressed":true,"elements":["beispiel"]})).toEqual({"anchor":"","addressed":true,"elements":["beispiel"]});
  });
  it("lehnt ab ohne addressed", () => {
    expect(S.safeParse({"anchor":"beispiel","elements":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: addressed mit falschem Typ", () => {
    expect(S.safeParse({"anchor":"beispiel","addressed":"__falsch__","elements":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab ohne elements", () => {
    expect(S.safeParse({"anchor":"beispiel","addressed":true}).success).toBe(false);
  });
  it("lehnt ab: elements mit falschem Typ", () => {
    expect(S.safeParse({"anchor":"beispiel","addressed":true,"elements":"__falsch__"}).success).toBe(false);
  });
  it("elements[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anchor":"beispiel","addressed":true,"elements":[12345]}).success).toBe(false);
  });
  it("elements[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anchor":"beispiel","addressed":true,"elements":[""]})).toEqual({"anchor":"beispiel","addressed":true,"elements":[""]});
  });
  it("elements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anchor":"beispiel","addressed":true,"elements":[]})).toEqual({"anchor":"beispiel","addressed":true,"elements":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
