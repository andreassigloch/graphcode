// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-verlauf-ohne-host-anfrage → src/projections/verlauf-repo.ts#VerlaufFuerRepoAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VerlaufFuerRepoAnfrageSchema as S } from '../../src/projections/verlauf-repo.js';

const INHALT_HASH = 'fcb55102e974cd8665d4c6c57ed999f244eff9c0ea4f2f596fe11623cb81e676';

describe('Vertrag SCHEMA-verlauf-ohne-host-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","window":1})).toEqual({"repoRoot":"beispiel","window":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"window":1}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"window":1}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","window":1}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","window":1})).toEqual({"repoRoot":"x","window":1});
  });
  it("nimmt an ohne window (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel"})).toEqual({"repoRoot":"beispiel"});
  });
  it("lehnt ab: window mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","window":"__falsch__"}).success).toBe(false);
  });
  it("window: nimmt null an", () => {
    expect(S.parse({"repoRoot":"beispiel","window":null})).toEqual({"repoRoot":"beispiel","window":null});
  });
  it("window: lehnt ab: 0 unter der Untergrenze 1", () => {
    expect(S.safeParse({"repoRoot":"beispiel","window":0}).success).toBe(false);
  });
  it("window: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 1)", () => {
    expect(S.parse({"repoRoot":"beispiel","window":1})).toEqual({"repoRoot":"beispiel","window":1});
  });
  it("window: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"repoRoot":"beispiel","window":1.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","window":1,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
