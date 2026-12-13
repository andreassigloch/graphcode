// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-policy-nachziehen-anfrage → src/surface/config-nachziehen.ts#PolicyNachziehenAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { PolicyNachziehenAnfrageSchema as S } from '../../src/surface/config-nachziehen.js';

const INHALT_HASH = '8b25c9e6aaabd9a6a182fa7f75fba98795aa4a2f935d3aad06fffa5d8fe62280';

describe('Vertrag SCHEMA-policy-nachziehen-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","options":{"dry":true}})).toEqual({"repoRoot":"beispiel","options":{"dry":true}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"options":{"dry":true}}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"options":{"dry":true}}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","options":{"dry":true}}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","options":{"dry":true}})).toEqual({"repoRoot":"x","options":{"dry":true}});
  });
  it("nimmt an ohne options (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel"})).toEqual({"repoRoot":"beispiel"});
  });
  it("lehnt ab: options mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","options":"__falsch__"}).success).toBe(false);
  });
  it("options: nimmt an ohne dry (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","options":{}})).toEqual({"repoRoot":"beispiel","options":{}});
  });
  it("options: lehnt ab: dry mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","options":{"dry":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
