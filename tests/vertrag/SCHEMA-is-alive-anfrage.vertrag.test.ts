// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-is-alive-anfrage → src/kernel/store-lock.ts#IsAliveAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { IsAliveAnfrageSchema as S } from '../../src/kernel/store-lock.js';

const INHALT_HASH = 'cdc0791cbaab8cbf1ff9bfaad0eeda0cf7dfd8a959509546d1a2d9f971f5132d';

describe('Vertrag SCHEMA-is-alive-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(1)).toEqual(1);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
