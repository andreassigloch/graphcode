// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-intent-coverage-antwort → src/loop/target-profile.ts#IntentCoverageAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { IntentCoverageAntwortSchema as S } from '../../src/loop/target-profile.js';

const INHALT_HASH = '67f0c6c5e216ae913097492d5ff33392a5c427e2203246a94b788bd55116b40e';

describe('Vertrag SCHEMA-intent-coverage-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"anchor":"beispiel","addressed":true,"elements":["beispiel"]}])).toEqual([{"anchor":"beispiel","addressed":true,"elements":["beispiel"]}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne anchor", () => {
    expect(S.safeParse([{"addressed":true,"elements":["beispiel"]}]).success).toBe(false);
  });
  it("[]: lehnt ab: anchor mit falschem Typ", () => {
    expect(S.safeParse([{"anchor":12345,"addressed":true,"elements":["beispiel"]}]).success).toBe(false);
  });
  it("[].anchor: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"anchor":"","addressed":true,"elements":["beispiel"]}])).toEqual([{"anchor":"","addressed":true,"elements":["beispiel"]}]);
  });
  it("[]: lehnt ab ohne addressed", () => {
    expect(S.safeParse([{"anchor":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[]: lehnt ab: addressed mit falschem Typ", () => {
    expect(S.safeParse([{"anchor":"beispiel","addressed":"__falsch__","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[]: lehnt ab ohne elements", () => {
    expect(S.safeParse([{"anchor":"beispiel","addressed":true}]).success).toBe(false);
  });
  it("[]: lehnt ab: elements mit falschem Typ", () => {
    expect(S.safeParse([{"anchor":"beispiel","addressed":true,"elements":"__falsch__"}]).success).toBe(false);
  });
  it("[].elements[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse([{"anchor":"beispiel","addressed":true,"elements":[12345]}]).success).toBe(false);
  });
  it("[].elements[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"anchor":"beispiel","addressed":true,"elements":[""]}])).toEqual([{"anchor":"beispiel","addressed":true,"elements":[""]}]);
  });
  it("[].elements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([{"anchor":"beispiel","addressed":true,"elements":[]}])).toEqual([{"anchor":"beispiel","addressed":true,"elements":[]}]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
