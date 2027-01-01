// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-prozess-im-repo-anfrage → src/surface/gve-sessions.ts#ProzessImRepoAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ProzessImRepoAnfrageSchema as S } from '../../src/surface/gve-sessions.js';

const INHALT_HASH = 'c42acece5e34948e126df8ba4150cbcb4d205be7ac03d59951f2b367308ae9d3';

describe('Vertrag SCHEMA-prozess-im-repo-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","pid":1})).toEqual({"repoRoot":"beispiel","pid":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"pid":1}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"pid":1}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","pid":1}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","pid":1})).toEqual({"repoRoot":"x","pid":1});
  });
  it("lehnt ab ohne pid", () => {
    expect(S.safeParse({"repoRoot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: pid mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","pid":"__falsch__"}).success).toBe(false);
  });
  it("pid: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"repoRoot":"beispiel","pid":1.5}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
