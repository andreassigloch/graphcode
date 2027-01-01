// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-service-verb-anfrage → src/surface/service-verbs.ts#ServiceVerbAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ServiceVerbAnfrageSchema as S } from '../../src/surface/service-verbs.js';

const INHALT_HASH = '95b46816e3493caf86b57338717dc918409172efe4216ba3ed2dc77421fe6177';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-service-verb-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","verb":"merge","input":"beispiel"})).toEqual({"repoRoot":"beispiel","verb":"merge","input":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"verb":"merge","input":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"verb":"merge","input":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","verb":"merge","input":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","verb":"merge","input":"beispiel"})).toEqual({"repoRoot":"x","verb":"merge","input":"beispiel"});
  });
  it("lehnt ab ohne verb", () => {
    expect(S.safeParse({"repoRoot":"beispiel","input":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: verb mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","verb":12345,"input":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: verb außerhalb des Enums", () => {
    expect(S.safeParse({"repoRoot":"beispiel","verb":"__ausserhalb__","input":"beispiel"}).success).toBe(false);
  });
  it("verb: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","verb"]])._zod.def.entries as Record<string, unknown>)).toEqual(["merge","reseed","audit-trail","audit-stats"]);
  });
  it("nimmt an ohne input (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","verb":"merge"})).toEqual({"repoRoot":"beispiel","verb":"merge"});
  });
  it("lehnt ab: input mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","verb":"merge","input":12345}).success).toBe(false);
  });
  it("input: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","verb":"merge","input":""})).toEqual({"repoRoot":"beispiel","verb":"merge","input":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","verb":"merge","input":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
