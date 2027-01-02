// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rewind-anfrage → src/surface/rewind.ts#RewindAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RewindAnfrageSchema as S } from '../../src/surface/rewind.js';

const INHALT_HASH = '21697e982d49c2486094e91400925aacb81b86dd5d84bef35538eea997b29f4c';

const fn = (): number => 1;

describe('Vertrag SCHEMA-rewind-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel","trace":fn})).toEqual({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel","trace":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"ref":"beispiel","force":true,"snapshot":"beispiel","trace":fn}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"ref":"beispiel","force":true,"snapshot":"beispiel","trace":fn}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","ref":"beispiel","force":true,"snapshot":"beispiel","trace":fn})).toEqual({"repoRoot":"","ref":"beispiel","force":true,"snapshot":"beispiel","trace":expect.any(Function)});
  });
  it("lehnt ab ohne ref", () => {
    expect(S.safeParse({"repoRoot":"beispiel","force":true,"snapshot":"beispiel","trace":fn}).success).toBe(false);
  });
  it("lehnt ab: ref mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":12345,"force":true,"snapshot":"beispiel","trace":fn}).success).toBe(false);
  });
  it("ref: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"","force":true,"snapshot":"beispiel","trace":fn})).toEqual({"repoRoot":"beispiel","ref":"","force":true,"snapshot":"beispiel","trace":expect.any(Function)});
  });
  it("nimmt an ohne force (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","snapshot":"beispiel","trace":fn})).toEqual({"repoRoot":"beispiel","ref":"beispiel","snapshot":"beispiel","trace":expect.any(Function)});
  });
  it("lehnt ab: force mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":"beispiel","force":"__falsch__","snapshot":"beispiel","trace":fn}).success).toBe(false);
  });
  it("nimmt an ohne snapshot (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","force":true,"trace":fn})).toEqual({"repoRoot":"beispiel","ref":"beispiel","force":true,"trace":expect.any(Function)});
  });
  it("lehnt ab: snapshot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":12345,"trace":fn}).success).toBe(false);
  });
  it("snapshot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"","trace":fn})).toEqual({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"","trace":expect.any(Function)});
  });
  it("nimmt an ohne trace (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel"})).toEqual({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel"});
  });
  it("lehnt ab: trace mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel","trace":"__falsch__"}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ref":"beispiel","force":true,"snapshot":"beispiel","trace":fn,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
