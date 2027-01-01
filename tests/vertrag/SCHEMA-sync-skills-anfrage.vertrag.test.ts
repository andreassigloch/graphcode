// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-sync-skills-anfrage → src/surface/skill-sync.ts#SyncSkillsAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SyncSkillsAnfrageSchema as S } from '../../src/surface/skill-sync.js';

const INHALT_HASH = '5f37beccda3d1f22280a43e04ebb3709a40a07d521cacbe94fda4475e97c862c';

describe('Vertrag SCHEMA-sync-skills-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","dry":true})).toEqual({"repoRoot":"beispiel","dry":true});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"dry":true}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"dry":true}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","dry":true}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","dry":true})).toEqual({"repoRoot":"x","dry":true});
  });
  it("nimmt an ohne dry (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel"})).toEqual({"repoRoot":"beispiel"});
  });
  it("lehnt ab: dry mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dry":"__falsch__"}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dry":true,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
