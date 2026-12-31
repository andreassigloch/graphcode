// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rewind-anfrage → src/surface/rewind.ts#RewindAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RewindAnfrageSchema as S } from '../../src/surface/rewind.js';

const INHALT_HASH = 'efe7e6c0e93c9a00efab496856c8d6ded5b2b105170f4c5f93a29e0c8513af8d';

describe('Vertrag SCHEMA-rewind-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel"})).toEqual({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"ref":"beispiel","force":true,"snapshot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"ref":"beispiel","force":true,"snapshot":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","ref":"beispiel","force":true,"snapshot":"beispiel"})).toEqual({"repoRoot":"","ref":"beispiel","force":true,"snapshot":"beispiel"});
  });
  it("lehnt ab ohne ref", () => {
    expect(S.safeParse({"repoRoot":"beispiel","force":true,"snapshot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: ref mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":12345,"force":true,"snapshot":"beispiel"}).success).toBe(false);
  });
  it("ref: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"","force":true,"snapshot":"beispiel"})).toEqual({"repoRoot":"beispiel","ref":"","force":true,"snapshot":"beispiel"});
  });
  it("nimmt an ohne force (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","snapshot":"beispiel"})).toEqual({"repoRoot":"beispiel","ref":"beispiel","snapshot":"beispiel"});
  });
  it("lehnt ab: force mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":"beispiel","force":"__falsch__","snapshot":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne snapshot (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","force":true})).toEqual({"repoRoot":"beispiel","ref":"beispiel","force":true});
  });
  it("lehnt ab: snapshot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":12345}).success).toBe(false);
  });
  it("snapshot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":""})).toEqual({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
