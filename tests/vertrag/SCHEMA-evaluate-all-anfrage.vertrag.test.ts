// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-evaluate-all-anfrage → src/kernel/evaluation.ts#EvaluateAllAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { EvaluateAllAnfrageSchema as S } from '../../src/kernel/evaluation.js';

const INHALT_HASH = '4030e185683f54da5fc579c2c040de871f35f832003a30aea8e459edcd1b880d';

const fn = (): number => 1;

describe('Vertrag SCHEMA-evaluate-all-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"evaluateRules":fn,"getGraph":fn,"getRepoRoot":fn,"getLoadedRuleIds":fn})).toEqual({"evaluateRules":expect.any(Function),"getGraph":expect.any(Function),"getRepoRoot":expect.any(Function),"getLoadedRuleIds":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne evaluateRules", () => {
    expect(S.safeParse({"getGraph":fn,"getRepoRoot":fn,"getLoadedRuleIds":fn}).success).toBe(false);
  });
  it("lehnt ab: evaluateRules mit falschem Typ", () => {
    expect(S.safeParse({"evaluateRules":"__falsch__","getGraph":fn,"getRepoRoot":fn,"getLoadedRuleIds":fn}).success).toBe(false);
  });
  it("lehnt ab ohne getGraph", () => {
    expect(S.safeParse({"evaluateRules":fn,"getRepoRoot":fn,"getLoadedRuleIds":fn}).success).toBe(false);
  });
  it("lehnt ab: getGraph mit falschem Typ", () => {
    expect(S.safeParse({"evaluateRules":fn,"getGraph":"__falsch__","getRepoRoot":fn,"getLoadedRuleIds":fn}).success).toBe(false);
  });
  it("lehnt ab ohne getRepoRoot", () => {
    expect(S.safeParse({"evaluateRules":fn,"getGraph":fn,"getLoadedRuleIds":fn}).success).toBe(false);
  });
  it("lehnt ab: getRepoRoot mit falschem Typ", () => {
    expect(S.safeParse({"evaluateRules":fn,"getGraph":fn,"getRepoRoot":"__falsch__","getLoadedRuleIds":fn}).success).toBe(false);
  });
  it("lehnt ab ohne getLoadedRuleIds", () => {
    expect(S.safeParse({"evaluateRules":fn,"getGraph":fn,"getRepoRoot":fn}).success).toBe(false);
  });
  it("lehnt ab: getLoadedRuleIds mit falschem Typ", () => {
    expect(S.safeParse({"evaluateRules":fn,"getGraph":fn,"getRepoRoot":fn,"getLoadedRuleIds":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
