// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-schreibe-config-anfrage → src/kernel/config.ts#SchreibeConfigAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SchreibeConfigAnfrageSchema as S } from '../../src/kernel/config.js';

const INHALT_HASH = '903a13cf37688618637018160a14bef6af55d33a45d98a02fd208d5e042ded5b';

describe('Vertrag SCHEMA-schreibe-config-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","text":"beispiel"})).toEqual({"repoRoot":"beispiel","text":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"text":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"text":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","text":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","text":"beispiel"})).toEqual({"repoRoot":"x","text":"beispiel"});
  });
  it("lehnt ab ohne text", () => {
    expect(S.safeParse({"repoRoot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","text":12345}).success).toBe(false);
  });
  it("text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","text":""})).toEqual({"repoRoot":"beispiel","text":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
