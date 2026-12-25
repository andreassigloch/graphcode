// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rule-catalogs-anfrage → src/kernel/evaluation.ts#RuleCatalogsAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RuleCatalogsAnfrageSchema as S } from '../../src/kernel/evaluation.js';

const INHALT_HASH = '80aca859fef944440734cc8714d273d581dc20a786c61732aa27e3d999d8efe0';

const fn = (): number => 1;

describe('Vertrag SCHEMA-rule-catalogs-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"getLoadedRuleIds":fn})).toEqual({"getLoadedRuleIds":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne getLoadedRuleIds", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: getLoadedRuleIds mit falschem Typ", () => {
    expect(S.safeParse({"getLoadedRuleIds":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
