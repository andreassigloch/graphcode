// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-gve-supervise-antwort → src/surface/gve.ts#GveSuperviseAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GveSuperviseAntwortSchema as S } from '../../src/surface/gve.js';

const INHALT_HASH = '32f617bba93c3c95c55f5a9a982f5ef469db37f3da53649ccb60c57365bd8f79';

const fn = (): number => 1;

describe('Vertrag SCHEMA-gve-supervise-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"stop":fn})).toEqual({"stop":expect.any(Function)});
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne stop", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: stop mit falschem Typ", () => {
    expect(S.safeParse({"stop":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
