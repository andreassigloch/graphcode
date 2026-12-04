// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-sysml-optionen → src/surface/sysml-verbs.ts#ImportSysmlOptionenSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportSysmlOptionenSchema as S } from '../../src/surface/sysml-verbs.js';

const INHALT_HASH = '5a5dba91339d97f2320e649ccc4c045fbe594d991fef3dee21593ab8c605ec75';

describe('Vertrag SCHEMA-import-sysml-optionen', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","datei":"beispiel","apply":true})).toEqual({"repoRoot":"beispiel","datei":"beispiel","apply":true});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"datei":"beispiel","apply":true}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"datei":"beispiel","apply":true}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","datei":"beispiel","apply":true}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","datei":"beispiel","apply":true})).toEqual({"repoRoot":"x","datei":"beispiel","apply":true});
  });
  it("lehnt ab ohne datei", () => {
    expect(S.safeParse({"repoRoot":"beispiel","apply":true}).success).toBe(false);
  });
  it("lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","datei":12345,"apply":true}).success).toBe(false);
  });
  it("datei: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"beispiel","datei":"","apply":true}).success).toBe(false);
  });
  it("datei: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","datei":"x","apply":true})).toEqual({"repoRoot":"beispiel","datei":"x","apply":true});
  });
  it("nimmt an ohne apply (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","datei":"beispiel"})).toEqual({"repoRoot":"beispiel","datei":"beispiel"});
  });
  it("lehnt ab: apply mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","datei":"beispiel","apply":"__falsch__"}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","datei":"beispiel","apply":true,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
