// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-render-sysml-optionen → src/surface/sysml-verbs.ts#RenderSysmlOptionenSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RenderSysmlOptionenSchema as S } from '../../src/surface/sysml-verbs.js';

const INHALT_HASH = 'a957c213fc153f141db8c05759340becdc7f9f75a754a437da1dee1a9d44eb26';

describe('Vertrag SCHEMA-render-sysml-optionen', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","out":"beispiel"})).toEqual({"repoRoot":"beispiel","out":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"out":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"out":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","out":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","out":"beispiel"})).toEqual({"repoRoot":"x","out":"beispiel"});
  });
  it("nimmt an ohne out (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel"})).toEqual({"repoRoot":"beispiel"});
  });
  it("lehnt ab: out mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":12345}).success).toBe(false);
  });
  it("out: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":""}).success).toBe(false);
  });
  it("out: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","out":"x"})).toEqual({"repoRoot":"beispiel","out":"x"});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
