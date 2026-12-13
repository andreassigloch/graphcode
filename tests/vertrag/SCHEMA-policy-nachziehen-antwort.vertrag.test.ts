// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-policy-nachziehen-antwort → src/surface/config-nachziehen.ts#PolicyNachziehenAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { PolicyNachziehenAntwortSchema as S } from '../../src/surface/config-nachziehen.js';

const INHALT_HASH = '4e2bd3d7ee0e219f6b3f9db32f92a5a55512e8b165d81f3fed982dd33579674a';

describe('Vertrag SCHEMA-policy-nachziehen-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(["beispiel"])).toEqual(["beispiel"]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse([12345]).success).toBe(false);
  });
  it("[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([""])).toEqual([""]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
