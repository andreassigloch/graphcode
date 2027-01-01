// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-upgrade-anfrage → src/surface/upgrade.ts#UpgradeAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { UpgradeAnfrageSchema as S } from '../../src/surface/upgrade.js';

const INHALT_HASH = '0141ad5242c333a851075822690f13a6c8d58cb788106a0cdcecc55d98d52aa2';

describe('Vertrag SCHEMA-upgrade-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel"})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"check":true,"keepHost":true,"global":true,"to":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"check":true,"keepHost":true,"global":true,"to":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","check":true,"keepHost":true,"global":true,"to":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","check":true,"keepHost":true,"global":true,"to":"beispiel"})).toEqual({"repoRoot":"x","check":true,"keepHost":true,"global":true,"to":"beispiel"});
  });
  it("nimmt an ohne check (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","keepHost":true,"global":true,"to":"beispiel"})).toEqual({"repoRoot":"beispiel","keepHost":true,"global":true,"to":"beispiel"});
  });
  it("lehnt ab: check mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":"__falsch__","keepHost":true,"global":true,"to":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne keepHost (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"global":true,"to":"beispiel"})).toEqual({"repoRoot":"beispiel","check":true,"global":true,"to":"beispiel"});
  });
  it("lehnt ab: keepHost mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":"__falsch__","global":true,"to":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne global (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"to":"beispiel"})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"to":"beispiel"});
  });
  it("lehnt ab: global mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":"__falsch__","to":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne to (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true});
  });
  it("lehnt ab: to mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":12345}).success).toBe(false);
  });
  it("to: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":""})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
