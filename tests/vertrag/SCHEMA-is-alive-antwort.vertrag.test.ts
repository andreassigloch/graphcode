// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-is-alive-antwort → src/kernel/store-lock.ts#IsAliveAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { IsAliveAntwortSchema as S } from '../../src/kernel/store-lock.js';

const INHALT_HASH = 'e146a9d52c64e020948a8b6730434a2aa95305cd914de4d7e65fdf7eedfab074';

describe('Vertrag SCHEMA-is-alive-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(true)).toEqual(true);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
