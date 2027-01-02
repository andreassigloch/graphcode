// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-cli-werkzeuge → src/surface/service-verbs.ts#CliWerkzeugeSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { CliWerkzeugeSchema as S } from '../../src/surface/service-verbs.js';

const INHALT_HASH = 'f0e0d863da807cb32647662253ced43c32527731c72ea55e9775d422b687a79e';

describe('Vertrag SCHEMA-cli-werkzeuge', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(["beispiel"])).toEqual(["beispiel"]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse([12345]).success).toBe(false);
  });
  it("[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([""])).toEqual([""]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
