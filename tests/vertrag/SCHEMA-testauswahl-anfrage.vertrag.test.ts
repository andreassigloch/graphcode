// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-testauswahl-anfrage → src/projections/test-selection-audit.ts#TestauswahlAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TestauswahlAnfrageSchema as S } from '../../src/projections/test-selection-audit.js';

const INHALT_HASH = '12cbcb925733ae0430ed91bc17a511f5934453f8f313a4cfd87f28fc108bad8c';

describe('Vertrag SCHEMA-testauswahl-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","commits":1})).toEqual({"repoRoot":"beispiel","commits":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"commits":1}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"commits":1}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","commits":1}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","commits":1})).toEqual({"repoRoot":"x","commits":1});
  });
  it("lehnt ab ohne commits", () => {
    expect(S.safeParse({"repoRoot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: commits mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","commits":"__falsch__"}).success).toBe(false);
  });
  it("commits: nimmt null an", () => {
    expect(S.parse({"repoRoot":"beispiel","commits":null})).toEqual({"repoRoot":"beispiel","commits":null});
  });
  it("commits: lehnt ab: 0 unter der Untergrenze 1", () => {
    expect(S.safeParse({"repoRoot":"beispiel","commits":0}).success).toBe(false);
  });
  it("commits: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 1)", () => {
    expect(S.parse({"repoRoot":"beispiel","commits":1})).toEqual({"repoRoot":"beispiel","commits":1});
  });
  it("commits: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"repoRoot":"beispiel","commits":1.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","commits":1,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
